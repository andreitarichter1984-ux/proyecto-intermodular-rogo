// Pantalla 09: lista de briefings del diseñador (filtros por estado y búsqueda).
// Necesita js/comun.js.

const API_BRIEFINGS = '../backend/controllers/BriefingController.php';

const FILTROS = [
    { clave: 'todos', texto: 'Todos' },
    { clave: 'sin_enlace', texto: 'Sin enlace' },
    { clave: 'pendiente', texto: 'Pendientes' },
    { clave: 'respondido', texto: 'Respondidos' },
];

const ESTADOS_BRIEFING = {
    sin_enlace: { texto: 'Sin enlace', clase: 'b-sin' },
    pendiente: { texto: 'Pendiente', clase: 'b-pendiente' },
    respondido: { texto: 'Respondido', clase: 'b-respondido' },
};

let briefings = [];
let filtroActivo = 'todos';

// Traduce los datos de la base de datos a uno de los 3 estados de Figma
function estadoDe(b) {
    if (!b.enlaceUnico) return 'sin_enlace';
    if (b.estado === 'completado') return 'respondido';
    return 'pendiente';
}

function fecha(valor) {
    return valor ? formatearFecha(valor) : '—';
}

function enlaceCliente(token) {
    return new URL(`briefing-cliente.html?t=${token}`, window.location.href).href;}

function pintarFiltros() {
    document.getElementById('filtros').innerHTML = FILTROS.map((f) => {
        const total = f.clave === 'todos'
            ? briefings.length
            : briefings.filter((b) => estadoDe(b) === f.clave).length;
        const activo = f.clave === filtroActivo;
        return `<button type="button" class="chip${activo ? ' active' : ''}" data-filtro="${f.clave}" aria-pressed="${activo}">${escapar(f.texto)} · ${total}</button>`;
    }).join('');
}

function visibles() {
    const texto = document.getElementById('buscar').value.trim().toLowerCase();
    return briefings.filter((b) => {
        if (filtroActivo !== 'todos' && estadoDe(b) !== filtroActivo) return false;
        if (!texto) return true;
        return `${b.nombre_logo} ${b.cliente ?? ''}`.toLowerCase().includes(texto);
    });
}

// Botones de la columna "Acciones" según el estado
function acciones(b) {
    const id = Number(b.id_proyecto);
    const estado = estadoDe(b);

    if (estado === 'sin_enlace') {
        return `<a class="link-btn" href="briefing.html?id=${id}">Generar enlace →</a>`;
    }
    if (estado === 'pendiente') {
        return `
            <button type="button" class="btn-editar" data-copiar="${escapar(b.enlaceUnico)}"><span class="icon" style="--icon:url('../img/icons/enlace.svg')"></span>Copiar enlace</button>
            <a class="link-btn" href="briefing.html?id=${id}">Reenviar</a>`;
    }
    return `<a class="link-btn" href="resultados.html?id=${id}">Ver resultados →</a>`;}

function pintarLista() {
    const lista = visibles();

    document.getElementById('lista-briefings').innerHTML = lista.map((b) => {
        const info = ESTADOS_BRIEFING[estadoDe(b)];
        return `
        <tr>
            <td class="celda-principal">
                <div class="cliente-celda">
                    <span class="avatar avatar-soft">${escapar(iniciales(b.nombre_logo))}</span>
                    <div class="cliente-texto">
                        <strong>${escapar(b.nombre_logo)}</strong>
                        <span class="muted">${escapar(b.cliente || '—')}</span>
                    </div>
                </div>
            </td>
            <td data-label="Estado"><span class="badge badge-${info.clase}">${escapar(info.texto)}</span></td>
            <td data-label="Enviado">${escapar(fecha(b.fechaEnvio))}</td>
            <td data-label="Respondido">${escapar(fecha(b.fechaRespuesta))}</td>
            <td class="celda-acciones">${acciones(b)}</td>
        </tr>`;
    }).join('');

    const vacio = document.getElementById('vacio');
    if (briefings.length === 0) {
        vacio.innerHTML = 'Todavía no tienes briefings. <a href="crear-proyecto.html">Crea un proyecto</a> para empezar.';
        vacio.hidden = false;
    } else if (lista.length === 0) {
        vacio.textContent = 'No hay briefings que coincidan con la búsqueda.';
        vacio.hidden = false;
    } else {
        vacio.hidden = true;
    }

    document.getElementById('contador').textContent =
        briefings.length === 0 ? '' : `Mostrando ${lista.length} de ${briefings.length} briefings`;
}

function repintar() {
    pintarFiltros();
    pintarLista();
}

// ---------- Eventos ----------

document.getElementById('filtros').addEventListener('click', (e) => {
    const boton = e.target.closest('[data-filtro]');
    if (!boton) return;
    filtroActivo = boton.dataset.filtro;
    repintar();
});

document.getElementById('buscar').addEventListener('input', pintarLista);

document.getElementById('lista-briefings').addEventListener('click', async (e) => {
    const boton = e.target.closest('[data-copiar]');
    if (!boton) return;
    try {
        await navigator.clipboard.writeText(enlaceCliente(boton.dataset.copiar));
        mostrarAviso('Enlace copiado.');
    } catch {
        mostrarAviso('No se pudo copiar el enlace.');
    }
});

function mostrarError(mensaje) {
    const el = document.getElementById('dash-error');
    el.textContent = mensaje;
    el.hidden = false;
}

async function iniciar() {
    activarSalir();
    if (!(await cargarSesion())) return;

    const respuesta = await fetch(`${API_BRIEFINGS}?action=list`);
    const datos = await respuesta.json();
    if (!datos.ok) {
        mostrarError(datos.error);
        return;
    }
    briefings = datos.briefings;
    repintar();
}

iniciar().catch(() => mostrarError('No se pudo conectar con el servidor.'));