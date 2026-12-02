import "./BrandLogos.css";

// NovaMart es la tienda ficticia del brief de la hackatón. Las fuentes del evento no incluyen
// un logo oficial, así que este es un wordmark tipográfico propio y reemplazable:
// para usar un logo oficial, cambiá este componente por una <img> en public/brand/.
function NovaMartLogo() {
  return (
    <span className="novamart-logo" aria-label="NovaMart">
      <img className="novamart-logo-mark" src="/brand/novamart-mark.svg" alt="" width="44" height="44" />
      <span className="novamart-logo-word" aria-hidden="true">Nova<strong>Mart</strong></span>
    </span>
  );
}

// Logo principal arriba y Data Riders debajo, como pide el caso de uso.
export default function BrandLogos() {
  return (
    <div className="brand-logos">
      <NovaMartLogo />
      <span className="brand-logos-partner">
        <span className="brand-logos-caption">Desarrollado por</span>
        <img className="data-riders-logo" src="/brand/data-riders-logo.png" alt="Data Riders" width="160" height="19" />
      </span>
    </div>
  );
}
