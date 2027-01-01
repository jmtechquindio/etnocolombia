// Chat Widget - Etnocolombia IA
// En desarrollo local intenta conectar a FreeLLMAPI en http://localhost:8000/v1/chat/completions.
// En GitHub Pages (HTTPS) responde con una base de conocimiento educativa local para evitar bloqueos de contenido mixto.

const CHAT_API_URL = 'http://localhost:8000/v1/chat/completions';

const RESPUESTAS_LOCALES = [
  {
    claves: ['wayuu', 'guajira', 'mochila'],
    respuesta: 'El pueblo Wayuu habita principalmente la península de La Guajira (Colombia y Venezuela). Son reconocidos por su tejido tradicional de mochilas y chinchorros, cuyos diseños geométricos (kanaas) transmiten historias, clan y relación con el territorio.'
  },
  {
    claves: ['zenu', 'zenú', 'caña flecha', 'sombrero', 'vueltiao', 'cordoba', 'córdoba'],
    respuesta: 'El pueblo Zenú, asentado principalmente en Córdoba y Sucre, es célebre por el trabajo en caña flecha y la elaboración del sombrero vueltiao, símbolo cultural de Colombia elaborado mediante trenzado geométrico.'
  },
  {
    claves: ['embera', 'emberá', 'choco', 'chocó', 'okama'],
    respuesta: 'El pueblo Emberá habita en distintas regiones del país, incluyendo el Chocó y el Eje Cafetero. Entre sus expresiones culturales destacan el tejido en chaquiras (okama), la cestería en fibras naturales y su relación profunda con los ríos y la selva.'
  },
  {
    claves: ['arhuaco', 'sierra nevada', 'ika', 'kogui'],
    respuesta: 'Los Arhuacos (Ika) viven en la Sierra Nevada de Santa Marta. Sus mochilas tradicionales tejidas en lana natural, fique o algodón simbolizan el pensamiento y la conexión espiritual con la naturaleza.'
  },
  {
    claves: ['tequendama', 'poblamiento', 'abra'],
    respuesta: 'Los abrigos rocosos de El Abra (~12.400 años AP) y Tequendama (~11.000 años AP), en Cundinamarca, son referencias fundamentales para estudiar el poblamiento temprano en Colombia.'
  },
  {
    claves: ['chiribiquete', 'pictograma', 'pintura', 'rupestre', 'guaviare'],
    respuesta: 'La Serranía de Chiribiquete alberga uno de los conjuntos de arte rupestre más extensos de América. Las dataciones exactas de sus distintos paneles continúan en estudio por parte de arqueólogos e investigadores.'
  },
  {
    claves: ['mohan', 'mohán'],
    respuesta: 'El Mohán es un relato de la tradición oral de las comunidades ribereñas del Magdalena y Cauca. Se describe como un ser guardián de los ríos que protege las aguas.'
  },
  {
    claves: ['madremonte'],
    respuesta: 'La Madremonte es una figura tradicional de los bosques y montañas colombianas, asociada al cuidado de la selva y al respeto por la naturaleza.'
  },
  {
    claves: ['caiman', 'caimán', 'plato'],
    respuesta: 'El Hombre Caimán es una leyenda popular de Plato, Magdalena, que relata la transformación de un hombre en caimán a orillas del río Magdalena.'
  },
  {
    claves: ['llorona'],
    respuesta: 'La Llorona forma parte de la tradición oral de varias regiones de Colombia y América Latina, generalmente asociada a ríos o quebradas en horas nocturnas.'
  },
  {
    claves: ['hola', 'buenas', 'saludos'],
    respuesta: '¡Hola! Puedo contarte sobre los pueblos Wayuu, Zenú, Emberá y Arhuaco, el poblamiento temprano (Tequendama, El Abra, Chiribiquete) o mitos y leyendas colombianas. ¿Qué tema te interesa?'
  }
];

function obtenerRespuestaLocal(texto) {
  const normalizado = texto.toLowerCase();
  for (const item of RESPUESTAS_LOCALES) {
    if (item.claves.some((clave) => normalizado.includes(clave))) {
      return item.respuesta;
    }
  }
  return 'En la versión web pública estoy usando modo de consulta local. Puedes preguntarme por Wayuu, Zenú, Emberá, Arhuaco, Tequendama, El Abra, Chiribiquete, El Mohán, La Madremonte, El Hombre Caimán o La Llorona.';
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
  estado.textContent = 'Escribiendo...';
  mensajes.appendChild(estado);
  mensajes.scrollTop = mensajes.scrollHeight;

  if (!esEntornoLocal()) {
    setTimeout(() => {
      document.getElementById('estado-typing')?.remove();
      agregarMensaje(obtenerRespuestaLocal(texto), 'asistente');
    }, 300);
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
    const textoRespuesta = data.choices?.[0]?.message?.content || obtenerRespuestaLocal(texto);

    document.getElementById('estado-typing')?.remove();
    agregarMensaje(textoRespuesta, 'asistente');
  } catch (e) {
    document.getElementById('estado-typing')?.remove();
    agregarMensaje(obtenerRespuestaLocal(texto), 'asistente');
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
      ¡Hola! Soy tu asistente de <strong>Etnocolombia</strong>. Pregúntame sobre pueblos étnicos, poblamiento temprano, Hombre de Tequendama, pictogramas de Chiribiquete, mitos y leyendas.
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
