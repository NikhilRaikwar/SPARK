import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { fromProfile, toProfile } = await request.json();

    if (!process.env.OPENAI_API_KEY) {
      const sharedInterests =
        fromProfile.interests?.filter((i: string) =>
          toProfile.interests?.includes(i)
        ) || [];

      const openers = [
        sharedInterests.length > 0
          ? `Hey! I noticed we both love ${sharedInterests[0]}. What got you into it?`
          : `Hi ${toProfile.name}! Your profile really caught my eye. What's the best adventure you've been on lately?`,
        `I have to ask - what's the story behind your first photo? It looks amazing!`,
        `If you could only eat one cuisine for the rest of your life, what would it be?`,
      ];

      return NextResponse.json({
        suggestions: openers,
      });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a dating conversation starter generator. Create 3 personalized, engaging opening messages that:
- Are based on shared interests or profile details
- Sound natural and friendly, not cheesy
- Ask an interesting question to start conversation
- Are 1-2 sentences max each
- Avoid generic greetings like "Hey, how are you?"
Return just the 3 openers, one per line.`,
        },
        {
          role: "user",
          content: `Create conversation starters for someone reaching out to a potential match.

Sender: ${fromProfile.name}, ${fromProfile.age}
Interests: ${fromProfile.interests?.join(", ")}
Bio: ${fromProfile.bio}

Receiver: ${toProfile.name}, ${toProfile.age}
Interests: ${toProfile.interests?.join(", ")}
Bio: ${toProfile.bio}

Shared interests: ${
            fromProfile.interests?.filter((i: string) =>
              toProfile.interests?.includes(i)
            )?.join(", ") || "None"
          }`,
        },
      ],
      max_tokens: 200,
      temperature: 0.9,
    });

    const content = completion.choices[0]?.message?.content || "";
    const suggestions = content
      .split("\n")
      .filter((line) => line.trim())
      .slice(0, 3);

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Error generating conversation starters:", error);
    return NextResponse.json({
      suggestions: [
        "Hey! Your profile really stood out to me. What's been the highlight of your week?",
        "I'm curious - what's something you're passionate about that most people wouldn't guess?",
        "If you could travel anywhere tomorrow, where would you go?",
      ],
    });
  }
}
