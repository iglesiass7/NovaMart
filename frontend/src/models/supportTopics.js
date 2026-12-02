// Casos de uso reales del agente NovaMart.
// Fuente: procedimientos del agente (Pedidos; Productos, cambios y devoluciones; Cambio de dirección;
// Hablar con una persona) y su base de conocimiento (catálogo, política de cambios y devoluciones,
// preguntas frecuentes). No agregar temas que el agente no atiende.
//
// `prompt` es el texto que se envía al agente con sendUserMessage durante la llamada.
// Ningún prompt incluye datos personales: el agente los pide por voz cuando los necesita.
export const SUPPORT_TOPICS = [
  {
    id: "order-status",
    title: "Estado de un pedido",
    hint: "Tenga a mano el número de pedido, de cinco dígitos.",
    prompt: "Quiero saber el estado de mi pedido.",
  },
  {
    id: "address-change",
    title: "Cambiar la dirección de entrega",
    hint: "Solo pedidos que todavía no se despacharon. Antes se verifica su identidad.",
    prompt: "Quiero cambiar la dirección de entrega de un pedido.",
  },
  {
    id: "returns",
    title: "Cambios y devoluciones",
    hint: "30 días desde la entrega y con comprobante. Los electrónicos abiertos no se aceptan.",
    prompt: "¿Cuál es la política de cambios y devoluciones?",
  },
  {
    id: "products",
    title: "Productos y recomendaciones",
    hint: "Electrónica y hogar, solo del catálogo de NovaMart.",
    prompt: "Quiero una recomendación de producto.",
  },
  {
    id: "faq",
    title: "Envíos, garantía y pagos",
    hint: "Plazos por región, garantía, formas de pago y horarios de atención.",
    prompt: "¿Qué formas de pago aceptan?",
  },
  {
    id: "human",
    title: "Hablar con una persona",
    hint: "Le indicamos la línea de atención humana y su horario.",
    prompt: "Quiero hablar con una persona.",
  },
];

// Límites del agente, tal como figuran en su system prompt (sección "Límites").
export const AGENT_LIMITS = [
  "No cancela pedidos, no aplica cupones ni descuentos, no abre devoluciones ni atiende reclamos de garantía: para eso le indica la línea de atención humana.",
  "Nunca le va a pedir contraseñas, datos de tarjeta, CVV ni documentos de identidad.",
  "Por seguridad, no lee en voz alta su número de cuenta ni la dirección guardada de un pedido.",
];

// Línea humana y horarios: base de conocimiento "NovaMart — Preguntas frecuentes".
export const HUMAN_SUPPORT = {
  phone: "0800 555 6682",
  hours: "Lunes a viernes de 9 a 18 h y sábados de 9 a 13 h",
};
