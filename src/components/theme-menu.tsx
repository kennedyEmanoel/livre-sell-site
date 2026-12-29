'use client';

import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { chooseTheme, getThemeChoice, type ThemeChoice } from '@/lib/theme';

const OPTIONS = [
  { value: 'dark', label: 'Escuro', Icon: Moon },
  { value: 'light', label: 'Claro', Icon: Sun },
  { value: 'system', label: 'Sistema', Icon: Monitor },
] as const;

/** Botão que abre a escolha do tema. O ícone mostra o tema que está na tela. */
export function ThemeMenu() {
  /** Opção marcada enquanto o menu está aberto; null = fechado. */
  const [current, setCurrent] = useState<ThemeChoice | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const isOpen = current !== null;

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: Event) => {
      if (!container.current?.contains(event.target as Node)) setCurrent(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setCurrent(null);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  function pick(choice: ThemeChoice) {
    chooseTheme(choice);
    setCurrent(null);
    button.current?.focus();
  }

  return (
    <div ref={container} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-label="Tema do site"
        aria-expanded={isOpen}
        onClick={() => setCurrent(isOpen ? null : getThemeChoice())}
        className="flex size-11 items-center justify-center rounded-full transition-colors hover:bg-line"
      >
        <Sun className="size-5 dark:hidden" aria-hidden />
        <Moon className="hidden size-5 dark:block" aria-hidden />
      </button>
      {isOpen && (
        <div
          role="group"
          aria-label="Tema do site"
          className="absolute top-full right-0 mt-1 w-36 rounded-2xl border border-line bg-card p-1 shadow-lg"
        >
          {OPTIONS.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === current}
              onClick={() => pick(value)}
              className="flex h-11 w-full items-center gap-2.5 rounded-xl px-2.5 text-[15px] font-semibold transition-colors hover:bg-line"
            >
              <Icon className="size-[18px]" aria-hidden />
              {label}
              {value === current && (
                <Check className="ml-auto size-4" aria-hidden />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
