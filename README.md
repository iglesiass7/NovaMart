# NovaMart — Atención por voz

Frontend en React/Vite que inicia una llamada de voz con el agente de ElevenLabs **"Mateo Iglesias, NovaMart Atención"** (`agent_1901m8vnnsncfqabwc2e2a3z43kd`, workspace *Partner Hackathon LatAm*).

Está construido sobre el patrón del ecommerce de referencia **DR Sport** (`ecommmerce-elevenlabs`): mismas dependencias (`@elevenlabs/react` 1.18, React 19, Vite 8, pnpm 12), misma estructura MVC (`models/`, `views/`, `controllers/`, `components/`) y la misma forma de iniciar y terminar la llamada.

> NovaMart es una tienda ficticia del escenario de entrenamiento de la hackatón. Su backend son los endpoints simulados del evento.

## Cómo levantarlo

Requisitos: Node.js `^20.19` o `>=22.12` (trae Corepack).

```powershell
cd frontend
& "C:\Program Files\nodejs\corepack.cmd" pnpm install
& "C:\Program Files\nodejs\corepack.cmd" pnpm dev
```

En Linux o macOS: `corepack pnpm install` y `corepack pnpm dev`.

Abrí la URL que muestre Vite (normalmente `http://localhost:5173`), tocá **Llamar a Sofía** y aceptá el permiso de micrófono.

**Atajo en Windows:** doble clic en `iniciar-novamart.cmd`. Busca Node.js (en el PATH o en `C:\Program Files\nodejs`) y, si no lo encuentra, usa Bun (`%USERPROFILE%\.bun\bin\bun.exe`). Instala las dependencias, levanta Vite y abre el navegador.

Build de producción: `pnpm build` (genera `frontend/dist/`). Docker: `docker build -t novamart-frontend ./frontend`.

No hace falta backend propio ni variables de entorno: el agent ID ya viene configurado. Para usar otro agente, copiá `frontend/.env.example` como `frontend/.env.local`.

## Cómo funciona la llamada

```
[Llamar a Sofía] ──► getUserMedia (permiso de micrófono)
                 ──► startSession({ agentId, connectionType: "webrtc", dynamicVariables })
                        └─► GET api.elevenlabs.io/v1/convai/conversation/token?agent_id=…
                 ──► onConnect ──► "Llamada en curso" (escuchando / hablando)
                 ──► onMessage ──► transcripción en vivo (números largos ocultos)
                 ──► onAgentToolResponse ──► "Consultas al sistema" (sin resultados)
[Terminar llamada] ─► endSession() ──► onDisconnect ──► "Llamada finalizada" + duración y quién cortó
```

| Estado | Qué ve la persona | Botón principal |
| --- | --- | --- |
| `idle` | Disponible | Llamar a Sofía |
| `connecting` | Conectando… | Cancelar |
| `active` | Sofía está hablando / escuchando · silenciar micrófono (en texto: "Chat activo" y caja para escribir) | Terminar llamada / Terminar chat |
| `ending` | Finalizando | (deshabilitado) |
| `ended` | Llamada finalizada · quién cortó · duración | Volver a llamar |
| `error` | No pudimos conectar + motivo | Intentar de nuevo |

**Variables dinámicas iniciales (obligatorias).** Las herramientas del agente usan `auth_ok`, `verify_attempts`, `customer_name`, `verified_account` y `order_status`. Los *placeholders* configurados en el agente solo se aplican al probar desde el panel de ElevenLabs. En una llamada desde el navegador hay que enviarlos en `startSession`; si no, la sesión se corta al instante con `Missing required dynamic variables in tools: {'verified_account'}`. Los valores están en `src/config/agent.js` (`INITIAL_DYNAMIC_VARIABLES`), son los mismos placeholders del agente y no contienen datos personales.

**Modo texto (sin micrófono).** "Escribir en lugar de hablar" abre la misma conversación con `startSession({ agentId, textOnly: true, dynamicVariables })`: no pide micrófono ni reproduce audio y el SDK usa WebSocket en vez de WebRTC. El agente permite el override `conversation.text_only`, así que no hace falta tocar su configuración. Lo que se escribe se envía con `sendUserMessage` y se muestra al instante en la transcripción; mientras se escribe se avisa con `sendUserActivity` para que el agente no tome el turno. Durante una llamada de voz también aparece la caja de texto, útil si hay ruido. Los temas rápidos usan el último modo elegido.

**Accesos rápidos:** cada tema corresponde a un procedimiento real del agente. Con la llamada activa se envía como texto con `sendUserMessage`. Sin llamada, la inicia y el tema se manda recién después del saludo (el primer mensaje del agente no admite interrupciones).

## Los dos agentes: qué soporta cada uno

| | Asistente de ventas (DR Sport, Data Riders) | Mateo Iglesias, NovaMart Atención |
| --- | --- | --- |
| Fuente revisada | JSON exportado (sin acceso directo al workspace de Data Riders) | Agente en vivo en Partner Hackathon LatAm |
| Autenticación | `enable_auth: false` | `enable_auth: false` |
| Servidor MCP | Sí (`6UD8t7FJwiPQbO4Akoui`): `buscar_productos`, `obtener_detalle_producto`, `consultar_stock`, `agregar_al_carrito`, `eliminar_del_carrito`, `actualizar_variante_carrito`, `obtener_carrito`, `preparar_checkout` | **No tiene** |
| Client tools (en el navegador) | `mostrar_productos`, `mostrar_detalle_producto`, `seleccionar_color_producto`, `mostrar_carrito`, `mostrar_checkout` | **No tiene** |
| Herramientas de negocio | Las del MCP, con `session_id={{system__conversation_id}}` | Webhooks dentro de procedimientos: `mi_lookup_order`, `mi_verify_identity`, `mi_update_shipping_address` |
| Client events | incluye `agent_response`, `user_transcript`, `agent_tool_response` | ídem |
| Qué puede mostrar el front | Catálogo, detalle, carrito y checkout reales (vía su API) | Estado de la llamada, transcripción y qué sistema se consultó |

