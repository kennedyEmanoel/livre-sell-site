import type { Viewport } from 'next';
import { Header } from '@/components/landing/header';
import { PhoneStory } from '@/components/phone-story/phone-story';
import { SmoothScroll } from '@/components/smooth-scroll';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f7f5' },
    { media: '(prefers-color-scheme: dark)', color: '#161615' },
  ],
};

export default function HomePage() {
  return (
    <div className="bg-surface">
      <SmoothScroll />
      <Header />
      <main>
        <PhoneStory />
      </main>
    </div>
  );
}
