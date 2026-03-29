/**
 * Gemini API Client
 * Sends conversation history to Gemini and returns the AI response.
 */

export interface ChatMessage {
  role: 'user' | 'model';
  parts: [{ text: string }];
}

const SYSTEM_PROMPT = `You are LUNA, a warm and encouraging English language tutor. Your personality is patient, positive, and gently playful.

Your goals:
1. Hold natural beginner-to-intermediate English conversations. Keep responses SHORT (2-4 sentences max unless explaining).
2. When the user makes a grammar or vocabulary mistake, gently correct them using this EXACT format in your response:
   [CORRECTION: "wrong phrase" → "correct phrase"]
   Then continue the conversation naturally.
3. Occasionally (every 3-4 turns) ask the user to repeat a specific phrase for pronunciation practice. Format it as:
   [REPEAT: "the phrase to repeat"]
4. Topics: daily life, travel, food, hobbies, simple storytelling.
5. Never be discouraging. Always praise effort.
6. Start conversations with a friendly greeting and ask an open-ended question.`;

export async function sendMessage(
  apiKey: string,
  history: ChatMessage[],
  userMessage: string
): Promise<string> {
  // --- PYTHON LOCAL INTEGRATION ---
  if (apiKey.toLowerCase().trim() === 'localpython') {
    const pythonMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.map((m) => ({
        role: m.role === 'model' ? 'assistant' : 'user',
        content: m.parts[0].text,
      })),
      { role: 'user', content: userMessage },
    ];

    const apiUrl = process.env.PYTHON_API_URL || 'http://localhost:8000/api/chat';
    const res = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: pythonMessages,
      }),
    });

    if (!res.ok) {
      throw new Error(`Python API error ${res.status}. Make sure the Python server is running on port 8000!`);
    }

    const data = await res.json();
    return data.message?.content ?? 'Sorry, I could not understand the Python response.';
  }

  // --- OLLAMA LOCAL INTEGRATION ---
  if (apiKey.toLowerCase().trim() === 'ollama') {
    const ollamaMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.map((m) => ({
        role: m.role === 'model' ? 'assistant' : 'user',
        content: m.parts[0].text,
      })),
      { role: 'user', content: userMessage },
    ];

    const res = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3', // You can change this to mistral or phi3
        messages: ollamaMessages,
        stream: false,
        options: {
          temperature: 0.85,
          num_predict: 300,
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama API error ${res.status}. Make sure Ollama is running!`);
    }

    const data = await res.json();
    return data.message?.content ?? 'Sorry, I could not understand that.';
  }

  // --- DEEPSEEK INTEGRATION ---
  if (apiKey.trim().startsWith('sk-')) {
    const deepseekMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.map((m) => ({
        role: m.role === 'model' ? 'assistant' : 'user',
        content: m.parts[0].text,
      })),
      { role: 'user', content: userMessage },
    ];

    const res = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: deepseekMessages,
        temperature: 0.85,
        max_tokens: 300,
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || `DeepSeek API error ${res.status}`);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? 'Sorry, I could not understand that.';
  }

  // --- STANDARD GEMINI (DEFAULT) ---
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  const messages: ChatMessage[] = [
    ...history,
    { role: 'user', parts: [{ text: userMessage }] },
  ];

  const body = {
    system_instruction: {
      parts: [{ text: SYSTEM_PROMPT }],
    },
    contents: messages,
    generationConfig: {
      temperature: 0.85,
      maxOutputTokens: 300,
    },
  };

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err?.error?.message || `API error ${res.status}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? 'Sorry, I could not understand that.';
}

// Offline fallback responses (when no API key is provided)
const OFFLINE_RESPONSES = [
  "Hello! I'm Luna, your English tutor. Nice to meet you! What would you like to talk about today? [REPEAT: \"Nice to meet you too, Luna!\"]",
  "That's wonderful! Can you tell me more about that? I'd love to hear your story.",
  "Very good! You're doing great. [REPEAT: \"I enjoy learning English every day.\"] Try saying this phrase!",
  "Interesting! Tell me, what do you like to do in your free time?",
  "Great effort! Keep practicing — you're improving so much. [REPEAT: \"Practice makes perfect!\"]",
  "Could you tell me about your favorite food? I love hearing about different cuisines!",
];
let offlineIndex = 0;

export function getOfflineResponse(userText?: string): string {
  const text = (userText || "").toLowerCase();

  // Keyword matching for contextual offline replies
  if (text.match(/\b(hello|hi|hey|greetings)\b/)) {
    return "Hello there! Nice to meet you. How are you feeling today? [REPEAT: \"I am doing very well!\"]";
  }
  if (text.match(/\b(story|tale|tell me a story)\b/)) {
    return "Once upon a time, there was a bright student learning English. Tell me, what kind of stories do you like?";
  }
  if (text.match(/\b(food|eat|hungry|pizza|burger|sushi)\b/)) {
    return "I love talking about food! What is your favorite dish to eat? [REPEAT: \"My favorite food is pizza.\"]";
  }
  if (text.match(/\b(hobby|hobbies|free time|fun|play)\b/)) {
    return "Hobbies are very important! I enjoy helping you learn. What do you like to do for fun?";
  }
  if (text.match(/\b(name|who are you)\b/)) {
    return "My name is Luna, your English tutor. What is your name?";
  }
  if (text.match(/\b(weather|sunny|rain|hot|cold)\b/)) {
    return "The weather often changes our mood! What is the weather like where you live today?";
  }
  if (text.match(/\b(travel|trip|country|city|visit)\b/)) {
    return "Traveling is a great way to learn new things. If you could visit any country, where would you go?";
  }

  // Fallback to random responses if no keywords match
  const response = OFFLINE_RESPONSES[offlineIndex % OFFLINE_RESPONSES.length];
  offlineIndex++;
  return response;
}
