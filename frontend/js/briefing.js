// Pantallas 06, 06A y 06B: revisar el briefing de un proyecto y generar el enlace para el cliente.
// Se abre con briefing.html?id=NUMERO_DE_PROYECTO. Necesita js/comun.js.

const API_BRIEFING = '../backend/controllers/BriefingController.php';
const PAGINA_CLIENTE = 'briefing-cliente.html'; // pantalla del cliente (tarea "Briefing del cliente")
const NIVEL_A_TIPO = { 1: 'sencillo', 2: 'intermedio', 3: 'completo' }; // nivel_briefing del plan -> tipo de briefing
let tipoPlan = 'sencillo'; // el tipo más completo que permite el plan del diseñador

const params = new URLSearchParams(window.location.search);
const idProyecto = params.get('id');

// Nombre y descripción con los que se muestra cada sección (la clave es el campo "seccion" de la base de datos).
const SECCIONES = {
    'Proyecto': { icono: 'documento', titulo: 'Información del proyecto', detalle: 'Datos básicos, necesidades y situación del proyecto.' },
    'Objetivos': { icono: 'diana', titulo: 'Objetivos', detalle: 'Qué quiere conseguir el cliente con el proyecto.' },
    'Marca': { icono: 'estrella', titulo: 'Sobre la marca', detalle: 'Historia, contexto y percepción deseada.' },
    'Público': { icono: 'personas', titulo: 'Público objetivo', detalle: 'A quién quiere llegar y qué necesita.' },
    'Competencia': { icono: 'columnas', titulo: 'Competencia', detalle: 'Diferenciación y marcas de referencia.' },
    'Estilo': { icono: 'gota', titulo: 'Personalidad y estilo', detalle: 'Personalidad, estética y preferencias visuales.' },
    'Referencias': { icono: 'ojo', titulo: 'Referencias', detalle: 'Inspiración visual y ejemplos.' },
    'Info adicional': { icono: 'texto', titulo: 'Información adicional', detalle: 'Detalles que el cliente quiera añadir.' },
};

let proyecto = null;
let briefing = null;
let contenido = null;

const el = (id) => document.getElementById(id);

function mostrarError(mensaje) {
    const caja = el('error-general');
    caja.textContent = mensaje || '';
    caja.hidden = !mensaje;
}

async function llamarBriefing(accion, { consulta = '', cuerpo } = {}) {
    const opciones = { credentials: 'same-origin' };
    if (cuerpo) {
        opciones.method = 'POST';
        opciones.headers = { 'Content-Type': 'application/json' };
        opciones.body = JSON.stringify(cuerpo);
    }
    const respuesta = await fetch(`${API_BRIEFING}?action=${accion}${consulta}`, opciones);
    return respuesta.json();
}

function fechaHora(texto) {
    const fecha = new Date(String(texto).replace(' ', 'T'));
    if (Number.isNaN(fecha.getTime())) return '';
    const dia = fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
    const hora = fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    return `${dia}, ${hora}`;
}

function urlCliente() {
    return new URL(`${PAGINA_CLIENTE}?t=${briefing.enlaceUnico}`, window.location.href).href;
}

function plural(n, uno, varios) {
    return `${n} ${n === 1 ? uno : varios}`;
}

function pintarProyecto() {
    const cliente = proyecto.cliente_nombre ? `Cliente: ${proyecto.cliente_nombre}` : 'Sin cliente asociado';
    const tipo = proyecto.sector ? ` · Tipo de proyecto: ${proyecto.sector}` : '';
    el('migas-proyecto').textContent = proyecto.nombre_logo;
    el('proy-iniciales').textContent = iniciales(proyecto.nombre_logo);
    el('proy-titulo').textContent = proyecto.nombre_logo;
    el('proy-detalle').textContent = cliente + tipo;
    el('editar').href = `crear-proyecto.html?id=${encodeURIComponent(idProyecto)}`;
}

function pintarSecciones() {
    const total = contenido.total_preguntas;
    el('lateral-preguntas').textContent = `${total} preguntas en total`;
    el('secciones').innerHTML = contenido.secciones.map((s) => {
        const info = SECCIONES[s.seccion] ?? { icono: 'documento', titulo: s.seccion, detalle: '' };
        return `
        <li class="section-item">
            <details>
                <summary>
                    <span class="section-num"><span class="icon" style="--icon:url('../img/icons/${escapar(info.icono)}.svg')"></span></span>
                    <span class="section-text">
                        <strong>${escapar(info.titulo)}</strong>
                        <span class="muted">${escapar(info.detalle)}</span>
                    </span>
                    <span class="section-count muted">${escapar(plural(s.preguntas.length, 'pregunta', 'preguntas'))}</span>
                    <span class="section-ver">Ver</span>
                </summary>
                <ol class="section-questions">
                    ${s.preguntas.map((q) => `<li>${escapar(q.pregunta)}</li>`).join('')}
                </ol>
            </details>
        </li>`;
    }).join('');
}

