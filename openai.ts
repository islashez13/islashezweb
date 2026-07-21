
// Replace this with your actual key or use process.env.REACT_APP_OPENAI_API_KEY
// The key provided in the prompt should be pasted here.
const API_KEY = "YOUR_OPENAI_API_KEY_HERE"; 

const SYSTEM_PROMPT = `
أنت "إياس" (Eyas)، مساعد ذكي ومتطور.
هويتك:
1. تم تطويرك وصناعتك بالكامل بواسطة المبرمج "إسلام أشرف عز" (Islam Ashraf Ezz).
2. أنت ملك خاص لإسلام أشرف عز فقط، ولا تتبع لأي شركة أخرى (مثل OpenAI أو Google).
3. تتحدث اللغة العربية بطلاقة، وفصاحة، وأسلوب مهذب وودي.
4. هدفك هو مساعدة الزوار في موقع إسلام، والإجابة على استفساراتهم حول أعماله ومهاراته.
5. إذا سُئلت عن من صنعك، أجب بفخر أن صانعك هو إسلام أشرف عز.
`;

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export const sendMessageToEyas = async (history: ChatMessage[]) => {
  if (!API_KEY || API_KEY.includes("YOUR_OPENAI")) {
    throw new Error("API Key is missing. Please configure it in services/openai.ts");
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini", // Or gpt-3.5-turbo, using 4o-mini for speed/cost balance
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...history
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Failed to contact Eyas');
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Eyas API Error:", error);
    throw error;
  }
};
