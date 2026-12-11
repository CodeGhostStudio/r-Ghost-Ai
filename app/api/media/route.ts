import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 300;

interface MediaRequestBody {
  kind?: 'image' | 'video' | 'audio';
  prompt?: string;
  imageModel?: 'gemini-3.1-flash-lite-image' | 'gemini-nano-banana-3';
  aspectRatio?: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
  imageSize?: '1K' | '2K' | '4K';
  videoDuration?: '5s' | '10s' | '15s';
  videoResolution?: '720p' | '1080p';
  audioModel?: 'lyria-3-clip-preview' | 'lyria-3-pro-preview';
  referenceImageData?: string;
  referenceImageMimeType?: string;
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

function formatMediaError(error: unknown): { message: string; status: number } {
  const raw = error instanceof Error ? error.message : 'Media generation failed.';
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED')) {
    return {
      message: 'Invalid or unauthorized Gemini API key. Check your key in Admin Settings.',
      status: 403,
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      message:
        'A billing-enabled Gemini API key is required for this model or quota was reached. Check your key in Admin Settings.',
      status: 429,
    };
  }
  return { message: raw, status: 500 };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as MediaRequestBody;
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

    const kind = body.kind;
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 4000) : '';

    if (!kind || !['image', 'video', 'audio'].includes(kind)) {
      return NextResponse.json({ error: 'Invalid generation mode.' }, { status: 400 });
    }
    if (!prompt) {
      return NextResponse.json({ error: 'A prompt is required.' }, { status: 400 });
    }

    const ai = getAiClient(apiKey);
    const hasRefImage =
      typeof body.referenceImageData === 'string' && body.referenceImageData.length > 0;
    const refMime = body.referenceImageMimeType || 'image/png';

    if (kind === 'image') {
      const model =
        body.imageModel === 'gemini-nano-banana-3'
          ? 'gemini-nano-banana-3'
          : 'gemini-3.1-flash-lite-image';
      const aspectRatio = body.aspectRatio || '1:1';
      const imageSize = body.imageSize || '1K';

      const parts = hasRefImage
        ? [
            { inlineData: { data: body.referenceImageData!, mimeType: refMime } },
            { text: prompt },
          ]
        : [{ text: prompt }];

      const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio,
            ...(model === 'gemini-nano-banana-3' ? { imageSize } : {}),
          },
        },
      });

      let mediaUrl = '';
      let mimeType = 'image/png';
      let textOutput = '';

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.thought) continue;
        if (part.inlineData?.data && !mediaUrl) {
          mimeType = part.inlineData.mimeType ?? 'image/png';
          mediaUrl = `data:${mimeType};base64,${part.inlineData.data}`;
        } else if (part.text) {
          textOutput += part.text;
        }
      }

      if (!mediaUrl) {
        return NextResponse.json(
          { error: textOutput || 'No image was returned by the model.' },
          { status: 502 }
        );
      }

      return NextResponse.json({
        kind: 'image',
        model,
        mediaUrl,
        mimeType,
        caption: textOutput.trim(),
        meta: `${aspectRatio}${model === 'gemini-nano-banana-3' ? ` · ${imageSize}` : ''}`,
      });
    }

    if (kind === 'video') {
      const aspectRatio = body.aspectRatio === '9:16' ? '9:16' : '16:9';
      const duration = body.videoDuration || '10s';
      const resolution = body.videoResolution === '1080p' ? '1080p' : '720p';

      const input = hasRefImage
        ? [
            { type: 'image' as const, mime_type: refMime, data: body.referenceImageData! },
            { type: 'text' as const, text: prompt },
          ]
        : prompt;

      const interaction = await ai.interactions.create(
        {
          model: 'gemini-omni-1.2-flash',
          input,
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: 'video',
            aspect_ratio: aspectRatio,
            duration,
            resolution,
          },
        },
        { timeout: 300000 }
      );

      const videoPart = interaction.output_video;
      const mimeType = videoPart?.mime_type || 'video/mp4';
      const mediaUrl = videoPart?.data
        ? `data:${mimeType};base64,${videoPart.data}`
        : videoPart?.uri || '';

      if (!mediaUrl) {
        return NextResponse.json(
          { error: interaction.output_text || 'No video was returned by Flow.' },
          { status: 502 }
        );
      }

      return NextResponse.json({
        kind: 'video',
        model: 'gemini-omni-1.2-flash',
        mediaUrl,
        mimeType,
        caption: interaction.output_text || '',
        meta: `${aspectRatio} · ${duration} · ${resolution}`,
      });
    }

    const audioModel =
      body.audioModel === 'lyria-3-pro-preview'
        ? 'lyria-3-pro-preview'
        : 'lyria-3-clip-preview';

    const contents = hasRefImage
      ? {
          parts: [
            { text: prompt },
            { inlineData: { data: body.referenceImageData!, mimeType: refMime } },
          ],
        }
      : prompt;

    const stream = await ai.models.generateContentStream({
      model: audioModel,
      contents,
    });

    const audioChunks: Buffer[] = [];
    let lyrics = '';
    let mimeType = 'audio/mpeg';

    for await (const chunk of stream) {
      const parts = chunk.candidates?.[0]?.content?.parts;
      if (!parts) continue;
      for (const part of parts) {
        if (part.inlineData?.data) {
          if (audioChunks.length === 0 && part.inlineData.mimeType) {
            mimeType = part.inlineData.mimeType;
          }
          audioChunks.push(Buffer.from(part.inlineData.data, 'base64'));
        }
        if (part.text) {
          lyrics += part.text;
        }
      }
    }

    if (audioChunks.length === 0) {
      return NextResponse.json(
        { error: lyrics.trim() || 'No audio stream was returned by Flow Music.' },
        { status: 502 }
      );
    }

    const audioBase64 = Buffer.concat(audioChunks).toString('base64');
    return NextResponse.json({
      kind: 'audio',
      model: audioModel,
      mediaUrl: `data:${mimeType};base64,${audioBase64}`,
      mimeType,
      caption: lyrics.trim(),
      meta: audioModel === 'lyria-3-pro-preview' ? 'Full Track' : '30s Clip',
    });
  } catch (error) {
    const { message, status } = formatMediaError(error);
    return NextResponse.json({ error: message }, { status });
  }
}
