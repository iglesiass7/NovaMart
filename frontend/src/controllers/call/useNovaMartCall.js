import { useCallback, useEffect } from "react";
import { useConversationControls, useConversationMode, useConversationStatus } from "@elevenlabs/react";
import { CONNECTION_TYPE, INITIAL_DYNAMIC_VARIABLES, NOVAMART_AGENT_ID } from "../../config/agent";
import { useCallSession } from "../context/CallSessionContext";

// Controlador de la conversación. Sigue el patrón del ecommerce (AgentButton.jsx):
// 1) pedir permiso de micrófono, 2) startSession({ agentId, connectionType: "webrtc" }),
// 3) endSession() para cortar. Debe usarse dentro de ConversationProvider.
//
// Modo texto: startSession({ textOnly: true }). Sin micrófono ni audio; el SDK usa WebSocket.
// El agente lo permite (platform_settings.overrides.conversation_config_override.conversation.text_only = true).
export function useNovaMartCall() {
  const { startSession, endSession, sendUserActivity, sendUserMessage } = useConversationControls();
  const { status } = useConversationStatus();
  const { isSpeaking, isListening } = useConversationMode();
  const session = useCallSession();
  const { addLocalUserMessage, error, ended, handleError, mode, queuePrompt, requestCall } = session;

  const isConfigured = Boolean(NOVAMART_AGENT_ID);
  const phase = getPhase(status, ended, error);
  const isTextMode = mode === "text";

  // options.textOnly = true abre un chat solo de texto.
  const startCall = useCallback(async (prompt, { textOnly = false } = {}) => {
    if (!isConfigured) {
      handleError("Falta el agent ID de NovaMart (VITE_NOVAMART_AGENT_ID).");
      return;
    }
    requestCall(prompt, textOnly ? "text" : "voice");
    try {
      if (textOnly) {
        await startSession({
          agentId: NOVAMART_AGENT_ID,
          textOnly: true,
          dynamicVariables: INITIAL_DYNAMIC_VARIABLES,
        });
        return;
      }
      await requestMicrophonePermission();
      await startSession({
        agentId: NOVAMART_AGENT_ID,
        connectionType: CONNECTION_TYPE,
        dynamicVariables: INITIAL_DYNAMIC_VARIABLES,
      });
    } catch (startError) {
      console.error("Error al iniciar la conversación:", startError);
      handleError(getReadableError(startError));
    }
  }, [handleError, isConfigured, requestCall, startSession]);

  const endCall = useCallback(async () => {
    try {
      await endSession();
    } catch (endError) {
      console.error("Error al terminar la conversación:", endError);
    }
  }, [endSession]);

  // Envía un texto escrito por la persona (en chat o durante la llamada de voz).
  const sendText = useCallback((text) => {
    const clean = text.trim();
    if (!clean || status !== "connected") return false;
    addLocalUserMessage(clean);
    sendUserMessage(clean);
    return true;
  }, [addLocalUserMessage, sendUserMessage, status]);

  // Avisa al agente que la persona está escribiendo, para que no hable encima.
  const notifyTyping = useCallback(() => {
    if (status === "connected") sendUserActivity();
  }, [sendUserActivity, status]);

  // Tema rápido: con la conversación activa se envía como mensaje;
  // sin conversación, la inicia (en el modo elegido) y lo deja pendiente hasta que Sofía salude.
  const askTopic = useCallback((prompt, { textOnly = false } = {}) => {
    if (status === "connected") {
      sendText(prompt);
      return;
    }
    if (status === "connecting") {
      queuePrompt(prompt);
      return;
    }
    startCall(prompt, { textOnly });
  }, [queuePrompt, sendText, startCall, status]);

  return { askTopic, endCall, isConfigured, isListening, isSpeaking, isTextMode, notifyTyping, phase, sendText, startCall, status };
}

// Envía el tema rápido pendiente. Va en un componente propio, montado UNA sola vez,
// para que el mensaje no se mande dos veces si varios componentes usan useNovaMartCall.
// El primer mensaje del agente no admite interrupciones (disable_first_message_interruptions),
// por eso el tema se envía recién después de ese saludo.
export function PendingPromptSender() {
  const { sendUserMessage } = useConversationControls();
  const { status } = useConversationStatus();
  const { addLocalUserMessage, markPromptSent, pendingPrompt, transcript } = useCallSession();
  const agentHasGreeted = transcript.some((line) => line.role === "agent");

  useEffect(() => {
    if (status === "connected" && pendingPrompt && agentHasGreeted) {
      markPromptSent();
      addLocalUserMessage(pendingPrompt);
      sendUserMessage(pendingPrompt);
    }
  }, [addLocalUserMessage, agentHasGreeted, markPromptSent, pendingPrompt, sendUserMessage, status]);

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
    return "Necesitamos permiso para usar el micrófono. Habilítelo en el navegador o use \"Escribir en lugar de hablar\".";
  }
  if (error?.name === "NotFoundError") {
    return "No encontramos un micrófono disponible. Conecte uno o use \"Escribir en lugar de hablar\".";
  }
  return ""; // Mensaje genérico: lo resuelve CallSessionContext.
}
