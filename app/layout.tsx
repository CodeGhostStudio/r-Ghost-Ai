import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Fraunces, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const sans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const display = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-display',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
});

export const viewport: Viewport = {
  themeColor: '#0d0d10',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'r/Ghost Ai',
  description: 'r/Ghost Ai — Apple-styled full-screen PWA chatbot with custom system structure, human-voice personas, and Firebase backend.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'r/Ghost Ai',
  },
  icons: {
    icon: '/icon.svg',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'r/Ghost Ai',
    description: 'r/Ghost Ai — Apple-styled full-screen PWA chatbot with custom system structure, human-voice personas, and Firebase backend.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'r/Ghost Ai',
    description: 'r/Ghost Ai — Apple-styled full-screen PWA chatbot with custom system structure, human-voice personas, and Firebase backend.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${sans.variable} ${display.variable} ${mono.variable}`}>
      <body
        suppressHydrationWarning
        className="bg-[#0d0d10] text-zinc-100 font-sans antialiased selection:bg-white/20 selection:text-white overscroll-none"
      >
        {children}
      </body>
    </html>
  );
}