function pintarEstado() {
    const hayEnlace = Boolean(briefing);
    const respondido = hayEnlace && briefing.estado === 'completado';

    // Pasos
    el('paso-briefing').className = hayEnlace ? 'done' : 'current';
    el('paso-briefing').firstElementChild.textContent = hayEnlace ? '' : '2';
    el('paso-enlace').className = hayEnlace ? 'current' : '';
    el('paso-texto').textContent = hayEnlace ? 'Paso 3 de 3' : 'Paso 2 de 3';

    // Tarjeta del proyecto
    const badge = el('proy-badge');
    badge.hidden = !hayEnlace;
    badge.textContent = respondido ? 'Respondido' : 'Enlace listo';

    // Contenido: completo antes de generar, resumido después
    const contenidoCard = el('contenido');
    contenidoCard.classList.toggle('compacto', hayEnlace);
    const secciones = contenido.secciones.length;
    el('contenido-titulo').textContent = hayEnlace
        ? `Contenido del briefing · ${plural(secciones, 'sección', 'secciones')} · ${plural(contenido.total_preguntas, 'pregunta', 'preguntas')}`
        : 'Contenido del briefing';
    el('contenido-sub').hidden = hayEnlace;
    el('contenido-tools').hidden = hayEnlace;
    el('secciones').hidden = hayEnlace;
    el('ver-contenido').hidden = !hayEnlace;
    el('ver-contenido').setAttribute('aria-expanded', 'false');
    el('ver-contenido').textContent = 'Ver ▾';

    // Tarjeta del enlace
    el('enlace-estado').hidden = !hayEnlace;
    el('enlace-acciones').hidden = !hayEnlace;
    el('generar').hidden = hayEnlace;
    el('enlace-nota').hidden = !hayEnlace;
    el('enlace-sub').hidden = hayEnlace;
    el('pie-enlace').hidden = !hayEnlace;
    el('enlace-caja').classList.toggle('con-enlace', hayEnlace);

    if (hayEnlace) {
        el('enlace-url').textContent = urlCliente();
        el('enlace-url').classList.remove('muted');
        el('enlace-badge').textContent = respondido ? 'Briefing respondido' : 'Enlace generado';
        el('enlace-badge-texto').textContent = respondido ? '· Tu cliente ya ha contestado' : '· Listo para compartir';
        el('regenerar').disabled = respondido;
        el('copiar').disabled = respondido;
        el('compartir').disabled = respondido;
        el('enlace-nota').textContent = respondido
            ? 'El cliente ya ha respondido, así que el enlace ya no se puede usar ni regenerar.'
            : 'El enlace no caduca. Si lo regeneras, el anterior dejará de funcionar.';
    } else {
        el('enlace-url').textContent = 'Aún no se ha generado ningún enlace';
        el('enlace-url').classList.add('muted');
    }

    // Lateral
    el('lateral-antes').hidden = hayEnlace;
    el('lateral-ejemplo').hidden = hayEnlace;
    el('lateral-despues').hidden = !hayEnlace;
    el('lateral-pasos').hidden = !hayEnlace;
    if (hayEnlace) {
        el('t-creado').textContent = proyecto.fecha_creacion ? formatearFecha(proyecto.fecha_creacion) : '';
        el('t-enlace').textContent = briefing.fechaEnvio ? fechaHora(briefing.fechaEnvio) : '';
        const cliente = el('t-cliente');
        cliente.className = respondido ? 'done' : 'current';
        cliente.firstElementChild.textContent = respondido ? 'Briefing respondido' : 'Esperando al cliente';
        el('t-cliente-texto').textContent = respondido
            ? (briefing.fechaRespuesta ? fechaHora(briefing.fechaRespuesta) : 'Respondido')
            : 'En curso';
    }
}

// Copia al portapapeles (con alternativa para navegadores que no dejan usar la API moderna).
async function copiarTexto(texto) {
    try {
        await navigator.clipboard.writeText(texto);
        return true;
    } catch (err) {
        const campo = document.createElement('textarea');
        campo.value = texto;
        campo.setAttribute('readonly', '');
        campo.style.position = 'fixed';
        campo.style.opacity = '0';
        document.body.appendChild(campo);
        campo.select();
        let copiado = false;
        try { copiado = document.execCommand('copy'); } catch (e) { copiado = false; }
        campo.remove();
        return copiado;
    }
}

// Lee el plan del diseñador (PlanController) y deja en tipoPlan el briefing más completo que incluye.
async function cargarPlan() {
    try {
        const resp = await fetch('../backend/controllers/PlanController.php?action=actual', { credentials: 'same-origin' });
        const datos = await resp.json();
        if (datos.ok) tipoPlan = NIVEL_A_TIPO[datos.plan.nivel_briefing] || 'sencillo';
    } catch (err) {
        tipoPlan = 'sencillo';
    }
}

