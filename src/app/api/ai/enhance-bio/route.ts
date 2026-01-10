import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { currentBio, interests, name } = await request.json();

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        {
          enhancedBio:
            currentBio ||
            `Hey there! I'm ${name || "someone special"} looking for meaningful connections. ${
              interests?.length > 0
                ? `I'm into ${interests.slice(0, 3).join(", ")}.`
                : ""
            } Let's chat and see if we spark!`,
        },
        { status: 200 }
      );
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a dating profile bio enhancer. Create engaging, authentic, and attractive dating bios that:
- Are 2-3 sentences max
- Sound natural and conversational
- Highlight personality without bragging
- Include subtle humor if appropriate
- Make the person sound interesting and approachable
- Avoid clichés like "love to laugh" or "looking for my partner in crime"`,
        },
        {
          role: "user",
          content: `Enhance this dating bio for ${name || "a user"}:
Current bio: "${currentBio || "No bio provided"}"
Interests: ${interests?.join(", ") || "Not specified"}

Create an improved, engaging bio that reflects their personality.`,
        },
      ],
      max_tokens: 150,
      temperature: 0.8,
    });

    const enhancedBio =
      completion.choices[0]?.message?.content ||
      currentBio ||
      "Looking for someone special to share adventures with.";

    return NextResponse.json({ enhancedBio });
  } catch (error) {
    console.error("Error enhancing bio:", error);
    return NextResponse.json(
      {
        enhancedBio:
          "An adventurous soul looking for meaningful connections. Let's discover what we have in common!",
      },
      { status: 200 }
    );
  }
}
