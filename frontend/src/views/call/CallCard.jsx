import { useConversationInput } from "@elevenlabs/react";
import { AGENT_DISPLAY_NAME } from "../../config/agent";
import { useCallSession } from "../../controllers/context/CallSessionContext";
import { useNovaMartCall } from "../../controllers/call/useNovaMartCall";
import { formatDuration } from "../../utils/privacy";
import MessageComposer from "./MessageComposer";
import ToolActivity from "./ToolActivity";
import Transcript from "./Transcript";
import "./call.css";

export default function CallCard() {
  const { endCall, isConfigured, isListening, isSpeaking, isTextMode, phase, startCall } = useNovaMartCall();
  const { activity, ended, error, transcript } = useCallSession();
  const { isMuted, setMuted } = useConversationInput();

  const isLive = phase === "active";
  const isIdleLike = phase === "idle" || phase === "ended" || phase === "error";
  const noun = isTextMode ? "chat" : "llamada";
  const statusLabel = getStatusLabel(phase, isSpeaking, isListening, isTextMode);

  // En "ended" y "error" el botón principal repite el modo que se usó la última vez.
  const restart = () => startCall(undefined, { textOnly: isTextMode });
  const primary = {
    idle: { label: `Llamar a ${AGENT_DISPLAY_NAME}`, action: () => startCall(), tone: "start" },
    connecting: { label: "Cancelar", action: endCall, tone: "end" },
    active: { label: `Terminar ${noun}`, action: endCall, tone: "end" },
    ending: { label: "Finalizando…", action: null, tone: "end" },
    ended: { label: isTextMode ? "Volver a escribir" : "Volver a llamar", action: restart, tone: "start" },
    error: { label: "Intentar de nuevo", action: restart, tone: "start" },
  }[phase];

  // Alternativa sin micrófono: útil en lugares con ruido.
  const secondary = isIdleLike
    ? (isTextMode && phase !== "idle"
      ? { label: `Llamar por voz a ${AGENT_DISPLAY_NAME}`, action: () => startCall() }
      : { label: "Escribir en lugar de hablar", action: () => startCall(undefined, { textOnly: true }) })
    : null;

  return (
    <section className={`call-card call-card--${phase}`} aria-labelledby="call-title">
      <div className="call-card-top">
        <span className={`call-status call-status--${phase}`} role="status" aria-live="polite">
          <span className="call-status-dot" aria-hidden="true" />
          {statusLabel}
        </span>
        {isLive && !isTextMode && (
          <button className="call-mute" type="button" aria-pressed={isMuted} onClick={() => setMuted(!isMuted)}>
            {isMuted ? "Activar micrófono" : "Silenciar micrófono"}
          </button>
        )}
      </div>

      <div className="call-hero">
        <span className={`call-orb ${isLive && !isTextMode && isSpeaking ? "call-orb--speaking" : ""} ${isLive && !isTextMode && isListening ? "call-orb--listening" : ""} ${phase === "connecting" ? "call-orb--connecting" : ""}`} aria-hidden="true" />
        <div>
          <h2 id="call-title">{getHeadline(phase, isTextMode)}</h2>
          <p className="call-sub">{getSubline(phase, ended, error, isTextMode)}</p>
        </div>
      </div>

      <div className="call-actions">
        <button
          className={`call-primary call-primary--${primary.tone}`}
          type="button"
          onClick={primary.action ?? undefined}
          disabled={!primary.action || !isConfigured}
        >
          {primary.label}
        </button>
        {secondary && (
          <button className="call-secondary" type="button" onClick={secondary.action} disabled={!isConfigured}>
            {secondary.label}
          </button>
        )}
      </div>

      {!isConfigured && (
        <p className="call-error" role="alert">Falta configurar VITE_NOVAMART_AGENT_ID. Ver README.</p>
      )}

      {(isLive || transcript.length > 0) && <Transcript lines={transcript} live={isLive} />}
      {isLive && <MessageComposer textMode={isTextMode} />}
      {activity.length > 0 && <ToolActivity items={activity} />}
    </section>
  );
}

function getStatusLabel(phase, isSpeaking, isListening, isTextMode) {
  if (phase === "connecting") return "Conectando";
  if (phase === "active" && isTextMode) return "Chat activo";
  if (phase === "active" && isSpeaking) return `${AGENT_DISPLAY_NAME} está hablando`;
  if (phase === "active" && isListening) return `${AGENT_DISPLAY_NAME} está escuchando`;
  if (phase === "active") return "Llamada activa";
  if (phase === "ending") return "Finalizando";
  if (phase === "ended") return isTextMode ? "Chat finalizado" : "Llamada finalizada";
  if (phase === "error") return "Sin conexión";
  return "Disponible";
}

function getHeadline(phase, isTextMode) {
  if (phase === "connecting") return "Conectando con NovaMart…";
  if (phase === "active" || phase === "ending") return isTextMode ? "Chat en curso" : "Llamada en curso";
  if (phase === "ended") return isTextMode ? "Chat finalizado" : "Llamada finalizada";
  if (phase === "error") return "No pudimos conectar";
  return `Hable con ${AGENT_DISPLAY_NAME}`;
}

function getSubline(phase, ended, error, isTextMode) {
  if (phase === "connecting") return isTextMode ? "Abriendo el chat…" : "Permita el uso del micrófono si el navegador lo pide.";
  if (phase === "active" || phase === "ending") {
    return isTextMode
      ? `Escriba su consulta. ${AGENT_DISPLAY_NAME} responde por escrito.`
      : "Hable con normalidad. Si hay ruido, silencie el micrófono y escriba abajo.";
  }
  if (phase === "ended") {
    const noun = isTextMode ? "el chat" : "la llamada";
    const who = { user: `Usted finalizó ${noun}.`, agent: `${AGENT_DISPLAY_NAME} finalizó ${noun}.` }[ended?.reason] ?? "";
    return `${who} Duración: ${formatDuration(ended?.durationSec ?? 0)}.`.trim();
  }
  if (phase === "error") return error || ended?.message || "La conexión se interrumpió.";
  return "Asistente virtual de atención al cliente, en español. Disponible las 24 horas.";
}
