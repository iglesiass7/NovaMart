// Configuración pública del agente de voz.
//
// "Mateo Iglesias, NovaMart Atención" vive en el workspace del evento (Partner Hackathon LatAm).
// Tiene platform_settings.auth.enable_auth = false, así que el navegador puede iniciar la sesión
// solo con el agent ID, igual que el ecommerce de referencia. El agent ID no es un secreto.
// Si una persona autorizada activa la autenticación, hay que reemplazar este patrón por un
// conversation token (WebRTC) generado en un backend (ver README, "Configuración pendiente").
const DEFAULT_AGENT_ID = "agent_1901m8vnnsncfqabwc2e2a3z43kd";

export const NOVAMART_AGENT_ID = (import.meta.env.VITE_NOVAMART_AGENT_ID ?? DEFAULT_AGENT_ID).trim();

// Mismo transporte y región que usa el ecommerce de referencia.
export const CONNECTION_TYPE = "webrtc";
export const SERVER_LOCATION = "global";

// Estado inicial de las variables dinámicas que usan las herramientas del agente.
// Los "placeholders" del agente solo se aplican al probar desde el panel de ElevenLabs:
// en una llamada real el cliente debe enviarlos, o la sesión falla con
// "Missing required dynamic variables in tools: {'verified_account'}".
// Son los mismos valores que los placeholders del agente y no contienen datos personales:
// la verificación de identidad los reemplaza durante la llamada.
export const INITIAL_DYNAMIC_VARIABLES = {
  auth_ok: false,
  verify_attempts: 0,
  customer_name: "cliente",
  verified_account: "sin_verificar",
  order_status: "sin_consultar",
};

// Nombre con el que se presenta el agente en su primer mensaje:
// "NovaMart, le habla Sofía. ¿En qué puedo ayudarle?"
export const AGENT_DISPLAY_NAME = "Sofía";
