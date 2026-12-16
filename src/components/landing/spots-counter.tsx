import type { Spots } from '@/lib/spots';

export function SpotsCounter({ spots }: { spots: Spots }) {
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-2">
      <div
        aria-hidden
        className="h-2 overflow-hidden rounded-full bg-[#f0e6c0]"
      >
        <div
          className="h-2 rounded-full bg-ink"
          style={{ width: `${(spots.taken / spots.total) * 100}%` }}
        />
      </div>
      <p className="text-sm text-balance text-ink-muted">
        {spots.taken} de {spots.total} vagas preenchidas&nbsp;· leva menos de 1
        minuto
      </p>
    </div>
  );
}
