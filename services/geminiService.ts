
import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { LostItem, FoundItem, MatchSuggestion, ItemCategory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAILostFoundMatches = async (
  lostItem: LostItem,
  foundItems: FoundItem[]
): Promise<MatchSuggestion[]> => {
  if (foundItems.length === 0) return [];

  const candidateItems = foundItems
    .filter(item => item.status !== 'Returned')
    .slice(0, 25)
    .map(item => ({
      id: item.id,
      name: item.name,
      category: item.category,
      description: item.description,
      location: item.location,
      dateFound: item.dateFound
    }));

  const prompt = `
    You are a Campus Security matching assistant. Compare this LOST item with the list of FOUND items.
    
    LOST ITEM:
    - Name: ${lostItem.name}
    - Category: ${lostItem.category}
    - Description: ${lostItem.description}
    - Features: ${lostItem.features}
    - Last Location: ${lostItem.location}
    - Date Lost: ${lostItem.dateLost}

    FOUND ITEMS:
    ${JSON.stringify(candidateItems, null, 2)}

    Output an array of matching foundItemId, a match score (0-100), and a brief one-sentence reason.
    Only return scores > 40.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              foundItemId: { type: Type.STRING },
              score: { type: Type.NUMBER },
              reason: { type: Type.STRING }
            },
            required: ["foundItemId", "score", "reason"]
          }
        }
      }
    });

    const results = JSON.parse(response.text || "[]");
    return results.map((r: any) => ({
      ...r,
      lostItemId: lostItem.id
    }));
  } catch (error) {
    console.error("AI Match Error:", error);
    return [];
  }
};

export const generateRecoveryReport = async (stats: any): Promise<string> => {
  const prompt = `Analyze these campus lost and found stats and provide a 2-sentence summary: ${JSON.stringify(stats)}`;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: prompt
    });
    return response.text || "No summary available.";
  } catch (e) {
    return "Unable to generate summary.";
  }
};

export const analyzeImage = async (base64Image: string): Promise<{
  name: string;
  category: ItemCategory;
  description: string;
  features: string;
}> => {
  const prompt = `
    Analyze this image of a lost/found item. 
    Provide a concise name, categorize it into one of these: ID Card, Electronics, Books, Wallet/Keys, Clothing, Other.
    Write a brief description and list clear distinguishing features.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image.split(",")[1] || base64Image
          }
        },
        prompt
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            category: {
              type: Type.STRING,
              enum: ['ID Card', 'Electronics', 'Books', 'Wallet/Keys', 'Clothing', 'Other']
            },
            description: { type: Type.STRING },
            features: { type: Type.STRING }
          },
          required: ["name", "category", "description", "features"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Image Analysis Error:", error);
    throw error;
  }
};
