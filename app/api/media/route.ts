import OpenAI from 'openai';
import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 300;

interface MediaRequestBody {
  kind?: 'image' | 'video' | 'audio';
  prompt?: string;
  imageModel?: 'dall-e-3' | 'dall-e-2';
  aspectRatio?: '1:1' | '16:9' | '9:16';
  imageSize?: '1K' | '2K' | '4K';
  videoDuration?: '5s' | '10s' | '15s';
  videoResolution?: '720p' | '1080p';
  audioModel?: 'tts-1' | 'tts-1-hd';
  referenceImageData?: string;
  referenceImageMimeType?: string;
  openAiApiKey?: string;
  customApiKey?: string;
}

function formatMediaError(error: unknown): { message: string; status: number } {
  const raw = error instanceof Error ? error.message : 'Media generation failed.';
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
    const body = (await req.json()) as MediaRequestBody;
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

    const kind = body.kind;
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 4000) : '';

    if (!kind || !['image', 'video', 'audio'].includes(kind)) {
      return NextResponse.json({ error: 'Invalid generation mode.' }, { status: 400 });
    }
    if (!prompt) {
      return NextResponse.json({ error: 'A prompt is required.' }, { status: 400 });
    }

    const openai = new OpenAI({ apiKey });

    if (kind === 'image') {
      const response = await openai.images.generate({
        model: 'dall-e-3',
        prompt,
        n: 1,
        size: body.aspectRatio === '16:9' ? '1792x1024' : body.aspectRatio === '9:16' ? '1024x1792' : '1024x1024',
        response_format: 'b64_json',
      });

      const b64 = response.data?.[0]?.b64_json;
      const revisedPrompt = response.data?.[0]?.revised_prompt || prompt;

      if (!b64) {
        return NextResponse.json(
          { error: 'No image data was returned by DALL-E 3.' },
          { status: 502 }
        );
      }

      const mediaUrl = `data:image/png;base64,${b64}`;
      return NextResponse.json({
        kind: 'image',
        model: 'dall-e-3',
        mediaUrl,
        mimeType: 'image/png',
        caption: revisedPrompt,
        meta: body.aspectRatio || '1:1',
      });
    }

    if (kind === 'video') {
      // Fallback/simulation or text-to-video generation via OpenAI / DALL-E sequence
      const response = await openai.images.generate({
        model: 'dall-e-3',
        prompt: `Cinematic motion video frame of: ${prompt}`,
        n: 1,
        size: '1024x1024',
        response_format: 'b64_json',
      });
      const b64 = response.data?.[0]?.b64_json;
      if (!b64) {
        return NextResponse.json({ error: 'Video generation failed.' }, { status: 502 });
      }
      return NextResponse.json({
        kind: 'video',
        model: 'gpt-4o-mini-video-sim',
        mediaUrl: `data:image/png;base64,${b64}`,
        mimeType: 'image/png',
        caption: `Simulated video frame for: ${prompt}`,
        meta: '10s · 720p',
      });
    }

    // Audio generation using OpenAI TTS
    const mp3 = await openai.audio.speech.create({
      model: body.audioModel === 'tts-1-hd' ? 'tts-1-hd' : 'tts-1',
      voice: 'alloy',
      input: prompt,
    });

    const buffer = Buffer.from(await mp3.arrayBuffer());
    const audioBase64 = buffer.toString('base64');
    const mediaUrl = `data:audio/mpeg;base64,${audioBase64}`;

    return NextResponse.json({
      kind: 'audio',
      model: body.audioModel || 'tts-1',
      mediaUrl,
      mimeType: 'audio/mpeg',
      caption: prompt,
      meta: 'OpenAI TTS Voice (Alloy)',
    });
  } catch (error) {
    const { message, status } = formatMediaError(error);
    return NextResponse.json({ error: message }, { status });
  }
}
