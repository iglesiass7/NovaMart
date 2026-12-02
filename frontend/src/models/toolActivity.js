// Herramientas webhook reales del agente NovaMart (están dentro de sus procedimientos).
// El evento `agent_tool_response` solo trae el nombre de la herramienta y si hubo un error técnico:
// NO trae el resultado. Por eso las etiquetas describen que se consultó el sistema, nunca el resultado.
// Ejemplo: mi_verify_identity responde HTTP 200 también cuando los datos no coinciden,
// así que mostrar "verificado" sería falso. El resultado lo informa Sofía por voz.
export const TOOL_LABELS = {
  mi_lookup_order: "Consulta de pedido enviada al sistema",
  mi_verify_identity: "Datos de verificación enviados al sistema",
  mi_update_shipping_address: "Cambio de dirección enviado al sistema",
};

export function describeToolResponse({ tool_name: toolName, is_error: isError }) {
  const label = TOOL_LABELS[toolName];
  if (!label) return null; // Herramientas de sistema (procedimientos, end_call, etc.): no se muestran.
  return { label, isError: Boolean(isError) };
}
