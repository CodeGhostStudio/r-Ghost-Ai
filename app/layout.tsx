import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
    { media: '(prefers-color-scheme: light)', color: '#000000' },
  ],
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
};

export const metadata: Metadata = {
  title: 'r/Ghost Ai',
  description:
    'r/Ghost Ai — Full-screen iOS-styled PWA chatbot with custom system structure, human-voice personas, and local privacy.',
  applicationName: 'r/Ghost Ai',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'r/Ghost Ai',
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    'mobile-web-app-capable': 'yes',
  },
  icons: {
    icon: [
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/pwa-192x192.png',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'r/Ghost Ai',
    description:
      'r/Ghost Ai — Full-screen iOS-styled PWA chatbot with custom system structure, human-voice personas, and local privacy.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'r/Ghost Ai',
    description:
      'r/Ghost Ai — Full-screen iOS-styled PWA chatbot with custom system structure, human-voice personas, and local privacy.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body
        suppressHydrationWarning
        className="bg-black text-white font-sans antialiased selection:bg-[#0A84FF]/35 selection:text-white overscroll-none"
      >
        {children}
      </body>
    </html>
  );
}
