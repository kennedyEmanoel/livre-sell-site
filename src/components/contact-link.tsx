import { site } from '@/config/site';
import { isPending } from '@/lib/site-info';

/** E-mail de contato. Vira link quando for preenchido em config/site.ts. */
export function ContactLink({ className }: { className?: string }) {
  if (isPending(site.contactEmail)) {
    return <span className={className}>{site.contactEmail}</span>;
  }
  return (
    <a href={`mailto:${site.contactEmail}`} className={className}>
      {site.contactEmail}
    </a>
  );
}
