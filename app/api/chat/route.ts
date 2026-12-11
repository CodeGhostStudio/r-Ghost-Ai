import OpenAI from 'openai';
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
  openAiApiKey?: string;
  customApiKey?: string;
}

function formatOpenAIError(error: unknown): { message: string; status: number } {
  const raw = error instanceof Error ? error.message : 'OpenAI request failed.';
  if (raw.includes('401') || raw.includes('Incorrect API key')) {
    return {
      message: 'Invalid or unauthorized OpenAI API key. Check your key in Admin Settings.',
      status: 403,
    };
  }
  if (raw.includes('429') || raw.includes('Rate limit')) {
    return {
      message: 'OpenAI rate limit or quota exceeded. Check your OpenAI account credits in Admin Settings.',
      status: 429,
    };
  }
  return { message: raw, status: 500 };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChatRequestBody;
    const apiKey =
      (body.openAiApiKey && body.openAiApiKey.trim()) ||
      (body.customApiKey && body.customApiKey.trim()) ||
      process.env.OPENAI_API_KEY ||
      process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'OPENAI_API_KEY is not configured. Enter your OpenAI API key in Admin Settings (or configure OPENAI_API_KEY).',
        },
        { status: 500 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (messages.length === 0) {
      return NextResponse.json({ error: 'At least one message is required.' }, { status: 400 });
    }

    const model =
      typeof body.model === 'string' && body.model.trim().length > 0
        ? body.model.trim().slice(0, 64)
        : 'gpt-4o-mini';

    const openaiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    if (typeof body.systemInstruction === 'string' && body.systemInstruction.trim().length > 0) {
      openaiMessages.push({
        role: 'system',
        content: body.systemInstruction.trim().slice(0, 14000),
      });
    }

    for (const m of messages) {
      openaiMessages.push({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.content || '').slice(0, 32000),
      });
    }

    const responseFormat =
      body.outputFormat === 'json' ? { type: 'json_object' as const } : undefined;

    const useStreaming = body.streaming !== false;

    if (!useStreaming) {
      const completion = await openai.chat.completions.create({
        model,
        messages: openaiMessages,
        response_format: responseFormat,
      });
      return NextResponse.json({ text: completion.choices[0]?.message?.content ?? '' });
    }

    const stream = await openai.chat.completions.create({
      model,
      messages: openaiMessages,
      response_format: responseFormat,
      stream: true,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content;
            if (text) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
              );
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (streamError) {
          const { message } = formatOpenAIError(streamError);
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
    const { message, status } = formatOpenAIError(error);
    return NextResponse.json({ error: message }, { status });
  }
}
