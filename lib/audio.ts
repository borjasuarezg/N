type AudioContextConstructor = typeof AudioContext;

function obtenerAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Constructor: AudioContextConstructor | undefined =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: AudioContextConstructor })
      .webkitAudioContext;
  if (!Constructor) return null;
  return new Constructor();
}

function emitirTono(
  contexto: AudioContext,
  frecuencia: number,
  inicio: number,
  duracion: number,
) {
  const oscilador = contexto.createOscillator();
  const ganancia = contexto.createGain();

  oscilador.type = "sine";
  oscilador.frequency.setValueAtTime(frecuencia, inicio);

  ganancia.gain.setValueAtTime(0.0001, inicio);
  ganancia.gain.exponentialRampToValueAtTime(0.18, inicio + 0.02);
  ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);

  oscilador.connect(ganancia);
  ganancia.connect(contexto.destination);
  oscilador.start(inicio);
  oscilador.stop(inicio + duracion + 0.02);
}

/** Doble tono agradable generado íntegramente con Web Audio API. */
export function reproducirAlerta(): void {
  const contexto = obtenerAudioContext();
  if (!contexto) return;

  void contexto.resume();
  const ahora = contexto.currentTime + 0.01;
  emitirTono(contexto, 784, ahora, 0.16);
  emitirTono(contexto, 1046.5, ahora + 0.18, 0.26);

  window.setTimeout(() => void contexto.close(), 1000);
}
