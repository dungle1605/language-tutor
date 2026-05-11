import type { ChatMessage, TutorType } from '@/lib/ai/types';
import { getSystemPrompt } from '@/lib/ai/prompts';

export interface AIProvider {
  sendMessage(history: ChatMessage[], userMessage: string, tutor: TutorType): Promise<string>;
}

export class LocalPythonProvider implements AIProvider {
  async sendMessage(history: ChatMessage[], userMessage: string, tutor: TutorType): Promise<string> {
    const pythonMessages = [
      { role: 'system', content: getSystemPrompt(tutor) },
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
      body: JSON.stringify({ messages: pythonMessages }),
    });

    if (!res.ok) {
      throw new Error(`Python API error ${res.status}. Make sure the Python server is running on port 8000!`);
    }

    const data = await res.json();
    return data.message?.content ?? 'Sorry, I could not understand the Python response.';
  }
}

export class OllamaProvider implements AIProvider {
  async sendMessage(history: ChatMessage[], userMessage: string, tutor: TutorType): Promise<string> {
    const ollamaMessages = [
      { role: 'system', content: getSystemPrompt(tutor) },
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
        model: 'llama3', 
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
}

export class DeepSeekProvider implements AIProvider {
  constructor(private apiKey: string) {}

  async sendMessage(history: ChatMessage[], userMessage: string, tutor: TutorType): Promise<string> {
    const deepseekMessages = [
      { role: 'system', content: getSystemPrompt(tutor) },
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
        Authorization: `Bearer ${this.apiKey.trim()}`,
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
}

export class GeminiProvider implements AIProvider {
  constructor(private apiKey: string) {}

  async sendMessage(history: ChatMessage[], userMessage: string, tutor: TutorType): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${this.apiKey}`;
    const messages: ChatMessage[] = [
      ...history,
      { role: 'user', parts: [{ text: userMessage }] },
    ];

    const body = {
      system_instruction: {
        parts: [{ text: getSystemPrompt(tutor) }],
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
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || `API error ${res.status}`);
    }

    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? 'Sorry, I could not understand that.';
  }
}

export function getProvider(apiKey: string): AIProvider | null {
  const normalizedKey = apiKey.trim().toLowerCase();
  
  if (!normalizedKey) {
    return null; // Will fallback to offline logic
  }
  if (normalizedKey === 'localpython') {
    return new LocalPythonProvider();
  }
  if (normalizedKey === 'ollama') {
    return new OllamaProvider();
  }
  if (apiKey.trim().startsWith('sk-')) {
    return new DeepSeekProvider(apiKey);
  }
  
  return new GeminiProvider(apiKey);
}
