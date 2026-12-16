import { AppPreview } from '@/components/landing/app-preview';
import { Benefits } from '@/components/landing/benefits';
import { Faq } from '@/components/landing/faq';
import { FinalCta } from '@/components/landing/final-cta';
import { Footer } from '@/components/landing/footer';
import { Founder } from '@/components/landing/founder';
import { Header } from '@/components/landing/header';
import { Hero } from '@/components/landing/hero';
import { HowItWorks } from '@/components/landing/how-it-works';
import { getLandingCopy } from '@/config/landing-copy';
import { getSpots } from '@/lib/spots';

export default async function HomePage() {
  const spots = await getSpots();
  const isFull = spots?.isFull ?? false;
  const copy = getLandingCopy(isFull);

  return (
    <>
      <Header cta={copy.headerCta} />
      <main>
        <Hero copy={copy} spots={spots} />
        {!isFull && <Benefits />}
        <AppPreview />
        <HowItWorks copy={copy} />
        <Founder />
        <Faq freeAnswer={copy.faqFree} />
        <FinalCta copy={copy} />
      </main>
      <Footer />
    </>
  );
}
