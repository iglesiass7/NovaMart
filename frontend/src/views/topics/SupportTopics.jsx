import { useNovaMartCall } from "../../controllers/call/useNovaMartCall";
import { SUPPORT_TOPICS } from "../../models/supportTopics";
import "./topics.css";

// Accesos rápidos a los casos de uso reales del agente.
// Durante la sesión envían el tema como mensaje; sin sesión, la inician con ese tema
// en el último modo usado (voz o texto).
export default function SupportTopics() {
  const { askTopic, isConfigured, isTextMode, phase } = useNovaMartCall();
  const isBusy = phase === "ending";

  return (
    <section className="topics" aria-labelledby="topics-title">
      <h2 id="topics-title">¿En qué podemos ayudarle?</h2>
      <p className="topics-intro">Elija un tema para empezar o escríbalo o dígalo con sus palabras.</p>
      <ul className="topics-grid">
        {SUPPORT_TOPICS.map((topic) => (
          <li key={topic.id}>
            <button className="topic" type="button" onClick={() => askTopic(topic.prompt, { textOnly: isTextMode })} disabled={isBusy || !isConfigured}>
              <span className="topic-title">{topic.title}</span>
              <span className="topic-hint">{topic.hint}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
