# r/Ghost Ai

> An Apple-iOS-styled, privacy-first PWA chatbot for chat, image and audio creation, custom personas, and Reddit drafting.

## About

**r/Ghost Ai** is a full-screen, mobile-first AI workspace built for fast, personalized conversations and creative generation. It combines a native iOS-inspired interface with OpenAI chat, DALL-E 3 image generation, text-to-speech, configurable human-style personas, browser-local storage, and a Reddit reply tracker.

- Try the live app: https://rghostai.vercel.app
- Source: https://github.com/CodeGhostStudio/r-Ghost-Ai
- License: MIT

## Reddit launch post

See [`REDDIT_LAUNCH.md`](./REDDIT_LAUNCH.md) for ready-to-publish title, body, and community description copy.

## Features

- **Apple iOS PWA & Design System**: Full-screen standalone experience with OLED surfaces, frosted-glass effects, SF Pro typography, hairline borders, and tactile haptic feedback.
- **Bring Your Own Key**: Enter an OpenAI API key in Admin Settings for browser-based use.
- **Multimodal Creation**: Chat, DALL-E 3 image generation, and OpenAI text-to-speech from the composer menu.
- **Human-Voice & Custom Personas**: Adjust tone, conciseness, formality, creativity, and system instructions.
- **Reddit Reply Tracker**: Save tracked posts, draft replies, and monitor engagement from the sidebar.
- **Local-First Storage**: Chats, settings, and personas are stored in `localStorage` in the browser.

## Getting Started Locally

### Prerequisites

- Node.js 18+ or Bun

### Installation

```bash
git clone https://github.com/CodeGhostStudio/r-Ghost-Ai.git
cd r-Ghost-Ai
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Deployment

Deploy with Vercel or another Node.js host that supports Next.js API routes. The app can use an environment-level `OPENAI_API_KEY`, or users can enter their own key in **Admin Settings**.

## License

MIT License. Feel free to fork, clone, and build upon r/Ghost Ai.
