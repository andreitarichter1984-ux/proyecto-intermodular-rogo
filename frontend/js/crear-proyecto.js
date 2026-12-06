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
const API_PLANES = '../backend/controllers/PlanController.php';

// Briefing que se recomienda para cada tipo de proyecto (1 = sencillo, 2 = intermedio, 3 = completo).
// Los tipos que no salen aquí se contentan con el sencillo.
const NIVEL_RECOMENDADO = {
    'Identidad visual': 2,
    'Rediseño de marca': 2,
    'Web y entorno digital': 2,
    'Branding completo': 3,
};

let planActual = null;
let planes = [];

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

// El briefing que recibe el cliente depende del plan, no del tipo de proyecto.
// Si el tipo elegido pide un briefing más completo que el del plan, se avisa antes de continuar.
function actualizarAviso() {
    const aviso = document.getElementById('aviso-plan');
    const tipo = campos.tipo.value;
    const nivel = NIVEL_RECOMENDADO[tipo] || 1;
    const recomendado = planes.find((p) => p.nivel_briefing >= nivel);
    if (editando || !planActual || !recomendado || nivel <= planActual.nivel_briefing) {
        aviso.hidden = true;
        return;
    }
    document.getElementById('aviso-plan-texto').innerHTML =
        `Con tu plan ${escapar(planActual.nombre)} el briefing tendrá ${planActual.preguntas_disponibles} preguntas. ` +
        `Para ${escapar(tipo.toLowerCase())} te recomendamos el plan ${escapar(recomendado.nombre)} ` +
        `(${recomendado.preguntas_disponibles} preguntas).`;
    aviso.hidden = false;
}

async function cargarPlanes() {
    try {
        const [actual, lista] = await Promise.all([
            fetch(`${API_PLANES}?action=actual`, { credentials: 'same-origin' }).then((r) => r.json()),
            fetch(`${API_PLANES}?action=list`, { credentials: 'same-origin' }).then((r) => r.json()),
        ]);
        if (actual.ok) planActual = actual.plan;
        if (lista.ok) planes = lista.planes;
    } catch (err) {
        return; // sin datos del plan no se muestra ningún aviso
    }
    if (planActual && !editando) {
        document.getElementById('info-briefing').textContent =
            `Con tu plan ${planActual.nombre} el briefing tiene ${planActual.preguntas_disponibles} preguntas.`;
    }
    actualizarAviso();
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

campos.tipo.addEventListener('change', actualizarAviso);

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
    await cargarPlanes();
    if (editando) {
        prepararEdicion();
        await cargarProyecto();
    }
    valoresIniciales = valores();
}

iniciar().catch(() => mostrarErrorGeneral('No se pudo conectar con el servidor.'));
