import { useState } from "react";
import { AGENT_DISPLAY_NAME } from "../../config/agent";
import { useNovaMartCall } from "../../controllers/call/useNovaMartCall";

// Caja para escribir. En modo texto es la única forma de hablar con el agente;
// durante una llamada de voz sirve para escribir cuando hay ruido (sendUserMessage).
export default function MessageComposer({ textMode }) {
  const { notifyTyping, sendText } = useNovaMartCall();
  const [draft, setDraft] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (sendText(draft)) setDraft("");
  };

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <label className="composer-label" htmlFor="composer-input">
        {textMode ? `Mensaje para ${AGENT_DISPLAY_NAME}` : "¿Hay ruido? También puede escribir"}
      </label>
      <div className="composer-row">
        <input
          id="composer-input"
          className="composer-input"
          type="text"
          autoComplete="off"
          value={draft}
          placeholder="Escriba su mensaje…"
          onChange={(event) => { setDraft(event.target.value); notifyTyping(); }}
          autoFocus={textMode}
        />
        <button className="composer-send" type="submit" disabled={!draft.trim()}>Enviar</button>
      </div>
    </form>
  );
}
