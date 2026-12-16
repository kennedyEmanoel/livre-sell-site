import type { Metadata } from 'next';
import { WaitlistForm } from '@/components/form/waitlist-form';
import { getSiteUrl } from '@/lib/site-info';
import { getSpots } from '@/lib/spots';

export const metadata: Metadata = { title: 'Entre na lista' };

export default async function SignupPage() {
  const spots = await getSpots();
  return (
    <WaitlistForm isFull={spots?.isFull ?? false} shareUrl={getSiteUrl()} />
  );
}
