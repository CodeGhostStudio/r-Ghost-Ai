# r/Ghost Ai 👻

> A high-performance, full-screen Apple iOS-styled PWA AI chatbot built with **Next.js 15 App Router**, **Tailwind CSS**, and **OpenAI** (supporting **GPT-4o Mini**, **GPT-4o**, **DALL-E 3**, and **OpenAI TTS**), featuring local privacy (`localStorage`), human-voice personas, and a built-in Reddit post & reply tracker.

---

## ✨ Key Features

- **Apple iOS PWA & Design System**: Full-screen standalone native iOS appearance with OLED black surfaces (`#000000`), frosted glass vibrancy blurs (`backdrop-filter`), SF Pro typography, 0.5px hairlines, and tactile haptic vibration feedback.
- **BYOK (Bring Your Own Key)**: Secure browser-based OpenAI API key entry in Admin Settings.
- **Multimodal Creation Modes**: Seamlessly switch between **Chat**, **Image Generation (DALL-E 3)**, **Video Generation**, and **Audio TTS (Alloy)** from the `+` composer menu.
- **Human-Voice & Custom Personas**: Fine-tune bot tone, conciseness, formality, creativity, and system structural rules.
- **Reddit Reply Tracker**: Track subreddit posts, draft responses, and monitor engagement directly inside your sidebar.
- **Zero Configuration Local Storage**: All chats, settings, and personas are stored locally in your browser (`localStorage`) for absolute privacy and zero backend provisioning friction.

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js 18+ or Bun installed on your machine.

### Installation & Run

1. Clone or fork the repository:
   ```bash
   git clone https://github.com/your-username/r-ghost-ai.git
   cd r-ghost-ai
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🌍 Deployment

### Deploy to Vercel (Recommended)
1. Push your repository to GitHub.
2. Import the project into [Vercel](https://vercel.com).
3. (Optional) Set your `OPENAI_API_KEY` in Vercel Environment Variables, or enter your key directly in the app's **Admin Settings**.
4. Click **Deploy**.

### Deploy to Cloudflare Pages / Static Hosts
This app runs on Next.js App Router with API routes (`/api/chat`, `/api/media`). For Cloudflare Pages, use the `@cloudflare/next-on-pages` adapter or deploy directly to Vercel / Node.js hosting platforms for full API route support.

---

## 📜 License
MIT License. Feel free to fork, clone, and build upon r/Ghost Ai!
