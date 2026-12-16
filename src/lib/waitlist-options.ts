import type { CurrentMethod, Sells } from '@/generated/prisma/enums';

type Option<T extends string> = { value: T; label: string };

export const SELLS_OPTIONS: Option<Sells>[] = [
  { value: 'CLOTHING', label: 'Roupas' },
  { value: 'UNDERWEAR', label: 'Moda íntima' },
  { value: 'SWEETS', label: 'Doces' },
  { value: 'OTHER', label: 'Outro' },
];

export const CURRENT_METHOD_OPTIONS: Option<CurrentMethod>[] = [
  { value: 'NOTEBOOK', label: 'Caderno' },
  { value: 'SPREADSHEET', label: 'Planilha' },
  { value: 'OTHER_APP', label: 'Outro app' },
  { value: 'NONE', label: 'Não anoto' },
];
