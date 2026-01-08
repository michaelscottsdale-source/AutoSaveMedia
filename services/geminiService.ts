
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const suggestFolder = async (imageUrl: string, messageText: string): Promise<{ folderName: string; confidence: number }> => {
  try {
    // For a real app, we'd fetch the image bytes. Here we simulate analysis or use text if bytes aren't handy.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          text: `Analyze this incoming MMS metadata. Message: "${messageText}". Suggest a concise, one-word or two-word folder name for a phone gallery (e.g., "Family", "Work", "Memes", "Receipts"). Return JSON.`
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            folderName: { type: Type.STRING },
            confidence: { type: Type.NUMBER }
          },
          required: ["folderName", "confidence"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini suggestion failed:", error);
    return { folderName: "Unsorted", confidence: 0.5 };
  }
};
