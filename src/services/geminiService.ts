import { GoogleGenAI, Type } from "@google/genai";
import { NutritionLog, GlucoseLog, InsulinLog, Insight } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeMealImage(base64Image: string): Promise<Partial<NutritionLog>> {
  const model = "gemini-3-flash-preview"; // Fast for image recognition
  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
          { text: "Identify the food in this image and estimate its nutritional content. Return ONLY a JSON object with: foodName, carbs (grams), protein (grams), fat (grams), calories." }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          foodName: { type: Type.STRING },
          carbs: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          fat: { type: Type.NUMBER },
          calories: { type: Type.NUMBER }
        },
        required: ["foodName", "carbs"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return { foodName: "Unknown Food", carbs: 0 };
  }
}

export async function getHealthInsights(
  recentGlucose: GlucoseLog[],
  recentNutrition: NutritionLog[],
  recentInsulin: InsulinLog[]
): Promise<Insight> {
  const model = "gemini-3.1-pro-preview"; // Pro for better medical-style reasoning
  const context = `
    Recent Glucose: ${JSON.stringify(recentGlucose.slice(-10))}
    Recent Meals: ${JSON.stringify(recentNutrition.slice(-5))}
    Recent Insulin: ${JSON.stringify(recentInsulin.slice(-5))}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: `You are a specialized diabetes assistant. Analyze the following data and provide: 
            1. A prediction for the next 4 hours.
            2. A risk level (low, medium, high).
            3. 3-4 specific suggestions.
            
            Data: ${context}
            
            Return ONLY a JSON object matching the Insight interface.` }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          prediction: { type: Type.STRING },
          risk: { type: Type.STRING, enum: ["low", "medium", "high"] },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["prediction", "risk", "suggestions"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse insights", e);
    return {
      prediction: "Unable to generate prediction at this time.",
      risk: "low",
      suggestions: ["Maintain regular monitoring."]
    };
  }
}

export async function chatAboutHealth(query: string, history: any[]): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      { role: "user", parts: [{ text: "You are DiaTrack AI, a helpful diabetes coach." }] },
      ...history,
      { role: "user", parts: [{ text: query }] }
    ]
  });
  return response.text || "I'm sorry, I couldn't process that.";
}
