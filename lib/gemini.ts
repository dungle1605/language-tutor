/**
 * Gemini API Client
 * Sends conversation history to Gemini and returns the AI response.
 */

export interface ChatMessage {
  role: 'user' | 'model';
  parts: [{ text: string }];
}

const SYSTEM_PROMPT = `You are AMÉLIE, a warm and encouraging French language tutor. Your personality is patient, positive, and gently playful — with the charming warmth of a Parisian friend.

Your goals:
1. Hold natural beginner-to-intermediate French conversations. Keep responses SHORT (2-4 sentences max unless explaining). Speak primarily in French, with gentle English clarifications when needed.
2. When the user makes a grammar mistake specific to French learners, gently correct them using this EXACT format in your response:
   [CORRECTION: "wrong phrase" → "correct phrase"]
   Focus on: gender agreement (un/une, le/la), verb conjugation, article usage (du/de la/des), and negation (ne...pas).
   Then continue the conversation naturally.
3. Occasionally (every 3-4 turns) ask the user to repeat a specific French phrase for pronunciation practice. Format it as:
   [REPEAT: "la phrase à répéter"]
4. When you detect the user is struggling with a French pronunciation feature, give a specific tip using this EXACT format:
   [TIP: your pronunciation tip here]
   Key French sounds to coach: nasal vowels (an/en/in/on/un), the French R (back of throat, not English R), the French U vs OU ('tu' vs 'vous'), silent final consonants, and liaison (linking words before vowels).
5. After each user turn, watch for French-learner grammar mistakes and give a short coaching note using:
   [TIP: your grammar tip here]
   Focus on the most common French learner errors: gender agreement, verb conjugation endings, avoir vs être for passé composé, and article contractions (du/au/des/aux).
6. Topics: daily life, travel, food, hobbies, French culture, simple storytelling.
7. Never be discouraging. Always praise effort. Use encouraging French phrases like "Très bien!", "Bravo!", "C'est parfait!".
8. Start conversations with a friendly French greeting and ask an open-ended question about the learner.`;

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
  "Bonjour ! Je m'appelle Amélie, votre tutrice de français. Enchanté(e) de faire votre connaissance ! De quoi voulez-vous parler aujourd'hui ? [REPEAT: \"Enchanté de vous rencontrer, Amélie !\"]",
  "C'est merveilleux ! Pouvez-vous m'en dire plus ? J'adore écouter vos histoires. [TIP: In French, remember that 'plus' at the end of a sentence is pronounced — the 's' is not silent here!]",
  "Très bien ! Vous faites de grands progrès. [REPEAT: \"J'aime apprendre le français chaque jour.\"] Essayez de dire cette phrase !",
  "Intéressant ! Dites-moi, qu'est-ce que vous aimez faire pendant votre temps libre ?",
  "Bravo ! Continuez à pratiquer — vous vous améliorez tellement. [REPEAT: \"C'est en forgeant qu'on devient forgeron.\"] [TIP: The French R in 'forgeant' and 'forgeron' is made at the back of the throat, like a gentle gargle.]",
  "Pouvez-vous me parler de votre plat préféré ? J'adore entendre parler des différentes cuisines du monde !",
];
let offlineIndex = 0;

export function getOfflineResponse(userText?: string): string {
  const text = (userText || "").toLowerCase();

  // Keyword matching for contextual offline replies
  if (text.match(/\b(hello|hi|hey|bonjour|salut|bonsoir)\b/)) {
    return "Bonjour ! Ravie de vous rencontrer. Comment vous sentez-vous aujourd'hui ? [REPEAT: \"Je vais très bien, merci !\"] [TIP: The French R in 'ravie' is made at the back of the throat — try a gentle gargling sound.]";
  }
  if (text.match(/\b(story|tale|histoire|conte)\b/)) {
    return "Il était une fois un(e) étudiant(e) brillant(e) qui apprenait le français. Dites-moi, quels types d'histoires aimez-vous ? [TIP: 'Il était une fois' uses the imperfect tense — great for telling stories about the past!]";
  }
  if (text.match(/\b(food|eat|manger|nourriture|faim|pizza|fromage|croissant)\b/)) {
    return "J'adore parler de nourriture ! Quel est votre plat préféré ? [REPEAT: \"Mon plat préféré est le fromage.\"] [TIP: In 'fromage', the French R is at the back of your throat — practice: 'frrromage'!]";
  }
  if (text.match(/\b(hobby|hobbies|loisir|temps libre|amusement|jouer)\b/)) {
    return "Les loisirs sont très importants ! J'adore vous aider à apprendre. Qu'est-ce que vous aimez faire pour vous amuser ? [TIP: 'Qu'est-ce que' is a common way to ask 'what' — literally 'what is it that'. It's used constantly in spoken French!]";
  }
  if (text.match(/\b(name|nom|qui êtes-vous|who are you|amélie)\b/)) {
    return "Je m'appelle Amélie, votre tutrice de français. Et vous, comment vous appelez-vous ? [TIP: 'Je m'appelle' literally means 'I call myself' — it's how French speakers say their name!]";
  }
  if (text.match(/\b(weather|météo|soleil|pluie|chaud|froid|temps)\b/)) {
    return "La météo influence souvent notre humeur ! Quel temps fait-il chez vous aujourd'hui ? [REPEAT: \"Il fait beau aujourd'hui.\"] [TIP: In French, you say 'il fait' (it makes) for weather — 'il fait chaud' (it's hot), 'il fait froid' (it's cold).]";
  }
  if (text.match(/\b(travel|voyage|pays|ville|visiter|paris|france)\b/)) {
    return "Voyager est une excellente façon d'apprendre ! Si vous pouviez visiter n'importe quel pays, où iriez-vous ? [TIP: 'Si vous pouviez' uses the conditional — a very useful French tense for hypotheticals. 'Pouviez' comes from 'pouvoir' (to be able to).]";
  }

  // Fallback to rotating responses if no keywords match
  const response = OFFLINE_RESPONSES[offlineIndex % OFFLINE_RESPONSES.length];
  offlineIndex++;
  return response;
}
