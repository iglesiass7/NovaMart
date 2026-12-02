import { createContext, useCallback, useContext, useMemo, useReducer, useRef } from "react";
import { describeToolResponse } from "../../models/toolActivity";

// Estado de la llamada que el SDK no guarda: transcripción, actividad de herramientas,
// cómo terminó la última llamada y un tema rápido pendiente de enviar.
// Este provider va POR FUERA de ConversationProvider porque le entrega los callbacks.
const CallSessionContext = createContext(null);

const initialState = {
  transcript: [],
  activity: [],
  startedAt: null,
  ended: null, // { reason: "user" | "agent" | "error", durationSec, message }
  error: "",
  pendingPrompt: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "CALL_REQUESTED":
      return { ...initialState, pendingPrompt: action.prompt ?? null };
    case "CONNECTED":
      return { ...state, startedAt: action.at, ended: null, error: "" };
    case "DISCONNECTED":
      return {
        ...state,
        pendingPrompt: null,
        ended: {
          reason: action.details?.reason ?? "user",
          durationSec: state.startedAt ? (action.at - state.startedAt) / 1000 : 0,
          message: action.details?.reason === "error" ? action.details.message : "",
        },
      };
    case "MESSAGE":
      if (!action.text?.trim()) return state;
      return { ...state, transcript: [...state.transcript, { id: action.id, role: action.role, text: action.text }] };
    case "TOOL_ACTIVITY":
      return { ...state, activity: [...state.activity, action.item] };
    case "ERROR": {
      // Sin mensaje explícito, distinguimos si la llamada llegó a conectarse o no.
      const fallback = state.startedAt
        ? "Se interrumpió la conexión con la asistente. Puede volver a llamar."
        : "No pudimos iniciar la llamada. Revise su conexión a internet e intente nuevamente.";
      return { ...state, error: action.message || fallback, pendingPrompt: null };
    }
    case "PROMPT_SENT":
      return { ...state, pendingPrompt: null };
    case "PROMPT_QUEUED":
      return { ...state, pendingPrompt: action.prompt };
    default:
      return state;
  }
}

export function CallSessionProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const sequence = useRef(0);
  const nextId = () => `${Date.now()}-${++sequence.current}`;

  // --- Callbacks que se pasan al ConversationProvider del SDK ---
  const handleConnect = useCallback(() => dispatch({ type: "CONNECTED", at: Date.now() }), []);

  const handleDisconnect = useCallback((details) => dispatch({ type: "DISCONNECTED", details, at: Date.now() }), []);

  // onMessage entrega las frases finales del agente ("agent") y de la persona ("user").
  // Requiere los client events agent_response y user_transcript, que el agente tiene activos.
  const handleMessage = useCallback((payload) => {
    const role = payload.role ?? (payload.source === "ai" ? "agent" : "user");
    dispatch({ type: "MESSAGE", id: nextId(), role, text: payload.message });
  }, []);

  // onAgentToolResponse requiere el client event agent_tool_response (activo en el agente).
  const handleToolResponse = useCallback((event) => {
    const description = describeToolResponse(event);
    if (description) dispatch({ type: "TOOL_ACTIVITY", item: { id: nextId(), ...description } });
  }, []);

  const handleError = useCallback((message) => {
    dispatch({ type: "ERROR", message });
  }, []);

  // --- Acciones de la interfaz ---
  const requestCall = useCallback((prompt) => dispatch({ type: "CALL_REQUESTED", prompt }), []);
  const queuePrompt = useCallback((prompt) => dispatch({ type: "PROMPT_QUEUED", prompt }), []);
  const markPromptSent = useCallback(() => dispatch({ type: "PROMPT_SENT" }), []);

  const value = useMemo(() => ({
    ...state,
    handleConnect,
    handleDisconnect,
    handleError,
    handleMessage,
    handleToolResponse,
    markPromptSent,
    queuePrompt,
    requestCall,
  }), [handleConnect, handleDisconnect, handleError, handleMessage, handleToolResponse, markPromptSent, queuePrompt, requestCall, state]);

  return <CallSessionContext.Provider value={value}>{children}</CallSessionContext.Provider>;
}

export function useCallSession() {
  const context = useContext(CallSessionContext);
  if (!context) throw new Error("useCallSession debe usarse dentro de CallSessionProvider.");
  return context;
}
