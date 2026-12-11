import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

interface IncomingMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  messages?: IncomingMessage[];
  model?: string;
  thinkingLevel?: 'MINIMAL' | 'LOW' | 'MEDIUM' | 'HIGH';
  systemInstruction?: string;
  outputFormat?: 'prose' | 'bullets' | 'json' | 'custom';
  streaming?: boolean;
  customApiKey?: string;
}

function getAiClient(apiKey: string) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function resolveThinkingLevel(
  model: string,
  level?: 'MINIMAL' | 'LOW' | 'MEDIUM' | 'HIGH'
): ThinkingLevel | undefined {
  if (!level) return undefined;
  const isGemini4 = model.startsWith('gemini-4');
  if (isGemini4 && level === 'MINIMAL') {
    return ThinkingLevel.LOW;
  }
  switch (level) {
    case 'MINIMAL':
      return ThinkingLevel.MINIMAL;
    case 'LOW':
      return ThinkingLevel.LOW;
    case 'MEDIUM':
      return ThinkingLevel.MEDIUM;
    case 'HIGH':
      return ThinkingLevel.HIGH;
    default:
      return undefined;
  }
}

function formatGeminiError(error: unknown): { message: string; status: number } {
  const raw = error instanceof Error ? error.message : 'Gemini request failed.';
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    return {
      message: 'Invalid or unauthorized Gemini API key. Check your key in Admin Settings.',
      status: 403,
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      message:
        'Gemini API quota reached or paid key required for this model. Check your key in Admin Settings.',
      status: 429,
    };
  }
  return { message: raw, status: 500 };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChatRequestBody;
    const apiKey = (body.customApiKey && body.customApiKey.trim()) || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'GEMINI_API_KEY is not configured. Enter your API key in Admin Settings (or configure GEMINI_API_KEY).',
        },
        { status: 500 }
      );
    }

    const ai = getAiClient(apiKey);

    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (messages.length === 0) {
      return NextResponse.json({ error: 'At least one message is required.' }, { status: 400 });
    }

    const model =
      typeof body.model === 'string' && body.model.trim().length > 0
        ? body.model.trim().slice(0, 64)
        : 'gemini-4-hydrogen';

    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content || '').slice(0, 32000) }],
    }));

    const thinkingLevel = resolveThinkingLevel(model, body.thinkingLevel);
    const config: {
      systemInstruction?: string;
      responseMimeType?: string;
      thinkingConfig?: { thinkingLevel: ThinkingLevel };
    } = {};

    if (typeof body.systemInstruction === 'string' && body.systemInstruction.trim().length > 0) {
      config.systemInstruction = body.systemInstruction.trim().slice(0, 14000);
    }

    if (body.outputFormat === 'json') {
      config.responseMimeType = 'application/json';
    }

    if (thinkingLevel) {
      config.thinkingConfig = { thinkingLevel };
    }

    const useStreaming = body.streaming !== false;

    if (!useStreaming) {
      const response = await ai.models.generateContent({
        model,
        contents,
        config,
      });
      return NextResponse.json({ text: response.text ?? '' });
    }

    const stream = await ai.models.generateContentStream({
      model,
      contents,
      config,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.text;
            if (text) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
              );
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (streamError) {
          const { message } = formatGeminiError(streamError);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`)
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    const { message, status } = formatGeminiError(error);
    return NextResponse.json({ error: message }, { status });
  }
}