Los nombres de las herramientas MCP y de las client tools del Asistente de ventas salen del código del ecommerce (`backend/mcp_server.py` y `AssistantClientTools.jsx`). El JSON solo trae IDs (`tool_5601…`, etc.), así que la correspondencia ID ↔ nombre no se pudo verificar en el workspace de Data Riders.

**Decisión:** este frontend **no registra client tools ni usa MCP**. El agente NovaMart no tiene ninguno configurado, y registrar nombres que el agente no conoce sería inventarlos: nunca se ejecutarían. Las operaciones de servidor (consultar pedido, verificar identidad, cambiar dirección) ya las hace el agente con sus webhooks, del lado de ElevenLabs.

**Privacidad:**
- `agent_tool_response` solo trae el nombre de la herramienta y si hubo error técnico, no el resultado. El front muestra "Datos de verificación enviados al sistema", nunca "verificado": `mi_verify_identity` responde HTTP 200 aunque los datos no coincidan.
- En la transcripción, las secuencias de 5 dígitos o más que dicta la persona se ocultan (`••••••••`).
- La pantalla no muestra datos de prueba ni la dirección guardada.

## Configuración pendiente o recomendada

Para que la llamada funcione **no falta nada en ElevenLabs**: la autenticación está desactivada y los client events necesarios están activos. Lo siguiente es opcional y debe hacerlo una persona con permisos sobre el agente:

1. **Antes de producción, restringir el acceso.** Hoy cualquiera que tenga el agent ID puede iniciar una sesión. Opción simple: en *Security*, cargar el dominio donde se publique el frontend en la allowlist (`platform_settings.auth.allowlist`). Si además se activa **Enable authentication** (`enable_auth: true`), este front deja de conectar: hay que agregar un endpoint de backend que, con `ELEVENLABS_API_KEY` guardada como variable de entorno del servidor (nunca en el navegador), pida un **conversation token** para el agente. El front lo usa con `startSession({ conversationToken, connectionType: "webrtc" })`. Con WebSocket sería una signed URL: `startSession({ signedUrl })`. Ambas formas figuran en los tipos del SDK `@elevenlabs/client` 1.28 que instala este repo. Antes de implementarlo, confirmá el endpoint exacto en la referencia de la API. No se implementó porque hoy no es necesario.
2. **Voz definitiva.** El agente usa la voz provisional "Luisa"; el brief pide Voice Design. Es un cambio en el agente: el front no cambia.
3. **Logo oficial de NovaMart.** Las fuentes del evento no incluyen uno. Hay un wordmark tipográfico en `src/components/BrandLogos/` y `public/brand/novamart-mark.svg`, fácil de reemplazar.
4. **Paneles visuales (opcional).** Si se quisiera mostrar, por ejemplo, el estado del pedido en pantalla, el agente necesitaría client tools nuevas. Eso es un cambio de configuración del agente, fuera del alcance de este frontend.

## Verificaciones hechas

- `pnpm install --frozen-lockfile` y `pnpm build`: compila. El aviso de chunk mayor a 500 kB viene del SDK de ElevenLabs.
- Navegador headless (Chrome, micrófono simulado), escritorio 1366 px y móvil 390 px: la pantalla renderiza. Tanto el botón principal como un acceso rápido piden el micrófono y llaman a `GET https://api.elevenlabs.io/v1/convai/conversation/token?agent_id=agent_1901m8vnnsncfqabwc2e2a3z43kd`.
- **Llamada real probada (02/12/2026, PC Windows, Chrome, Bun + Vite).** El primer intento falló por las variables dinámicas faltantes; se corrigió enviándolas en `startSession`. Después, la conversación `conv_4201m8vyjtpqeejr5y5t13ke5exp` (46 s, autorización pública): Sofía consultó `mi_lookup_order` con el pedido 12345, respondió con los datos reales (enviado, Audífonos Nova X1, entrega prevista el 5 de noviembre), reconoció la demora y derivó a la línea humana. La pantalla terminó en "Llamada finalizada · Duración: 0:46".

## Estructura

```text
frontend/
  public/brand/                     novamart-mark.svg, data-riders-logo.png
  src/config/agent.js               agent ID, transporte (webrtc) y región
  src/models/                       casos de uso, límites y etiquetas de herramientas
  src/controllers/context/          CallSessionContext: transcripción, actividad, fin de llamada
  src/controllers/call/             useNovaMartCall (iniciar, terminar, temas) y PendingPromptSender
  src/views/                        home, call (tarjeta, transcripción, actividad), topics
  src/components/BrandLogos/        NovaMart arriba y Data Riders debajo
  src/utils/privacy.js              enmascarado de números y formato de duración
```

**Qué no se copió del ecommerce y por qué:** el backend FastAPI/MCP, el catálogo, el carrito, el checkout y las imágenes y videos de DR Sport (unos 130 MB) son específicos de esa tienda. El agente NovaMart no los usa.
