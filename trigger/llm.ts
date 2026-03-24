import { task } from "@trigger.dev/sdk/v3";
import { GoogleGenerativeAI } from "@google/generative-ai";

export const runLlmTask = task({
  id: "run-llm",
  maxDuration: 120,
  run: async (payload: { model: string; systemPrompt?: string; userMessage: string; imageURLs?: string[] }) => {
    const { model, systemPrompt, userMessage, imageURLs } = payload;
    
    // In actual production, ensure API key represents user credentials or secure env
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not defined");
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const aiModel = genAI.getGenerativeModel({ 
      model: model || "gemini-1.5-flash",
      systemInstruction: systemPrompt || undefined,
    });

    // If there are images, we need to fetch them and parse as base64 for Gemini
    const parts: any[] = [{ text: userMessage }];

    if (imageURLs && imageURLs.length > 0) {
      for (const url of imageURLs) {
        // Fetch image as ArrayBuffer -> Base64
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to fetch image ${url}`);
        const arrayBuffer = await response.arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString("base64");
        const mimeType = response.headers.get("content-type") || "image/jpeg";
        parts.push({
          inlineData: {
            data: base64,
            mimeType,
          },
        });
      }
    }

    const result = await aiModel.generateContent(parts);
    const responseText = result.response.text();

    return {
      output: responseText,
    };
  },
});
