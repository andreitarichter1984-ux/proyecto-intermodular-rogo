// Pantallas 05, 05A y 05B: crear un proyecto con los datos de su cliente.
// Con ?id=NUMERO la misma pantalla sirve para editar un proyecto existente.
// Necesita js/comun.js.

const idEditar = new URLSearchParams(window.location.search).get('id');
const editando = Boolean(idEditar);

const form = document.getElementById('form');
const campos = {
    nombre: document.getElementById('nombre'),
    tipo: document.getElementById('tipo'),
    descripcion: document.getElementById('descripcion'),
    cliente: document.getElementById('cliente'),
    email: document.getElementById('email'),
    telefono: document.getElementById('telefono'),
};
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

let valoresIniciales = '';

function valores() {
    return JSON.stringify(Object.values(campos).map((c) => c.value.trim()));
}

function hayCambios() {
    return valores() !== valoresIniciales;
}

function ponerError(campo, mensaje) {
    const error = document.getElementById(`error-${campo}`);
    campos[campo].classList.toggle('invalid', Boolean(mensaje));
    error.textContent = mensaje || '';
    error.hidden = !mensaje;
}

function validar() {
    const email = campos.email.value.trim();
    let emailError = '';
    if (!email) emailError = 'Escribe el email de tu cliente.';
    else if (!EMAIL_VALIDO.test(email)) emailError = 'Revisa el email: parece que falta el final (por ejemplo .es o .com).';

    const errores = {
        nombre: campos.nombre.value.trim() ? '' : 'Escribe un nombre para el proyecto.',
        tipo: campos.tipo.value ? '' : 'Elige el tipo de proyecto.',
        cliente: campos.cliente.value.trim() ? '' : 'Escribe el nombre del cliente.',
        email: emailError,
    };
    Object.entries(errores).forEach(([campo, mensaje]) => ponerError(campo, mensaje));
    const primero = Object.keys(errores).find((campo) => errores[campo]);
    if (primero) campos[primero].focus();
    return !primero;
}

function mostrarErrorGeneral(mensaje) {
    const el = document.getElementById('error-general');
    el.textContent = mensaje || '';
    el.hidden = !mensaje;
}

// Al corregir un campo se quita su error.
Object.keys(campos).forEach((campo) => {
    campos[campo].addEventListener('input', () => {
        if (document.getElementById(`error-${campo}`)) ponerError(campo, '');
    });
});

function cuerpo() {
    return {
        nombre_logo: campos.nombre.value.trim(),
        sector: campos.tipo.value,
        descripcion: campos.descripcion.value.trim(),
        cliente: {
            nombre: campos.cliente.value.trim(),
            email: campos.email.value.trim(),
            telefono: campos.telefono.value.trim(),
        },
    };
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    mostrarErrorGeneral('');
    if (!validar()) return;

    const boton = document.getElementById('guardar');
    boton.disabled = true;
    try {
        const datos = editando
            ? await llamarApi('update', { id: idEditar, cuerpo: cuerpo() })
            : await llamarApi('create', { cuerpo: cuerpo() });
        if (!datos.ok) {
            mostrarErrorGeneral(datos.error || 'No se pudo guardar el proyecto.');
            boton.disabled = false;
            return;
        }
        // Al crear se sigue con el paso 2 (briefing y enlace); al editar se vuelve a la lista.
        window.location.href = editando
            ? 'proyectos.html?msg=editado'
            : `briefing.html?id=${encodeURIComponent(datos.id_proyecto)}&msg=creado`;
    } catch (err) {
        mostrarErrorGeneral('No se pudo conectar con el servidor.');
        boton.disabled = false;
    }
});

// Cancelar: si hay datos escritos se pide confirmación (pantalla 05B).
const modal = document.getElementById('modal-descartar');

document.getElementById('cancelar').addEventListener('click', () => {
    if (hayCambios()) {
        modal.hidden = false;
        document.getElementById('seguir').focus();
    } else {
        window.location.href = 'proyectos.html';
    }
});
document.getElementById('seguir').addEventListener('click', () => { modal.hidden = true; });
document.getElementById('descartar').addEventListener('click', () => { window.location.href = 'proyectos.html'; });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') modal.hidden = true;
});

function prepararEdicion() {
    document.title = 'ROGO · Editar proyecto';
    document.getElementById('titulo').textContent = 'Editar proyecto';
    document.getElementById('migas').textContent = 'Editar proyecto';
    document.getElementById('subtitulo').textContent = 'Cambia los datos del proyecto y de su cliente.';
    document.getElementById('pasos').hidden = true;
    document.getElementById('cliente-nuevo').hidden = true;
    document.getElementById('nota-guardado').textContent = '';
    document.getElementById('guardar').textContent = 'Guardar cambios';
    document.getElementById('modal-titulo').textContent = '¿Descartar los cambios?';
}

async function cargarProyecto() {
    const datos = await llamarApi('detail', { id: idEditar });
    if (!datos.ok) {
        mostrarErrorGeneral(datos.error || 'No se encontró el proyecto.');
        form.querySelectorAll('input, select, textarea, button').forEach((el) => { el.disabled = true; });
        document.getElementById('cancelar').disabled = false;
        return;
    }
    const p = datos.proyecto;
    campos.nombre.value = p.nombre_logo ?? '';
    // Si el tipo guardado no está en la lista, se añade para no perderlo.
    if (p.sector && ![...campos.tipo.options].some((o) => o.value === p.sector)) {
        campos.tipo.add(new Option(p.sector, p.sector));
    }
    campos.tipo.value = p.sector ?? '';
    campos.descripcion.value = p.descripcion ?? '';
    campos.cliente.value = p.cliente_nombre ?? '';
    campos.email.value = p.cliente_email ?? '';
    campos.telefono.value = p.cliente_telefono ?? '';
}

async function iniciar() {
    activarSalir();
    if (!(await cargarSesion())) return;
    if (editando) {
        prepararEdicion();
        await cargarProyecto();
    }
    valoresIniciales = valores();
}

iniciar().catch(() => mostrarErrorGeneral('No se pudo conectar con el servidor.'));
