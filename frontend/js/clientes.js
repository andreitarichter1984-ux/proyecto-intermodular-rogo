// Pantalla 08: lista de clientes del diseñador (búsqueda)
// Pantalla 08A: panel lateral "Editar datos del cliente".
// Necesita js/comun.js.

const API_CLIENTES = '../backend/controllers/ClienteController.php';

let clientes = [];

// Llama al ClienteController. Si hay "cuerpo", lo envía como JSON (POST).
async function pedirClientes(accion, cuerpo) {
    const opciones = cuerpo
        ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) }
        : {};
    const respuesta = await fetch(`${API_CLIENTES}?action=${accion}`, opciones);
    return respuesta.json();
}

// Clientes que coinciden con lo escrito en el buscador
function visibles() {
    const texto = document.getElementById('buscar').value.trim().toLowerCase();
    if (!texto) return clientes;
    return clientes.filter((c) =>
        `${c.nombre} ${c.empresa ?? ''} ${c.email ?? ''}`.toLowerCase().includes(texto)
    );
}

function pintarLista() {
    const lista = visibles();

    document.getElementById('lista-clientes').innerHTML = lista.map((c) => `
        <tr>
            <td class="celda-principal">
                <div class="cliente-celda">
                    <span class="avatar avatar-soft">${escapar(iniciales(c.nombre))}</span>
                    <div class="cliente-texto">
                        <strong>${escapar(c.nombre)}</strong>
                        <span class="muted">${escapar(c.empresa || '—')}</span>
                    </div>
                </div>
            </td>
            <td data-label="Email">${escapar(c.email || '—')}</td>
            <td data-label="Teléfono">${escapar(c.telefono || '—')}</td>
            <td data-label="Proyectos">${Number(c.num_proyectos)}</td>
            <td data-label="Alta">${escapar(formatearFecha(c.fecha_alta))}</td>
            <td class="celda-acciones">
                <button type="button" class="btn-editar" data-editar="${Number(c.id)}"><span class="icon" style="--icon:url('../img/icons/lapiz.svg')"></span>Editar datos</button>
                <a class="link-btn" href="crear-proyecto.html">Crear proyecto →</a>
            </td>
        </tr>`).join('');

    const vacio = document.getElementById('vacio');
    if (clientes.length === 0) {
        vacio.innerHTML = 'Todavía no tienes clientes. <a href="crear-proyecto.html">Crea un proyecto</a> y aparecerán aquí.';
        vacio.hidden = false;
    } else if (lista.length === 0) {
        vacio.textContent = 'No hay clientes que coincidan con la búsqueda.';
        vacio.hidden = false;
    } else {
        vacio.hidden = true;
    }

    document.getElementById('contador').textContent =
        clientes.length === 0 ? '' : `Mostrando ${lista.length} de ${clientes.length} clientes`;
}

// ---------- Panel "Editar datos" ----------

function abrirPanel(id) {
    const c = clientes.find((cliente) => Number(cliente.id) === id);
    if (!c) return;

    document.getElementById('campo-id').value = c.id;
    document.getElementById('campo-nombre').value = c.nombre ?? '';
    document.getElementById('campo-empresa').value = c.empresa ?? '';
    document.getElementById('campo-email').value = c.email ?? '';
    document.getElementById('campo-telefono').value = c.telefono ?? '';
    document.getElementById('drawer-error').hidden = true;

    document.getElementById('drawer-fondo').hidden = false;
    document.getElementById('drawer').hidden = false;
    document.getElementById('campo-nombre').focus();
}

function cerrarPanel() {
    document.getElementById('drawer-fondo').hidden = true;
    document.getElementById('drawer').hidden = true;
}

function errorPanel(mensaje) {
    const el = document.getElementById('drawer-error');
    el.textContent = mensaje;
    el.hidden = false;
}

async function guardarCambios(e) {
    e.preventDefault();

    const cambios = {
        id: Number(document.getElementById('campo-id').value),
        nombre: document.getElementById('campo-nombre').value.trim(),
        empresa: document.getElementById('campo-empresa').value.trim(),
        email: document.getElementById('campo-email').value.trim(),
        telefono: document.getElementById('campo-telefono').value.trim(),
    };

    if (!cambios.nombre || !cambios.email) {
        errorPanel('El nombre y el email son obligatorios.');
        return;
    }

    try {
        const datos = await pedirClientes('update', cambios);
        if (!datos.ok) {
            errorPanel(datos.error);
            return;
        }
        // Actualizar el cliente en la lista y volver a pintar
        const c = clientes.find((cliente) => Number(cliente.id) === cambios.id);
        Object.assign(c, cambios);
        pintarLista();
        cerrarPanel();
        mostrarAviso('Cambios guardados.');
    } catch {
        errorPanel('No se pudo conectar con el servidor.');
    }
}

// ---------- Eventos ----------

document.getElementById('buscar').addEventListener('input', pintarLista);

document.getElementById('lista-clientes').addEventListener('click', (e) => {
    const boton = e.target.closest('[data-editar]');
    if (boton) abrirPanel(Number(boton.dataset.editar));
});

document.getElementById('form-editar').addEventListener('submit', guardarCambios);
document.getElementById('drawer-cerrar').addEventListener('click', cerrarPanel);
document.getElementById('drawer-cancelar').addEventListener('click', cerrarPanel);
document.getElementById('drawer-fondo').addEventListener('click', cerrarPanel);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarPanel();
});

function mostrarError(mensaje) {
    const el = document.getElementById('dash-error');
    el.textContent = mensaje;
    el.hidden = false;
}

async function iniciar() {
    activarSalir();
    if (!(await cargarSesion())) return;

    const datos = await pedirClientes('list');
    if (!datos.ok) {
        mostrarError(datos.error);
        return;
    }
    clientes = datos.clientes;
    pintarLista();
}

iniciar().catch(() => mostrarError('No se pudo conectar con el servidor.'));