async function generarEnlace() {
    mostrarError('');
    const boton = el('generar');
    boton.disabled = true;
    boton.classList.add('cargando');
    boton.textContent = 'Generando...';
    try {
        const datos = await llamarBriefing('generar', { cuerpo: { id_proyecto: Number(idProyecto), tipo_briefing: briefing?.tipo_briefing ?? tipoPlan } });
        if (!datos.ok) throw new Error(datos.error || 'No se pudo generar el enlace.');
        // Volvemos a pedir el briefing para tener también las fechas.
        briefing = (await llamarBriefing('enlace', { consulta: `&id_proyecto=${encodeURIComponent(idProyecto)}` })).briefing;
        const proy = await llamarApi('detail', { id: idProyecto });
        if (proy.ok) proyecto = proy.proyecto;
        pintarEstado();
        mostrarAviso('Enlace generado. Ya puedes copiarlo.');
    } catch (err) {
        mostrarError(err.message || 'No se pudo conectar con el servidor.');
    } finally {
        boton.disabled = false;
        boton.classList.remove('cargando');
        boton.textContent = 'Generar enlace';
    }
}

async function regenerarEnlace() {
    el('modal-regenerar').hidden = true;
    mostrarError('');
    try {
        const datos = await llamarBriefing('regenerar', { cuerpo: { id_proyecto: Number(idProyecto) } });
        if (!datos.ok) throw new Error(datos.error || 'No se pudo regenerar el enlace.');
        briefing = (await llamarBriefing('enlace', { consulta: `&id_proyecto=${encodeURIComponent(idProyecto)}` })).briefing;
        pintarEstado();
        mostrarAviso('Enlace regenerado. El anterior ya no funciona.');
    } catch (err) {
        mostrarError(err.message || 'No se pudo conectar con el servidor.');
    }
}

el('generar').addEventListener('click', generarEnlace);

el('copiar').addEventListener('click', async () => {
    mostrarAviso((await copiarTexto(urlCliente())) ? 'Enlace copiado.' : 'No se pudo copiar. Selecciona el enlace y cópialo a mano.');
});

el('compartir').addEventListener('click', async () => {
    const enlace = urlCliente();
    if (navigator.share) {
        try {
            await navigator.share({ title: `Briefing de ${proyecto.nombre_logo}`, url: enlace });
            return;
        } catch (err) {
            if (err.name === 'AbortError') return;
        }
    }
    mostrarAviso((await copiarTexto(enlace)) ? 'Enlace copiado. Pégalo en tu correo o mensaje.' : 'No se pudo copiar el enlace.');
});

el('regenerar').addEventListener('click', () => {
    el('modal-regenerar').hidden = false;
    el('regenerar-no').focus();
});
el('regenerar-no').addEventListener('click', () => { el('modal-regenerar').hidden = true; });
el('regenerar-si').addEventListener('click', regenerarEnlace);
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') el('modal-regenerar').hidden = true;
});

function marcarDetalles(abrir) {
    el('secciones').querySelectorAll('details').forEach((d) => { d.open = abrir; });
}
el('expandir').addEventListener('click', () => marcarDetalles(true));
el('contraer').addEventListener('click', () => marcarDetalles(false));

// Con el enlace ya generado, el contenido se resume en una fila con el botón "Ver".
el('ver-contenido').addEventListener('click', () => {
    const lista = el('secciones');
    lista.hidden = !lista.hidden;
    el('ver-contenido').setAttribute('aria-expanded', String(!lista.hidden));
    el('ver-contenido').textContent = lista.hidden ? 'Ver ▾' : 'Ocultar ▴';
});

async function iniciar() {
    activarSalir();
    if (!(await cargarSesion())) return;

    if (!idProyecto) {
        mostrarError('Falta el proyecto. Vuelve a la lista y elige uno.');
        return;
    }

    // El contenido que se enseña es el del tipo de briefing que tiene el proyecto (si aún no hay enlace, el estándar).
    await cargarPlan();
    const enl = await llamarBriefing('enlace', { consulta: `&id_proyecto=${encodeURIComponent(idProyecto)}` });
    const tipo = enl.briefing?.tipo_briefing ?? tipoPlan;
    const [proy, cont] = await Promise.all([
        llamarApi('detail', { id: idProyecto }),
        llamarBriefing('contenido', { consulta: `&tipo_briefing=${tipo}` }),
    ]);
    if (!proy.ok) {
        mostrarError(proy.error || 'No se encontró el proyecto.');
        el('generar').disabled = true;
        return;
    }
    if (!cont.ok || !enl.ok) {
        mostrarError(cont.error || enl.error || 'No se pudo cargar el briefing.');
        return;
    }
    proyecto = proy.proyecto;
    contenido = cont;
    briefing = enl.briefing;

    pintarProyecto();
    pintarSecciones();
    pintarEstado();

    if (params.get('msg') === 'creado') {
        mostrarAviso('Proyecto creado correctamente.');
        history.replaceState(null, '', `briefing.html?id=${encodeURIComponent(idProyecto)}`);
    }
}

iniciar().catch(() => mostrarError('No se pudo conectar con el servidor.'));
