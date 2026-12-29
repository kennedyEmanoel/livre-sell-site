const KEY = 'theme';
const EVENT = 'themechange';

/** `system` acompanha o tema do aparelho. */
export type ThemeChoice = 'dark' | 'light' | 'system';

/**
 * Põe o tema no <html> antes de a página aparecer, para não piscar na cor
 * errada, e o atualiza quando a pessoa escolhe outro ou o aparelho muda. Se o
 * tema é diferente do aparelho, a barra do navegador também muda de cor.
 */
export const THEME_SCRIPT = `(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const bar = document.createElement('meta');
  bar.name = 'theme-color';
  let choice;
  try { choice = localStorage.getItem('${KEY}'); } catch {}
  const apply = () => {
    const device = system.matches ? 'dark' : 'light';
    if (choice !== 'dark' && choice !== 'light') choice = 'system';
    const theme = choice === 'system' ? device : choice;
    root.dataset.theme = theme;
    root.dataset.themeChoice = choice;
    if (theme === device) return bar.remove();
    bar.content = theme === 'dark' ? '#161615' : '#f7f7f5';
    document.head.prepend(bar);
  };
  apply();
  system.addEventListener('change', apply);
  addEventListener('${EVENT}', (event) => {
    choice = event.detail;
    apply();
  });
})()`;

export const getThemeChoice = () =>
  (document.documentElement.dataset.themeChoice ?? 'system') as ThemeChoice;

/** Troca o tema e guarda a escolha neste navegador. */
export function chooseTheme(choice: ThemeChoice) {
  try {
    if (choice === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {
    // Sem acesso ao armazenamento, a escolha vale só até fechar a página.
  }
  dispatchEvent(new CustomEvent<ThemeChoice>(EVENT, { detail: choice }));
}
