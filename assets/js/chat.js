// Chat Widget - Etnocolombia IA
// Conecta a tu FreeLLMAPI en http://localhost:8000/v1/chat/completions
// Para producción, cambia la URL por tu servidor desplegado (Render, Railway, etc.)

const CHAT_API_URL = 'http://localhost:8000/v1/chat/completions';

let chatAbierto = false;

function toggleChat() {
  const body = document.getElementById('chat-body');
  const fab = document.getElementById('chat-fab');
  const icon = document.getElementById('chat-icon');

  if (!body) return;

  if (body.style.display === 'none') {
    body.style.display = 'flex';
    if (fab) fab.style.display = 'none';
    if (icon) icon.style.transform = 'rotate(90deg)';
    document.getElementById('chat-input').focus();
    chatAbierto = true;
  } else {
    body.style.display = 'none';
    if (fab) fab.style.display = 'flex';
    if (icon) icon.style.transform = 'rotate(0deg)';
    chatAbierto = false;
  }
}

async function enviarMensaje() {
  const input = document.getElementById('chat-input');
  const texto = input.value.trim();
  if (!texto) return;

  agregarMensaje(texto, 'usuario');
  input.value = '';

  const estado = document.createElement('div');
  estado.className = 'estado-typing';
  estado.id = 'estado-typing';
  estado.textContent = 'Escribiendo...';
  document.getElementById('chat-mensajes').appendChild(estado);
  document.getElementById('chat-mensajes').scrollTop = document.getElementById('chat-mensajes').scrollHeight;

  try {
    const respuesta = await fetch(CHAT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'ollama',
        messages: [
          { role: 'system', content: 'Eres un asistente experto en Etnocolombia: pueblos étnicos de Colombia, poblamiento temprano, Hombre de Tequendama, pictogramas de Chiribiquete, lenguas indígenas, saberes tradicionales, arqueología y cultura. Responde en español de forma clara, respetuosa y concisa. Si no sabes algo con certeza, di que no lo sabes. No inventes datos arqueológicos ni históricos.' },
          { role: 'user', content: texto }
        ],
        temperature: 0.7
      }),
    });

    if (!respuesta.ok) throw new Error('Error del servidor: ' + respuesta.status);

    const data = await respuesta.json();
    const textoRespuesta = data.choices[0].message.content || 'Lo siento, no pude generar una respuesta.';

    document.getElementById('estado-typing').remove();
    agregarMensaje(textoRespuesta, 'asistente');
  } catch (e) {
    document.getElementById('estado-typing').remove();
    agregarMensaje('No pude conectar con el servidor. Asegúrate de que FreeLLMAPI esté corriendo en http://localhost:8000 o configura la URL correcta en chat.js.', 'asistente');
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
    <div style="background:#f1f5f9;padding:10px 14px;border-radius:12px;border-top-right-radius:2px;color:#475569;font-size:0.9rem;max-width:85%;align-self:flex-start;">
      ¡Hola! Soy tu asistente de <strong>Etnocolombia</strong>. Pregúntame sobre pueblos étnicos, poblamiento temprano, Hombre de Tequendama, pictogramas de Chiribiquete, lenguas indígenas, saberes tradicionales, arqueología y cultura.
    </div>
  `;
}

// Inicializar eventos cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  const btnEnviar = document.getElementById('btn-enviar');
  const input = document.getElementById('chat-input');
  const btnAbrir = document.getElementById('chat-fab');

  if (btnEnviar) btnEnviar.addEventListener('click', enviarMensaje);
  if (input) input.addEventListener('keypress', (e) => { if (e.key === 'Enter') enviarMensaje(); });
  if (btnAbrir) btnAbrir.addEventListener('click', toggleChat);
});