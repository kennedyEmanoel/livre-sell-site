const KEY = 'utm_source';

/** Guarda o ?utm_source= do link aberto, para usar no fim do formulário. */
export function captureSource() {
  const source = new URLSearchParams(window.location.search).get(KEY);
  if (!source) return;
  try {
    sessionStorage.setItem(KEY, source);
  } catch {
    // Navegador sem armazenamento: segue sem a origem.
  }
}

export function readSource(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}
