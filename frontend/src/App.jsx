import { ConversationProvider } from "@elevenlabs/react";
import { SERVER_LOCATION } from "./config/agent";
import { PendingPromptSender } from "./controllers/call/useNovaMartCall";
import { CallSessionProvider, useCallSession } from "./controllers/context/CallSessionContext";
import HomePage from "./views/home/HomePage";

// NovaMart no registra client tools: el agente "Mateo Iglesias, NovaMart Atención" no tiene
// client tools ni servidores MCP configurados (sus herramientas son webhooks dentro de sus
// procedimientos). Registrar nombres que el agente no conoce no tendría efecto y sería inventarlos.
function ConversationBridge({ children }) {
  const { handleConnect, handleDisconnect, handleError, handleMessage, handleToolResponse } = useCallSession();

  return (
    // El Provider habilita los hooks oficiales del SDK en todos sus componentes hijos.
    <ConversationProvider
      serverLocation={SERVER_LOCATION}
      onConnect={handleConnect}
      onDisconnect={handleDisconnect}
      onMessage={handleMessage}
      onAgentToolResponse={handleToolResponse}
      // Algunos errores ocurren durante la sesión, no necesariamente dentro del click del botón.
      onError={(error) => {
        console.error("Error de conversación:", error);
        handleError(); // El contexto elige el mensaje según si la llamada llegó a conectarse.
      }}
    >
      {children}
    </ConversationProvider>
  );
}

export default function App() {
  return (
    <CallSessionProvider>
      <ConversationBridge>
        <PendingPromptSender />
        <HomePage />
      </ConversationBridge>
    </CallSessionProvider>
  );
}
