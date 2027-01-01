// Chat Widget - Etnocolombia IA
// Conecta a tu FreeLLMAPI en http://localhost:8000/v1/chat/completions
// Para producción, cambia la URL por tu servidor desplegado (Render, Railway, etc.)

const CHAT_API_URL = 'http://localhost:8000/v1/chat/completions';

function abrirChat() {
  const widget = document.getElementById('chat-widget');
  const fab = document.getElementById('chat-fab');
  const input = document.getElementById('chat-input');
  if (!widget) return;

  widget.classList.add('chat-abierto');
  widget.setAttribute('aria-hidden', 'false');
  if (fab) fab.classList.add('chat-fab-oculto');
  if (input) setTimeout(() => input.focus(), 50);
}

function minimizarChat() {
  const widget = document.getElementById('chat-widget');
  const fab = document.getElementById('chat-fab');
  if (!widget) return;

  widget.classList.remove('chat-abierto');
  widget.setAttribute('aria-hidden', 'true');
  if (fab) fab.classList.remove('chat-fab-oculto');
}

function toggleChat() {
  const widget = document.getElementById('chat-widget');
  if (!widget) return;

  if (widget.classList.contains('chat-abierto')) {
    minimizarChat();
  } else {
    abrirChat();
  }
}

async function enviarMensaje() {
  const input = document.getElementById('chat-input');
  const mensajes = document.getElementById('chat-mensajes');
  if (!input || !mensajes) return;

  const texto = input.value.trim();
  if (!texto) return;

  agregarMensaje(texto, 'usuario');
  input.value = '';

  const estado = document.createElement('div');
  estado.className = 'estado-typing';
  estado.id = 'estado-typing';
  estado.textContent = 'Escribiendo...';
  mensajes.appendChild(estado);
  mensajes.scrollTop = mensajes.scrollHeight;

  try {
    const respuesta = await fetch(CHAT_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'ollama',
        messages: [
          {
            role: 'system',
            content: 'Eres un asistente experto en Etnocolombia: pueblos étnicos de Colombia, poblamiento temprano, Hombre de Tequendama, pictogramas de Chiribiquete, lenguas indígenas, saberes tradicionales, arqueología y cultura. Responde en español de forma clara, respetuosa y concisa. Si no sabes algo con certeza, di que no lo sabes. No inventes datos arqueológicos ni históricos.'
          },
          { role: 'user', content: texto }
        ],
        temperature: 0.7
      }),
    });

    if (!respuesta.ok) throw new Error('Error del servidor: ' + respuesta.status);

    const data = await respuesta.json();
    const textoRespuesta = data.choices?.[0]?.message?.content || 'Lo siento, no pude generar una respuesta.';

    document.getElementById('estado-typing')?.remove();
    agregarMensaje(textoRespuesta, 'asistente');
  } catch (e) {
    document.getElementById('estado-typing')?.remove();
    agregarMensaje('No pude conectar con el servidor de IA en este momento. Asegúrate de que FreeLLMAPI esté corriendo en http://localhost:8000 o configura la URL correcta en assets/js/chat.js.', 'asistente');
  }
}

function agregarMensaje(texto, tipo) {
  const contenedor = document.getElementById('chat-mensajes');
  if (!contenedor) return;

  const div = document.createElement('div');
  div.className = tipo === 'usuario' ? 'mensaje-usuario' : 'mensaje-asistente';
  div.textContent = texto;
  contenedor.appendChild(div);
  contenedor.scrollTop = contenedor.scrollHeight;
}

function limpiarChat() {
  const contenedor = document.getElementById('chat-mensajes');
  if (!contenedor) return;
  contenedor.innerHTML = `
    <div class="mensaje-asistente">
      ¡Hola! Soy tu asistente de <strong>Etnocolombia</strong>. Pregúntame sobre pueblos étnicos, poblamiento temprano, Hombre de Tequendama, pictogramas de Chiribiquete, lenguas indígenas, saberes tradicionales, arqueología y cultura.
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('chat-input');
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        enviarMensaje();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      minimizarChat();
    }
  });
});
