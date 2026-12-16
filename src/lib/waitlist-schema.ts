import { z } from 'zod';
import { CurrentMethod, Sells } from '@/generated/prisma/enums';
import { MESSAGES, NAME_MAX_LENGTH } from './waitlist-messages';
import { isValidWhatsapp, normalizeWhatsapp } from './whatsapp';

const cleanText = (value: string) =>
  value
    .replace(/\p{Cc}/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export const waitlistSchema = z.object({
  name: z
    .string(MESSAGES.name)
    .transform(cleanText)
    .pipe(
      z
        .string()
        .min(1, MESSAGES.name)
        .max(NAME_MAX_LENGTH, MESSAGES.nameTooLong),
    ),
  whatsapp: z
    .string(MESSAGES.whatsapp)
    .transform(normalizeWhatsapp)
    .refine(isValidWhatsapp, MESSAGES.whatsapp),
  sells: z.enum(Sells, MESSAGES.choice),
  currentMethod: z.enum(CurrentMethod, MESSAGES.choice),
  consent: z.literal(true, MESSAGES.consent),
  // Um utm_source estranho não pode impedir o cadastro: corta ou ignora.
  source: z
    .string()
    .transform((value) => cleanText(value).slice(0, 100) || null)
    .nullish()
    .catch(null),
});

export type WaitlistInput = z.output<typeof waitlistSchema>;
