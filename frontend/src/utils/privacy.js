// Oculta en pantalla las secuencias de 5 dígitos o más que dicta la persona
// (número de cuenta, código postal, número de pedido). El agente igual los recibe por voz;
// esto solo evita que queden visibles en la transcripción.
const LONG_NUMBER = /\d(?:[\s.-]?\d){4,}/g;

export function maskSensitiveDigits(text) {
  return String(text ?? "").replace(LONG_NUMBER, (match) => "•".repeat(Math.min(match.replace(/\D/g, "").length, 8)));
}

export function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}
