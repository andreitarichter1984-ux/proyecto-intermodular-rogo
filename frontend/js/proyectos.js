// Pantalla 04: lista de proyectos del diseñador (filtros por estado y búsqueda).
// Necesita js/comun.js.

const FILTROS = [
    { clave: 'todos', texto: 'Todos' },
    { clave: 'pendiente', texto: 'Borrador' },
    { clave: 'en_progreso', texto: 'Enviado al cliente' },
    { clave: 'completado', texto: 'Briefing completado' },
    { clave: 'resultados', texto: 'Resultados listos' },
];

let proyectos = [];
let filtroActivo = 'todos';

function infoEstado(estado) {
    return ESTADOS[estado] ?? { texto: estado || 'Sin estado', detalle: '', clase: 'pendiente' };
}

function titulo(p) {
    return p.cliente ? `${p.nombre_logo} — ${p.cliente}` : p.nombre_logo;
}

function pintarFiltros() {
    document.getElementById('filtros').innerHTML = FILTROS.map((f) => {
        const total = f.clave === 'todos' ? proyectos.length : proyectos.filter((p) => p.estado === f.clave).length;
        const activo = f.clave === filtroActivo;
        return `<button type="button" class="chip${activo ? ' active' : ''}" data-filtro="${f.clave}" aria-pressed="${activo}">${escapar(f.texto)} · ${total}</button>`;
    }).join('');
}

function visibles() {
    const texto = document.getElementById('buscar').value.trim().toLowerCase();
    return proyectos.filter((p) => {
        if (filtroActivo !== 'todos' && p.estado !== filtroActivo) return false;
        if (!texto) return true;
        return `${p.nombre_logo} ${p.cliente ?? ''}`.toLowerCase().includes(texto);
    });
}

function pintarLista() {
    const lista = visibles();
    document.getElementById('lista').innerHTML = lista.map((p) => {
        const info = infoEstado(p.estado);
        return `
        <li class="proj-row">
            <span class="avatar avatar-soft">${escapar(iniciales(p.nombre_logo))}</span>
            <div class="proj-info">
                <strong>${escapar(titulo(p))}</strong>
                <span class="muted">${escapar(info.detalle)} · ${escapar(formatearFecha(p.fecha_creacion))}</span>
            </div>
            <span class="badge badge-${escapar(info.clase)}">${escapar(info.texto)}</span>
            <button type="button" class="menu-btn" data-menu="${Number(p.id)}" aria-haspopup="true" aria-expanded="false" aria-label="Opciones de ${escapar(p.nombre_logo)}">•••</button>
            <div class="row-menu" hidden>
                <button type="button" disabled title="Próximamente"><span class="icon" style="--icon:url('../img/icons/proyectos.svg')"></span>Abrir proyecto</button>
                <a href="crear-proyecto.html?id=${Number(p.id)}"><span class="icon" style="--icon:url('../img/icons/lapiz.svg')"></span>Editar proyecto</a>
                <button type="button" disabled title="Próximamente"><span class="icon" style="--icon:url('../img/icons/enlace.svg')"></span>Copiar enlace del briefing</button>
                <button type="button" class="danger" disabled title="Próximamente">Eliminar proyecto</button>
            </div>
        </li>`;
    }).join('');

    const vacio = document.getElementById('vacio');
    if (proyectos.length === 0) {
        vacio.innerHTML = 'Todavía no tienes proyectos. <a href="crear-proyecto.html">Crea el primero</a>.';
        vacio.hidden = false;
    } else if (lista.length === 0) {
        vacio.textContent = 'No hay proyectos que coincidan con la búsqueda.';
        vacio.hidden = false;
    } else {
        vacio.hidden = true;
    }
    document.getElementById('contador').textContent =
        proyectos.length === 0 ? '' : `Mostrando ${lista.length} de ${proyectos.length} proyectos`;
}

function repintar() {
    pintarFiltros();
    pintarLista();
}

function cerrarMenus() {
    document.querySelectorAll('.row-menu').forEach((m) => { m.hidden = true; });
    document.querySelectorAll('.menu-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
}

document.getElementById('filtros').addEventListener('click', (e) => {
    const boton = e.target.closest('[data-filtro]');
    if (!boton) return;
    filtroActivo = boton.dataset.filtro;
    repintar();
});

document.getElementById('buscar').addEventListener('input', pintarLista);

document.addEventListener('click', (e) => {
    const boton = e.target.closest('.menu-btn');
    const abierto = boton && !boton.nextElementSibling.hidden;
    cerrarMenus();
    if (boton && !abierto) {
        boton.nextElementSibling.hidden = false;
        boton.setAttribute('aria-expanded', 'true');
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarMenus();
});

function mostrarError(mensaje) {
    const el = document.getElementById('dash-error');
    el.textContent = mensaje;
    el.hidden = false;
}

async function iniciar() {
    activarSalir();
    if (!(await cargarSesion())) return;

    const mensajes = { creado: 'Proyecto creado correctamente.', editado: 'Cambios guardados.' };
    const aviso = new URLSearchParams(window.location.search).get('msg');
    if (mensajes[aviso]) {
        mostrarAviso(mensajes[aviso]);
        history.replaceState(null, '', 'proyectos.html');
    }

    const datos = await llamarApi('list');
    if (!datos.ok) {
        mostrarError(datos.error);
        return;
    }
    proyectos = datos.proyectos;
    repintar();
}

iniciar().catch(() => mostrarError('No se pudo conectar con el servidor.'));
