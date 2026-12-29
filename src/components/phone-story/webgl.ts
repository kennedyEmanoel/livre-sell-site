function checkHere(): boolean {
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
}

/**
 * Se o navegador consegue abrir o 3D. A primeira vez que a placa de vídeo é
 * usada pode segurar a página por um instante, então o teste roda num worker e
 * a deixa pronta. Onde o worker não consegue responder, testa na própria página.
 */
export function supportsWebGL(): Promise<boolean> {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    return Promise.resolve(checkHere());
  }
  return new Promise((resolve) => {
    const url = URL.createObjectURL(
      new Blob([
        "postMessage(new OffscreenCanvas(1, 1).getContext('webgl2') !== null)",
      ]),
    );
    const worker = new Worker(url);
    const finish = (supported: boolean) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(supported || checkHere());
    };
    const timer = setTimeout(() => finish(false), 3000);
    worker.onmessage = (event: MessageEvent<boolean>) => finish(event.data);
    worker.onerror = () => finish(false);
  });
}
