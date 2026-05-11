import type { Metadata } from 'next';
import '../styles/globals.scss';

export const metadata: Metadata = {
  title: 'Luna & Amélie — AI Language Tutors',
  description:
    'A voice-interactive language learning app powered by AI. Practice speaking, pronunciation, and vocabulary in English or French with your virtual AI tutor.',
  keywords: ['language learning', 'AI tutor', 'English tutor', 'French tutor', 'pronunciation practice', 'Gemini AI'],
  authors: [{ name: 'Language Tutor Team' }],
  openGraph: {
    title: 'Luna & Amélie — AI Language Tutors',
    description: 'A voice-interactive language learning app powered by AI. Practice your pronunciation and conversational skills.',
    type: 'website',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#000000',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
