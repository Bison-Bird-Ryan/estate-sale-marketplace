import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const image = formData.get("image") as File | null;

    if (!image) {
      return NextResponse.json(
        { error: "An image is required" },
        { status: 400 }
      );
    }

    // Convert the image file to a base64 string for Gemini
    const bytes = await image.arrayBuffer();
    const base64Image = Buffer.from(bytes).toString("base64");
    const mediaType = image.type;

    if (!["image/jpeg", "image/png", "image/gif", "image/webp"].includes(mediaType)) {
      return NextResponse.json({ error: "Invalid image type" }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    // We use gemini-2.5-flash as the standard available model
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: "Please appraise this item."
            },
            {
              inlineData: {
                data: base64Image,
                mimeType: mediaType,
              }
            }
          ]
        }
      ],
      config: {
        systemInstruction: `You are an expert estate sale appraiser. You have decades of experience pricing household items, antiques, electronics, and furniture for quick but fair secondary market sales.
      
Respond strictly in JSON format matching this schema:
{
  "suggested_title": "string (clear, concise listing title)",
  "suggested_description": "string (detailed description highlighting condition and notable features)",
  "suggested_price_cents": "number (integer, price in cents USD)",
  "suggested_condition": "string (must be exactly one of: 'new', 'like_new', 'good', 'fair', 'poor')",
  "suggested_category": "string (broad category e.g., 'Furniture', 'Electronics', 'Kitchenware')",
  "confidence_score": "number (float between 0.0 and 1.0 indicating your confidence in the appraisal)"
}`,
        responseMimeType: "application/json",
      }
    });

    if (!response.text) {
      throw new Error("No text response from Gemini");
    }

    // Attempt to parse the JSON returned by Gemini
    try {
      const parsedJson = JSON.parse(response.text);
      return NextResponse.json({
        appraisal: parsedJson,
        model: "gemini-2.5-flash",
      });
    } catch (parseError) {
      console.error("Failed to parse Gemini JSON response:", response.text);
      return NextResponse.json(
        { error: "AI returned malformed JSON" },
        { status: 500 }
      );
    }
  } catch (err) {
    console.error("Gemini API error:", err);
    return NextResponse.json(
      { error: "Failed to get AI appraisal" },
      { status: 500 }
    );
  }
}
