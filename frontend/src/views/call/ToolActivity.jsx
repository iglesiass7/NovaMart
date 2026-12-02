// Actividad de herramientas reportada por el evento agent_tool_response.
// Muestra QUÉ sistema se consultó, nunca el resultado: el resultado lo dice la asistente por voz.
export default function ToolActivity({ items }) {
  return (
    <div className="tool-activity">
      <h3>Consultas al sistema</h3>
      <ul>
        {items.map((item) => (
          <li key={item.id} className={item.isError ? "tool-activity--error" : ""}>
            {item.label}
            {item.isError && " · no respondió"}
          </li>
        ))}
      </ul>
    </div>
  );
}
