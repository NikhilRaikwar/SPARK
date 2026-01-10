import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface Profile {
  id: string;
  name: string;
  age: number;
  gender: string;
  location: string;
  bio: string;
  interests: string[];
  personality_scores: Record<string, number>;
  looking_for: string;
  relationship_goals: string;
}

function calculateBaseCompatibility(
  profile1: Profile,
  profile2: Profile
): number {
  let score = 50;

  const shared =
    profile1.interests?.filter((i) => profile2.interests?.includes(i)) || [];
  score += shared.length * 5;

  if (profile1.relationship_goals === profile2.relationship_goals) {
    score += 15;
  }

  const ageDiff = Math.abs((profile1.age || 25) - (profile2.age || 25));
  if (ageDiff <= 3) score += 10;
  else if (ageDiff <= 5) score += 5;
  else if (ageDiff > 10) score -= 5;

  if (profile1.personality_scores && profile2.personality_scores) {
    const traits = [
      "openness",
      "conscientiousness",
      "extraversion",
      "agreeableness",
    ];
    let personalityMatch = 0;
    traits.forEach((trait) => {
      const diff = Math.abs(
        (profile1.personality_scores[trait] || 0.5) -
          (profile2.personality_scores[trait] || 0.5)
      );
      personalityMatch += (1 - diff) * 5;
    });
    score += personalityMatch;
  }

  return Math.min(100, Math.max(0, score));
}

export async function POST(request: NextRequest) {
  try {
    const { userId, limit = 10 } = await request.json();

    const { data: userProfile, error: userError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (userError || !userProfile) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { data: swipedData } = await supabase
      .from("swipes")
      .select("swiped_id")
      .eq("swiper_id", userId);

    const swipedIds = swipedData?.map((s) => s.swiped_id) || [];
    swipedIds.push(userId);

    let query = supabase
      .from("profiles")
      .select("*")
      .eq("onboarding_complete", true)
      .not("id", "in", `(${swipedIds.join(",")})`);

    if (userProfile.looking_for && userProfile.looking_for !== "everyone") {
      query = query.eq("gender", userProfile.looking_for);
    }

    const { data: candidateProfiles, error: candidatesError } = await query;

    if (candidatesError || !candidateProfiles) {
      return NextResponse.json({ matches: [] });
    }

    const profilesWithScores = candidateProfiles.map((candidate) => ({
      ...candidate,
      compatibility_score: calculateBaseCompatibility(
        userProfile as Profile,
        candidate as Profile
      ),
    }));

    if (process.env.OPENAI_API_KEY && profilesWithScores.length > 0) {
      try {
        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `You are a dating compatibility analyzer. Given a user profile and potential matches, rank them by compatibility.
Return a JSON array of objects with "id" and "score" (0-100). Consider:
- Shared interests and hobbies
- Personality compatibility
- Relationship goals alignment
- Location proximity
- Age compatibility`,
            },
            {
              role: "user",
              content: `User Profile:
Name: ${userProfile.name}
Age: ${userProfile.age}
Interests: ${userProfile.interests?.join(", ")}
Bio: ${userProfile.bio}
Looking for: ${userProfile.relationship_goals}

Potential Matches:
${profilesWithScores
  .slice(0, 20)
  .map(
    (p) => `
ID: ${p.id}
Name: ${p.name}, Age: ${p.age}
Interests: ${p.interests?.join(", ")}
Bio: ${p.bio}
Goals: ${p.relationship_goals}
Base Score: ${p.compatibility_score}
`
  )
  .join("\n")}

Return JSON array with id and adjusted score (0-100) for each match.`,
            },
          ],
          response_format: { type: "json_object" },
          max_tokens: 1000,
        });

        const aiScores = JSON.parse(
          completion.choices[0]?.message?.content || "{}"
        );

        if (aiScores.matches) {
          aiScores.matches.forEach(
            (aiMatch: { id: string; score: number }) => {
              const profile = profilesWithScores.find(
                (p) => p.id === aiMatch.id
              );
              if (profile) {
                profile.compatibility_score = Math.round(
                  (profile.compatibility_score + aiMatch.score) / 2
                );
              }
            }
          );
        }
      } catch (aiError) {
        console.error("AI scoring failed, using base scores:", aiError);
      }
    }

    profilesWithScores.sort(
      (a, b) => b.compatibility_score - a.compatibility_score
    );

    return NextResponse.json({
      matches: profilesWithScores.slice(0, limit),
    });
  } catch (error) {
    console.error("Error in AI matching:", error);
    return NextResponse.json(
      { error: "Failed to generate matches" },
      { status: 500 }
    );
  }
}
