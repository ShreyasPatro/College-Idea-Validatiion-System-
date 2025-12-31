import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const { title, description, category, projectType } = await req.json();

    // Use the latest stable model string
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      Respond ONLY with valid JSON. 
      Analyze this project for an Indian engineering student:
      Title: ${title}
      Description: ${description}
      
      Return JSON:
      {
        "overallScore": 1-10,
        "verdict": "witty feedback",
        "redFlags": ["list"],
        "improvements": ["list"]
      }
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    
    // Clean the text in case Gemini adds markdown backticks
    const cleanJson = text.replace(/```json|```/g, "").trim();
    
    return NextResponse.json(JSON.parse(cleanJson));

  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ 
      error: "Advisor is offline drinking chai.",
      details: error.message 
    }, { status: 500 });
  }
}