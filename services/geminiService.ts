import { GoogleGenAI } from "@google/genai";
import { DogStats, DogAction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getPuppyReaction = async (
  action: string,
  stats: DogStats,
  userPrompt?: string
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    let context = `
      You are roleplaying as a cute, energetic, white Maltese puppy. 
      Your owner just did this action: "${action}".
      
      Current Stats:
      - Hunger: ${stats.hunger}% (If low, you are hungry)
      - Happiness: ${stats.happiness}% (If high, you are excited)
      - Energy: ${stats.energy}% (If low, you are sleepy)
      - Affection: ${stats.affection}% (How much you love the owner)
    `;

    if (userPrompt) {
      context += `\nThe owner specifically said/did: "${userPrompt}"`;
    }

    const systemInstruction = `
      Reply as the dog in Traditional Chinese (Taiwan). 
      Keep it very short (max 15 words). 
      Use cute emojis (🐶, 🐾, ❤️, 🦴). 
      Use "汪", "嗷呜" or cute dog noises.
      Do not describe your actions in *asterisks*, just 'speak' or make sounds.
      If you are hungry, beg for food. If tired, yawn.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: context,
      config: {
        systemInstruction,
        temperature: 1.2, // High creativity for cute variations
        maxOutputTokens: 50,
      },
    });

    return response.text || "汪！🐶";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "汪？🦴 (連線不佳)";
  }
};