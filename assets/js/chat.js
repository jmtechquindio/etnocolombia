// Chat Widget - Etnocolombia IA
// En desarrollo local intenta conectar a FreeLLMAPI en http://localhost:8000/v1/chat/completions.
// En GitHub Pages (HTTPS) consulta dinámicamente la base interna assets/data/etnocolombia-conocimiento.json.

const CHAT_API_URL = 'http://localhost:8000/v1/chat/completions';
let CONOCIMIENTO_CHAT = null;

async function obtenerBaseConocimientoChat() {
  if (CONOCIMIENTO_CHAT) return CONOCIMIENTO_CHAT;
  try {
    const resp = await fetch('assets/data/etnocolombia-conocimiento.json');
    if (resp.ok) CONOCIMIENTO_CHAT = await resp.json();
  } catch (e) {
    CONOCIMIENTO_CHAT = null;
  }
  return CONOCIMIENTO_CHAT;
}

function normalizarTexto(str) {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

async function responderDesdeBaseInterna(pregunta) {
  const q = normalizarTexto(pregunta);
  const data = await obtenerBaseConocimientoChat();

  if (q.match(/\b(hola|buenas|saludos|hey)\b/)) {
    return '¡Hola! Puedo darte datos verificados del DANE, MinCulturas, ICANH, Museo del Oro y UNESCO sobre pueblos indígenas, NARP, Rrom, lenguas nativas, poblamiento temprano y mitos por regiones y etnias. ¿Qué deseas consultar?';
  }

  if (data) {
    if (q.includes('censo') || q.includes('cuantos') || q.includes('poblacion') || q.includes('estadistica') || q.includes('dane') || q.includes('lengua')) {
      const e = data.estadisticas_oficiales;
      return `Según el ${e.censo}: hay ${e.pueblos_indigenas_cantidad} pueblos indígenas (${e.poblacion_indigena.toLocaleString('es-CO')} personas, ${e.porcentaje_indigena}), ${e.poblacion_narp_estimada.toLocaleString('es-CO')} personas NARP (${e.porcentaje_narp}) y ${e.poblacion_rrom.toLocaleString('es-CO')} personas del pueblo Rrom. Además, en Colombia se hablan ${e.lenguas_nativas_total} lenguas nativas (${e.lenguas_indigenas} indígenas, ${e.lenguas_criollas} criollas y ${e.lengua_romani} romaní).`;
    }

    if (q.includes('mito') || q.includes('leyenda')) {
      for (const reg of ['caribe', 'andina', 'pacifico', 'amazonia']) {
        if (q.includes(reg)) {
          const lista = (data.mitos_y_tradicion_oral || []).filter((m) => normalizarTexto(m.region) === reg);
          if (lista.length) {
            return `Mitos y relatos de la Región ${lista[0].region}: ${lista.map((m) => `${m.nombre} (${m.etnia})`).join(', ')}. Pregúntame por cualquiera de ellos para ver su historia.`;
          }
        }
      }
    }

    for (const m of data.mitos_y_tradicion_oral || []) {
      const palabras = normalizarTexto(m.nombre).split(/\s+/).filter((w) => w.length > 3);
      if (palabras.some((w) => q.includes(w)) || q.includes(normalizarTexto(m.etnia).split(' ')[0])) {
        return `${m.nombre} (${m.etnia} · Región ${m.region}): ${m.descripcion}`;
      }
    }

    for (const c of data.culturas_museo_oro || []) {
      const nombreNorm = normalizarTexto(c.cultura).split(' ')[0];
      if (q.includes(nombreNorm) || q.includes('museo del oro') || q.includes('orfebreria')) {
        if (q.includes(nombreNorm)) {
          return `Cultura ${c.cultura} (${c.region}): ${c.emblema}. [Fuente: ${c.fuente}]`;
        }
      }
    }

    if (q.includes('museo del oro') || q.includes('orfebreria') || q.includes('prehispanic')) {
      const lista = (data.culturas_museo_oro || []).map((c) => `${c.cultura} (${c.region})`).join(', ');
      return `Culturas prehispánicas destacadas en el Museo del Oro (Banco de la República): ${lista}. Pregúntame por alguna en específico.`;
    }

    for (const p of data.pueblos_y_culturas || []) {
      const nombreNorm = normalizarTexto(p.nombre).split(' ')[0];
      if (q.includes(nombreNorm) || q.includes(normalizarTexto(p.region).split(',')[0])) {
        return `${p.nombre} (${p.categoria} · ${p.region}): Lengua: ${p.lengua}. ${p.saberes} [Fuente: ${p.fuente}]`;
      }
    }

    for (const a of data.arqueologia_y_poblamiento || []) {
      const palabras = normalizarTexto(a.nombre).split(/\s+/).filter((w) => w.length > 4);
      if (palabras.some((w) => q.includes(w))) {
        return `${a.nombre} (${a.sitio}, ${a.anosAprox}): ${a.descripcion} Evidencia: ${a.evidencia}. [Fuente: ${a.fuente}]`;
      }
    }

    for (const f of data.familias_linguisticas || []) {
      if (q.includes(normalizarTexto(f.familia).split(' ')[0]) || f.ejemplos.some((ej) => q.includes(normalizarTexto(ej).split(' ')[0]))) {
        return `Familia lingüística ${f.familia}: incluye lenguas como ${f.ejemplos.join(', ')} en las regiones de ${f.regiones.join(', ')}.`;
      }
    }
  }

  return 'Puedo responder usando nuestra base de conocimiento interna sobre cifras del DANE, las 68 lenguas nativas, pueblos (Wayuu, Zenú, Nasa, Pastos, Emberá, Arhuaco, Kogui, Palenquero, Raizal, Rrom), Museo del Oro, arqueología (Chiribiquete, Pubenza, El Abra, Tibitó, Tequendama, San Jacinto 1, Puerto Hormiga, San Agustín, Tierradentro) y mitos por región (Caribe, Andina, Pacífico y Amazonía).';
}

function esEntornoLocal() {
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || window.location.protocol === 'file:';
}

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
  estado.textContent = 'Consultando...';
  mensajes.appendChild(estado);
  mensajes.scrollTop = mensajes.scrollHeight;

  if (!esEntornoLocal()) {
    const respLocal = await responderDesdeBaseInterna(texto);
    document.getElementById('estado-typing')?.remove();
    agregarMensaje(respLocal, 'asistente');
    return;
  }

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
    const textoRespuesta = data.choices?.[0]?.message?.content || await responderDesdeBaseInterna(texto);

    document.getElementById('estado-typing')?.remove();
    agregarMensaje(textoRespuesta, 'asistente');
  } catch (e) {
    const respLocal = await responderDesdeBaseInterna(texto);
    document.getElementById('estado-typing')?.remove();
    agregarMensaje(respLocal, 'asistente');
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
      ¡Hola! Soy tu asistente de <strong>Etnocolombia</strong>. Pregúntame sobre cifras del DANE, lenguas nativas, pueblos étnicos, Museo del Oro, poblamiento temprano o mitos por región.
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
