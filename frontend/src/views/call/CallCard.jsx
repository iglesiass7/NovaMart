import { useConversationInput } from "@elevenlabs/react";
import { AGENT_DISPLAY_NAME } from "../../config/agent";
import { useCallSession } from "../../controllers/context/CallSessionContext";
import { useNovaMartCall } from "../../controllers/call/useNovaMartCall";
import { formatDuration } from "../../utils/privacy";
import ToolActivity from "./ToolActivity";
import Transcript from "./Transcript";
import "./call.css";

const ENDED_BY = {
  user: "Usted finalizó la llamada.",
  agent: `${AGENT_DISPLAY_NAME} finalizó la llamada.`,
};

export default function CallCard() {
  const { endCall, isConfigured, isListening, isSpeaking, phase, startCall } = useNovaMartCall();
  const { activity, ended, error, transcript } = useCallSession();
  const { isMuted, setMuted } = useConversationInput();

  const isLive = phase === "active";
  const statusLabel = getStatusLabel(phase, isSpeaking, isListening);

  const primary = {
    idle: { label: `Llamar a ${AGENT_DISPLAY_NAME}`, action: () => startCall(), tone: "start" },
    connecting: { label: "Cancelar", action: endCall, tone: "end" },
    active: { label: "Terminar llamada", action: endCall, tone: "end" },
    ending: { label: "Finalizando…", action: null, tone: "end" },
    ended: { label: "Volver a llamar", action: () => startCall(), tone: "start" },
    error: { label: "Intentar de nuevo", action: () => startCall(), tone: "start" },
  }[phase];

  return (
    <section className={`call-card call-card--${phase}`} aria-labelledby="call-title">
      <div className="call-card-top">
        <span className={`call-status call-status--${phase}`} role="status" aria-live="polite">
          <span className="call-status-dot" aria-hidden="true" />
          {statusLabel}
        </span>
        {isLive && (
          <button className="call-mute" type="button" aria-pressed={isMuted} onClick={() => setMuted(!isMuted)}>
            {isMuted ? "Activar micrófono" : "Silenciar micrófono"}
          </button>
        )}
      </div>

      <div className="call-hero">
        <span className={`call-orb ${isLive && isSpeaking ? "call-orb--speaking" : ""} ${isLive && isListening ? "call-orb--listening" : ""} ${phase === "connecting" ? "call-orb--connecting" : ""}`} aria-hidden="true" />
        <div>
          <h2 id="call-title">{getHeadline(phase)}</h2>
          <p className="call-sub">{getSubline(phase, ended, error)}</p>
        </div>
      </div>

      <button
        className={`call-primary call-primary--${primary.tone}`}
        type="button"
        onClick={primary.action ?? undefined}
        disabled={!primary.action || !isConfigured}
      >
        {primary.label}
      </button>

      {!isConfigured && (
        <p className="call-error" role="alert">Falta configurar VITE_NOVAMART_AGENT_ID. Ver README.</p>
      )}

      {(isLive || transcript.length > 0) && <Transcript lines={transcript} live={isLive} />}
      {activity.length > 0 && <ToolActivity items={activity} />}
    </section>
  );
}

function getStatusLabel(phase, isSpeaking, isListening) {
  if (phase === "connecting") return "Conectando";
  if (phase === "active" && isSpeaking) return `${AGENT_DISPLAY_NAME} está hablando`;
  if (phase === "active" && isListening) return `${AGENT_DISPLAY_NAME} está escuchando`;
  if (phase === "active") return "Llamada activa";
  if (phase === "ending") return "Finalizando";
  if (phase === "ended") return "Llamada finalizada";
  if (phase === "error") return "Sin conexión";
  return "Disponible";
}

function getHeadline(phase) {
  if (phase === "connecting") return "Conectando con NovaMart…";
  if (phase === "active" || phase === "ending") return "Llamada en curso";
  if (phase === "ended") return "Llamada finalizada";
  if (phase === "error") return "No pudimos conectar";
  return `Hable con ${AGENT_DISPLAY_NAME}`;
}

function getSubline(phase, ended, error) {
  if (phase === "connecting") return "Permita el uso del micrófono si el navegador lo pide.";
  if (phase === "active" || phase === "ending") return "Hable con normalidad. Puede terminar la llamada cuando quiera.";
  if (phase === "ended") {
    const who = ENDED_BY[ended?.reason] ?? "";
    return `${who} Duración: ${formatDuration(ended?.durationSec ?? 0)}.`.trim();
  }
  if (phase === "error") return error || ended?.message || "La conexión se interrumpió.";
  return "Asistente virtual de atención al cliente, en español. Disponible las 24 horas.";
}
