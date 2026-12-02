import { useEffect, useRef } from "react";
import { AGENT_DISPLAY_NAME } from "../../config/agent";
import { maskSensitiveDigits } from "../../utils/privacy";

// Transcripción en vivo. Las frases de la persona se muestran con los números largos ocultos.
export default function Transcript({ lines, live }) {
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [lines.length]);

  return (
    <div className="transcript">
      <div className="transcript-head">
        <h3>{live ? "Transcripción en vivo" : "Transcripción de la llamada"}</h3>
        <span>Los números que usted dicta se ocultan en pantalla.</span>
      </div>
      <ol ref={listRef} className="transcript-list" aria-live="polite">
        {lines.length === 0 && <li className="transcript-empty">Esperando el saludo de {AGENT_DISPLAY_NAME}…</li>}
        {lines.map((line) => (
          <li key={line.id} className={`transcript-line transcript-line--${line.role}`}>
            <span className="transcript-who">{line.role === "agent" ? AGENT_DISPLAY_NAME : "Usted"}</span>
            <p>{line.role === "user" ? maskSensitiveDigits(line.text) : line.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
