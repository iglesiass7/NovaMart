import { useCallback, useEffect } from "react";
import { useConversationControls, useConversationMode, useConversationStatus } from "@elevenlabs/react";
import { CONNECTION_TYPE, INITIAL_DYNAMIC_VARIABLES, NOVAMART_AGENT_ID } from "../../config/agent";
import { useCallSession } from "../context/CallSessionContext";

// Controlador de la llamada. Sigue el patrón del ecommerce (AgentButton.jsx):
// 1) pedir permiso de micrófono, 2) startSession({ agentId, connectionType: "webrtc" }),
// 3) endSession() para cortar. Debe usarse dentro de ConversationProvider.
export function useNovaMartCall() {
  const { startSession, endSession, sendUserMessage } = useConversationControls();
  const { status } = useConversationStatus();
  const { isSpeaking, isListening } = useConversationMode();
  const session = useCallSession();
  const { error, ended, handleError, queuePrompt, requestCall } = session;

  const isConfigured = Boolean(NOVAMART_AGENT_ID);
  const phase = getPhase(status, ended, error);

  const startCall = useCallback(async (prompt) => {
    if (!isConfigured) {
      handleError("Falta el agent ID de NovaMart (VITE_NOVAMART_AGENT_ID).");
      return;
    }
    requestCall(prompt);
    try {
      await requestMicrophonePermission();
      await startSession({
        agentId: NOVAMART_AGENT_ID,
        connectionType: CONNECTION_TYPE,
        dynamicVariables: INITIAL_DYNAMIC_VARIABLES,
      });
    } catch (startError) {
      console.error("Error al iniciar la llamada:", startError);
      handleError(getReadableError(startError));
    }
  }, [handleError, isConfigured, requestCall, startSession]);

  const endCall = useCallback(async () => {
    try {
      await endSession();
    } catch (endError) {
      console.error("Error al terminar la llamada:", endError);
    }
  }, [endSession]);

  // Tema rápido: con la llamada activa se envía como mensaje de texto;
  // sin llamada, inicia la llamada y lo deja pendiente hasta que Sofía salude.
  const askTopic = useCallback((prompt) => {
    if (status === "connected") {
      sendUserMessage(prompt);
      return;
    }
    if (status === "connecting") {
      queuePrompt(prompt);
      return;
    }
    startCall(prompt);
  }, [queuePrompt, sendUserMessage, startCall, status]);

  return { askTopic, endCall, isConfigured, isListening, isSpeaking, phase, startCall, status };
}

// Envía el tema rápido pendiente. Va en un componente propio, montado UNA sola vez,
// para que el mensaje no se mande dos veces si varios componentes usan useNovaMartCall.
// El primer mensaje del agente no admite interrupciones (disable_first_message_interruptions),
// por eso el tema se envía recién después de ese saludo.
export function PendingPromptSender() {
  const { sendUserMessage } = useConversationControls();
  const { status } = useConversationStatus();
  const { markPromptSent, pendingPrompt, transcript } = useCallSession();
  const agentHasGreeted = transcript.some((line) => line.role === "agent");

  useEffect(() => {
    if (status === "connected" && pendingPrompt && agentHasGreeted) {
      markPromptSent();
      sendUserMessage(pendingPrompt);
    }
  }, [agentHasGreeted, markPromptSent, pendingPrompt, sendUserMessage, status]);

  return null;
}

// idle → connecting → active → ending → ended (o error)
function getPhase(status, ended, error) {
  if (status === "connecting") return "connecting";
  if (status === "connected") return "active";
  if (status === "disconnecting") return "ending";
  if (error || ended?.reason === "error") return "error";
  if (ended) return "ended";
  return "idle";
}

async function requestMicrophonePermission() {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Su navegador no permite acceder al micrófono.");
  }
  const microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  microphoneStream.getTracks().forEach((track) => track.stop());
}

function getReadableError(error) {
  if (error?.name === "NotAllowedError") {
    return "Necesitamos permiso para usar el micrófono. Habilítelo en el navegador e intente nuevamente.";
  }
  if (error?.name === "NotFoundError") {
    return "No encontramos un micrófono disponible. Conecte uno e intente nuevamente.";
  }
  return ""; // Mensaje genérico: lo resuelve CallSessionContext.
}
