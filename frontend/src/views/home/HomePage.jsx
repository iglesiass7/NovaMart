import BrandLogos from "../../components/BrandLogos/BrandLogos";
import { AGENT_LIMITS, HUMAN_SUPPORT } from "../../models/supportTopics";
import CallCard from "../call/CallCard";
import SupportTopics from "../topics/SupportTopics";
import "./home.css";

export default function HomePage() {
  return (
    <div className="page">
      <header className="masthead">
        <div className="masthead-inner">
          <BrandLogos />
          <p className="masthead-tag">Electrónica y artículos para el hogar</p>
        </div>
      </header>

      <main className="layout">
        <section className="intro">
          <p className="eyebrow">Atención al cliente por voz</p>
          <h1>Resuelva su consulta <em>hablando</em>.</h1>
          <p className="intro-text">
            Consulte el estado de un pedido, la política de cambios y devoluciones o nuestros productos,
            y cambie la dirección de entrega de un pedido que todavía no salió.
          </p>
          <CallCard />
        </section>

        <aside className="side">
          <SupportTopics />

          <section className="notice" aria-labelledby="notice-title">
            <h2 id="notice-title">Antes de llamar</h2>
            <ul>
              {AGENT_LIMITS.map((limit) => <li key={limit}>{limit}</li>)}
            </ul>
          </section>
        </aside>
      </main>

      <footer className="site-footer">
        <p>
          <strong>Línea de atención humana:</strong> {HUMAN_SUPPORT.phone} · {HUMAN_SUPPORT.hours}.
        </p>
        <p className="site-footer-note">NovaMart es una tienda ficticia del escenario de entrenamiento de la hackatón de ElevenLabs.</p>
      </footer>
    </div>
  );
}
