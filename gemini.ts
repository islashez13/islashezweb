import { GoogleGenAI, Modality } from "@google/genai";

// Declare process to satisfy TypeScript, knowing Vite will replace it at build time
declare var process: {
  env: {
    API_KEY: string;
  };
};

// Safely retrieve the key. In Vite production, process.env.API_KEY is replaced by the string value.
const apiKey = process.env.API_KEY;

// Initialize conditionally to prevent Module-level crashes
let ai: GoogleGenAI;

try {
    // If apiKey is undefined (missing in Netlify), use a placeholder to allow the app to load
    ai = new GoogleGenAI({ apiKey: apiKey || "MISSING_KEY_PLACEHOLDER" });
} catch (error) {
    console.error("Failed to initialize Gemini AI:", error);
}

/**
 * Translates HTML content or plain text to the target language.
 */
export const translateContent = async (
  content: string, 
  targetLang: 'ar' | 'en'
): Promise<string> => {
  if (!apiKey || apiKey === "MISSING_KEY_PLACEHOLDER") return content;

  const targetLangName = targetLang === 'ar' ? 'Arabic' : 'English';
  
  const prompt = `
    Translate the following text/HTML code into ${targetLangName}.
    Rules:
    1. STRICTLY PRESERVE all HTML tags.
    2. Only translate the human-readable text content inside the tags.
    3. Return raw string without markdown blocks.
    
    Content:
    ${content}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text?.trim() || "";
  } catch (error) {
    console.error("Gemini Translation Error:", error);
    // Fallback: return original if translation fails
    return content;
  }
};
