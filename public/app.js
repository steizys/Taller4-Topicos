const apiMode = document.getElementById('apiMode');
const sampleForm = document.getElementById('sampleForm');
const sampleIdInput = document.getElementById('sampleId');
const tituloInput = document.getElementById('titulo');
const descripcionInput = document.getElementById('descripcion');
const estadoInput = document.getElementById('estado');
const sectorInput = document.getElementById('sector');
const fechaInput = document.getElementById('fechaRecoleccion');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const feedbackEl = document.getElementById('feedback');
const samplesListEl = document.getElementById('samplesList');
const filterEstado = document.getElementById('filterEstado');
const filterSector = document.getElementById('filterSector');
const refreshBtn = document.getElementById('refreshBtn');

const SECTOR_A_GQL = {
  'Cráter Norte': 'CraterNorte',
  'Subsuelo Alpha': 'SubsueloAlpha',
  'Zona Abisal': 'ZonaAbisal',
};

const GQL_A_SECTOR = {
  CraterNorte: 'Cráter Norte',
  SubsueloAlpha: 'Subsuelo Alpha',
  ZonaAbisal: 'Zona Abisal',
};

let muestrasCache = [];

function mostrarMensaje(texto, tipo = 'ok') {
  feedbackEl.textContent = texto;
  feedbackEl.className = `feedback ${tipo}`;
}

function limpiarMensaje() {
  feedbackEl.className = 'feedback hidden';
  feedbackEl.textContent = '';
}

function escaparHtml(texto) {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function normalizarMuestra(muestra) {
  return {
    ...muestra,
    sector: GQL_A_SECTOR[muestra.sector] ?? muestra.sector,
  };
}

async function fetchRest(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detalle = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    throw new Error(detalle || `Error HTTP ${res.status}`);
  }
  return data;
}

async function fetchGraphQL(query, variables = {}) {
  const res = await fetch('/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors?.length) {
    const msg = json.errors?.[0]?.message || `Error GraphQL (${res.status})`;
    throw new Error(msg);
  }
  return json.data;
}

async function obtenerMuestras() {
  if (apiMode.value === 'rest') {
    const lista = await fetchRest('/muestras');
    return lista.map(normalizarMuestra);
  }
  const data = await fetchGraphQL(`
    query {
      muestras {
        id
        titulo
        descripcion
        estado
        propiedades
        fechaRecoleccion
        sector
      }
    }
  `);
  return data.muestras.map(normalizarMuestra);
}

