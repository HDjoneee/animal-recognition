import { GoogleGenAI } from "@google/genai";
import { IdentificationSchema, IdentificationResult } from "../types";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing");
  return new GoogleGenAI({ apiKey });
};

export async function identifyAnimal(base64Image: string): Promise<IdentificationResult[]> {
  const ai = getAI();
  const model = "gemini-3-flash-preview";

  const prompt = `Identify the animal(s) in this image. Provide the most likely candidate and up to 2 other possible candidates if the identification is not certain. Include detailed encyclopedia information for the primary candidate.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1] || base64Image,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: IdentificationSchema,
    },
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return [];
  }
}

export async function getDetailedInfo(animalName: string): Promise<string> {
  const ai = getAI();
  const model = "gemini-3-flash-preview";

  const prompt = `Provide a comprehensive encyclopedia entry for the animal: ${animalName}. 
  Include sections for:
  - Morphological Characteristics
  - Life Habits
  - Distribution
  - Diet
  - Reproduction
  - Conservation Status (IUCN)
  - Trivia & Fun Facts
  
  Use Markdown formatting.`;

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text: prompt }] }],
  });

  return response.text || "No information available.";
}
