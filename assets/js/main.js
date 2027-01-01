// Etnocolombia - Sitio Web Principal
// Datos de pueblos étnicos de ejemplo

const POBLADOS = [
  { nombre: 'Llano de los Indios', departamento: 'Cundinamarca', años: 12000, tipo: 'osamenta', estado: 'verificado' },
  { nombre: 'Higuerón 1', departamento: 'Antioquia', años: 11500, tipo: 'osamenta', estado: 'verificado' },
  { nombre: 'Pictogramas de Chiribiquete', departamento: 'Guaviare', años: 20000, tipo: 'pictograma', estado: 'en_estudio' },
  { nombre: 'Abra de Pancar', departamento: 'Cundinamarca', años: 10500, tipo: 'osamenta', estado: 'verificado' }
];

const ENTRADAS_BLOG = [
  { titulo: 'El hombre de Tequendama y los primeros colombianos', fecha: '2026-01-10', resumen: 'Análisis de uno de los hallazgos más importantes del poblamiento temprano.' },
  { titulo: 'Pinturas de Chiribiquete: ¿cuántos años tienen realmente?', fecha: '2026-01-05', resumen: 'Revisión de dataciones recientes en la Serranía de Chiribiquete.' },
  { titulo: 'Lenguas indígenas en peligro de extinción', fecha: '2026-12-20', resumen: 'Estado actual de las lenguas tradicionales de Colombia.' }
];

function renderHallazgos() {
  const contenedor = document.getElementById('hallazgos-grid');
  if (!contenedor) return;
  contenedor.innerHTML = POBLADOS.map(h => `
    <div class="card">
      <h3>${h.nombre}</h3>
      <p><strong>Sitio:</strong> ${h.departamento}</p>
      <p><strong>Antigüedad:</strong> ~${h.años_aprox || h.años} años AP</p>
      <p><strong>Evidencia:</strong> ${h.tipo_evidencia || h.tipo}</p>
      <span class="badge" style="background:${h.estado_verificacion === 'verificado' ? '#16a34a' : h.estado_verificacion === 'en_estudio' ? '#ca8a04' : '#64748b'};color:white;padding:4px 8px;border-radius:4px;font-size:0.75rem;">${h.estado_verificacion}</span>
    </div>
  `).join('');
}

function renderBlog() {
  const contenedor = document.getElementById('blog-entradas');
  if (!contenedor) return;
  contenedor.innerHTML = ENTRADAS_BLOG.map(e => `
    <div class="card">
      <h3>${e.titulo}</h3>
      <p>${e.resumen}</p>
      <p style="font-size:0.85rem;color:#64748b;">${e.fecha}</p>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderHallazgos();
  renderBlog();
});