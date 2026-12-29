import type { Viewport } from 'next';
import { Header } from '@/components/landing/header';
import { PhoneStory } from '@/components/phone-story/phone-story';
import { SmoothScroll } from '@/components/smooth-scroll';
import { getHeaderCta } from '@/config/landing-copy';
import { getSpots } from '@/lib/spots';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f7f5' },
    { media: '(prefers-color-scheme: dark)', color: '#161615' },
  ],
};

export default async function HomePage() {
  const spots = await getSpots();

  return (
    <div className="bg-surface">
      <SmoothScroll />
      <Header cta={getHeaderCta(spots?.isFull ?? false)} />
      {/* As próximas seções (planos, perguntas...) entram aqui, antes ou depois da história. */}
      <main>
        <PhoneStory />
      </main>
    </div>
  );
}
