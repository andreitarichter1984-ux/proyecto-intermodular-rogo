// Código compartido por las pantallas del panel (Proyectos, Crear proyecto...).
// Hay que cargarlo antes que el script de cada pantalla.

const API_AUTH = '../backend/auth.php';
const API_PROYECTOS = '../backend/controllers/ProjectController.php';

// Estados de un proyecto (campo "estado" de la tabla Proyecto).
const ESTADOS = {
    pendiente: { texto: 'Borrador', detalle: 'Pendiente de enviar', clase: 'pendiente' },
    en_progreso: { texto: 'Enviado al cliente', detalle: 'Esperando al cliente', clase: 'enviado' },
    completado: { texto: 'Briefing completado', detalle: 'Briefing enviado', clase: 'completado' },
    resultados: { texto: 'Resultados listos', detalle: 'Resultados listos', clase: 'resultados' },
};

function escapar(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}

function iniciales(nombre) {
    return (nombre || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}

function formatearFecha(texto) {
    const fecha = new Date(String(texto).replace(' ', 'T'));
    if (Number.isNaN(fecha.getTime())) return '';
    return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

function pintarUsuario(usuario) {
    const nombre = usuario.nombre;
    document.getElementById('user-name-side').textContent = nombre;
    document.getElementById('user-name-top').textContent = nombre;
    document.getElementById('user-initials').textContent = iniciales(nombre);
    document.getElementById('user-initials-top').textContent = iniciales(nombre);
    document.getElementById('user-plan').textContent = usuario.plan ?? '—';
}

// Comprueba la sesión: si no hay, vuelve a la pantalla de inicio de sesión.
async function cargarSesion() {
    const respuesta = await fetch(`${API_AUTH}?action=session`, { credentials: 'same-origin' });
    const datos = await respuesta.json();
    if (!datos.ok) {
        window.location.href = 'index.html';
        return null;
    }
    pintarUsuario(datos.usuario);
    return datos.usuario;
}

// Llama al backend y devuelve siempre el JSON (también cuando hay un error 4xx/5xx).
async function llamarApi(accion, { id, cuerpo } = {}) {
    const url = `${API_PROYECTOS}?action=${accion}${id ? `&id=${encodeURIComponent(id)}` : ''}`;
    const opciones = { credentials: 'same-origin' };
    if (cuerpo) {
        opciones.method = 'POST';
        opciones.headers = { 'Content-Type': 'application/json' };
        opciones.body = JSON.stringify(cuerpo);
    }
    const respuesta = await fetch(url, opciones);
    return respuesta.json();
}

function activarSalir() {
    document.getElementById('logout').addEventListener('click', async () => {
        await fetch(`${API_AUTH}?action=logout`, { method: 'POST', credentials: 'same-origin' });
        window.location.href = 'index.html';
    });
}

function mostrarAviso(mensaje) {
    const aviso = document.getElementById('toast');
    aviso.textContent = mensaje;
    aviso.hidden = false;
    setTimeout(() => { aviso.hidden = true; }, 4000);
}