async function crearMuestra(datos) {
  if (apiMode.value === 'rest') {
    return fetchRest('/muestras', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }
  const datosGql = { ...datos, sector: SECTOR_A_GQL[datos.sector] };
  const data = await fetchGraphQL(
    `mutation ($datos: CrearMuestraInput!) {
      crearMuestra(datos: $datos) { id }
    }`,
    { datos: datosGql },
  );
  return data.crearMuestra;
}

async function actualizarMuestra(id, cambios) {
  if (apiMode.value === 'rest') {
    return fetchRest(`/muestras/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(cambios),
    });
  }
  const cambiosGql = { ...cambios, sector: SECTOR_A_GQL[cambios.sector] };
  const data = await fetchGraphQL(
    `mutation ($id: ID!, $cambios: ActualizarMuestraInput!) {
      actualizarMuestra(id: $id, cambios: $cambios) { id }
    }`,
    { id, cambios: cambiosGql },
  );
  return data.actualizarMuestra;
}

async function eliminarMuestra(id) {
  if (apiMode.value === 'rest') {
    return fetchRest(`/muestras/${id}`, { method: 'DELETE' });
  }
  const data = await fetchGraphQL(
    `mutation ($id: ID!) {
      eliminarMuestra(id: $id) { id }
    }`,
    { id },
  );
  return data.eliminarMuestra;
}

function renderizarMuestras() {
  const filtradas = muestrasCache.filter((m) => {
    const okEstado = !filterEstado.value || m.estado === filterEstado.value;
    const okSector = !filterSector.value || m.sector === filterSector.value;
    return okEstado && okSector;
  });

  if (filtradas.length === 0) {
    samplesListEl.innerHTML = '<p class="meta">No hay muestras para mostrar.</p>';
    return;
  }

  samplesListEl.innerHTML = filtradas
    .map(
      (m) => `
      <article class="sample-item">
        <div class="sample-head">
          <h3>${escaparHtml(m.titulo)}</h3>
          <span class="badge ${escaparHtml(m.estado.toLowerCase())}">${escaparHtml(m.estado)}</span>
        </div>
        <p class="sample-desc">${escaparHtml(m.descripcion)}</p>
        <div class="meta">
          <div><strong>Sector:</strong> ${escaparHtml(m.sector)}</div>
          <div><strong>Fecha:</strong> ${escaparHtml(m.fechaRecoleccion)}</div>
          <div><strong>ID:</strong> ${escaparHtml(m.id)}</div>
        </div>
        <div class="tags">
          ${(m.propiedades || []).map((p) => `<span class="tag">${escaparHtml(p)}</span>`).join('')}
        </div>
        <div class="card-actions">
          <button type="button" class="btn secondary" data-action="edit" data-id="${escaparHtml(m.id)}">Editar</button>
          <button type="button" class="btn danger" data-action="delete" data-id="${escaparHtml(m.id)}">Eliminar</button>
        </div>
      </article>
    `,
    )
    .join('');
}

async function cargarMuestras() {
  try {
    muestrasCache = await obtenerMuestras();
    renderizarMuestras();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  }
}

function limpiarFormulario() {
  sampleForm.reset();
  sampleIdInput.value = '';
  fechaInput.value = new Date().toISOString().slice(0, 10);
  formTitle.textContent = 'Registrar nueva muestra';
  submitBtn.textContent = 'Guardar muestra';
  cancelBtn.classList.add('hidden');
}

function cargarEnFormulario(muestra) {
  sampleIdInput.value = muestra.id;
  tituloInput.value = muestra.titulo;
  descripcionInput.value = muestra.descripcion;
  estadoInput.value = muestra.estado;
  sectorInput.value = muestra.sector;
  fechaInput.value = muestra.fechaRecoleccion.slice(0, 10);

  document.querySelectorAll('input[name="propiedades"]').forEach((chk) => {
    chk.checked = muestra.propiedades.includes(chk.value);
  });

  formTitle.textContent = 'Editar muestra';
  submitBtn.textContent = 'Actualizar muestra';
  cancelBtn.classList.remove('hidden');
  limpiarMensaje();
}

sampleForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  limpiarMensaje();

  const propiedades = Array.from(
    document.querySelectorAll('input[name="propiedades"]:checked'),
  ).map((el) => el.value);

  const payload = {
    titulo: tituloInput.value.trim(),
    descripcion: descripcionInput.value.trim(),
    estado: estadoInput.value,
    propiedades,
    fechaRecoleccion: fechaInput.value,
    sector: sectorInput.value,
  };

  try {
    const id = sampleIdInput.value;
    if (id) {
      await actualizarMuestra(id, payload);
      mostrarMensaje(`Muestra actualizada.`, 'ok');
    } else {
      await crearMuestra(payload);
      mostrarMensaje(`Muestra creada.`, 'ok');
    }
    limpiarFormulario();
    await cargarMuestras();
  } catch (error) {
    mostrarMensaje(error.message, 'error');
  }
});

samplesListEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const { action, id } = btn.dataset;
  const muestra = muestrasCache.find((m) => m.id === id);
  if (!muestra) return;

  if (action === 'edit') {
    cargarEnFormulario(muestra);
    return;
  }

  if (action === 'delete') {
    if (!confirm(`¿Eliminar la muestra "${muestra.titulo}"?`)) return;
    try {
      await eliminarMuestra(id);
      mostrarMensaje(`Muestra eliminada.`, 'ok');
      if (sampleIdInput.value === id) limpiarFormulario();
      await cargarMuestras();
    } catch (error) {
      mostrarMensaje(error.message, 'error');
    }
  }
});

cancelBtn.addEventListener('click', () => {
  limpiarFormulario();
  limpiarMensaje();
});

apiMode.addEventListener('change', cargarMuestras);
filterEstado.addEventListener('change', renderizarMuestras);
filterSector.addEventListener('change', renderizarMuestras);
refreshBtn.addEventListener('click', cargarMuestras);

limpiarFormulario();
cargarMuestras();