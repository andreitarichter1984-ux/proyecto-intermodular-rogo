// Pantalla del cliente: invitación, preguntas del briefing y confirmación.
// Se abre con briefing-cliente.html?t=TOKEN (el enlace lo genera briefing.js). No necesita sesión.

const API_BRIEFING = '../backend/controllers/BriefingController.php';

// Leer el token de la URL: briefing-cliente.html?t=XXXX
const params = new URLSearchParams(window.location.search);
const token = params.get('t');

// Contenedor donde se pinta cada pantalla
const app = document.getElementById('briefing-app');

// Estado del formulario
let cuestionario = null;   // lo que devuelve el backend (proyecto, cliente, preguntas…)
let indice = 0;            // pregunta que se está mostrando (0 = la primera)
const respuestas = {};     // respuestas del cliente, por id de pregunta: { opciones: [ids], texto: '' }

// Algunos iconos están en inglés en la base de datos (nombres de Lucide),
// pero los archivos de img/icons tienen nombre en español.
const ICONOS_TRADUCIDOS = {
    'link': 'enlace',
    'package': 'packaging',
    'pencil': 'lapiz',
    'plus': 'mas',
    'refresh-cw': 'rediseno',
    'share-2': 'compartir',
    'star': 'estrella',
};

// Devuelve la ruta completa (absoluta) del SVG de una opción, o null si no tiene icono
function rutaIcono(nombre) {
    if (!nombre) return null;                              // opción sin icono (NULL)
    const archivo = ICONOS_TRADUCIDOS[nombre] ?? nombre;   // si no está en la tabla, se usa tal cual
    return new URL(`img/icons/${archivo}.svg`, window.location.href).href;
}

// Evita que un texto de la base de datos se interprete como HTML
function escapar(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}

// Pantalla de error (enlace no válido, sin conexión…)
function mostrarError(mensaje) {
    app.innerHTML = `
        <section class="cliente-card">
            <h1>No se puede abrir el briefing</h1>
            <p class="muted">${escapar(mensaje)}</p>
        </section>`;
}

// Pantalla de invitación (Figma B00)
function mostrarInvitacion() {
    const total = cuestionario.preguntas.length;
    const minutos = Math.ceil(total / 2);   // calculamos unos 30 segundos por pregunta

    app.innerHTML = `
        <section class="cliente-card invitacion">
            <span class="confirmacion-icono invitacion-icono"><span class="icon" style="--icon: url('${rutaIcono('enviar')}')"></span></span>
            <h1>Tu diseñador te ha invitado a responder un breve briefing</h1>
            <p class="muted invitacion-proyecto">Para el proyecto «${escapar(cuestionario.proyecto)}»</p>
            <p class="invitacion-texto">Tus respuestas ayudarán al equipo de diseño a entender mejor tu marca. No necesitas conocimientos de diseño: elige la opción que más se parezca a lo que imaginas.</p>
            <p class="invitacion-pastilla"><span class="icon" style="--icon: url('${rutaIcono('reloj')}')"></span>${total} preguntas · unos ${minutos} minutos</p>
            <button type="button" class="btn-primary invitacion-boton" id="empezar">Comenzar →</button>
        </section>`;

    document.getElementById('empezar').addEventListener('click', () => {
        indice = 0;
        mostrarPregunta();
    });
}

// Muestras de la B13 (colores) y la B15 (tipografías): en la base de datos estas opciones no tienen icono.
// La clave es el id de la opción en la tabla opciones_pregunta.
const MUESTRAS_COLOR = {
    59: ['#6B8F4E', '#A7B48F', '#D2B48C'],   // Tonos naturales
    60: ['#F2C14E', '#EF8B3C', '#E0483E'],   // Tonos cálidos
    61: ['#6EC1E4', '#3B82F6', '#6D5BD0'],   // Tonos fríos
    62: ['#F7C5D5', '#D9C9F2', '#A8E6D8'],   // Tonos pastel
    63: ['#4338CA', '#F59E0B', '#EF4444'],   // Contraste y energía
    64: ['#111827', '#9CA3AF', '#FFFFFF'],   // Blanco y negro
};

const FUENTES_AA = {
    70: "'Poppins', sans-serif",            // Moderna
    71: "'Playfair Display', serif",        // Elegante
    72: "'Righteous', sans-serif",          // Creativa
    73: "'Libre Baskerville', serif",       // Clásica
    74: "'Inter', sans-serif",              // Minimalista
    75: "'Dancing Script', cursive",        // Manuscrita
};

// Lo que va arriba de la tarjeta: muestras de color, "Aa" o el icono de siempre
function dibujoOpcion(opcion) {
    if (MUESTRAS_COLOR[opcion.id]) {
        const cuadros = MUESTRAS_COLOR[opcion.id]
            .map(color => `<span style="background: ${color}"></span>`)
            .join('');
        return `<span class="opcion-colores">${cuadros}</span>`;
    }
    if (FUENTES_AA[opcion.id]) {
        return `<span class="opcion-aa" style="font-family: ${FUENTES_AA[opcion.id]}">Aa</span>`;
    }
    const icono = rutaIcono(opcion.icono);
    return icono ? `<span class="opcion-icono"><span class="icon" style="--icon: url('${icono}')"></span></span>` : '';
}

// Una tarjeta de opción. El <label> envuelve al input: pulsar en cualquier parte de la tarjeta la marca.
function pintarOpcion(opcion, tipoInput, guardada) {
    const marcada = guardada.opciones.includes(opcion.id) ? 'checked' : '';
    // quitamos la nota interna "(Aa en una …)" de las descripciones de tipografía
    const descripcion = (opcion.descripcion ?? '').replace(/\s*\(Aa en[^)]*\)/, '');
    // en la B15 el nombre de la opción también va con su tipo de letra
    const fuente = FUENTES_AA[opcion.id] ? ` style="font-family: ${FUENTES_AA[opcion.id]}"` : '';

    return `
        <label class="opcion-card">
            <input type="${tipoInput}" name="opcion" value="${opcion.id}"
                   data-personalizada="${opcion.personalizada}" ${marcada}>
            ${dibujoOpcion(opcion)}
            <span class="opcion-texto"${fuente}>${escapar(opcion.texto)}</span>
            ${descripcion ? `<span class="opcion-desc muted">${escapar(descripcion)}</span>` : ''}
        </label>`;
}

// Las descripciones de los campos vienen como "Campo de texto. Ejemplo: …":
// nos quedamos solo con el ejemplo para usarlo de placeholder
function limpiarEjemplo(descripcion) {
    return (descripcion ?? '').replace(/^Campo de texto\.\s*(Ejemplo:\s*)?/i, '');
}

// Al marcar "No tengo…", se desactivan los campos de texto de la pregunta
function actualizarNinguna(evento) {
    const marcada = evento.target.checked;
    app.querySelectorAll('.campo-texto').forEach(campo => {
        campo.disabled = marcada;
    });
}

// Barra de pasos de arriba (Figma B02): un círculo por cada sección del briefing
function pintarPasos(secciones, pasoActual) {
    const pasos = secciones.map((nombre, i) => {
        let estado = '';
        if (i < pasoActual) estado = 'done';        // secciones ya terminadas
        if (i === pasoActual) estado = 'current';   // la sección en la que está

        return `
            <li class="${estado}">
                ${i === pasoActual ? `<span class="pasos-etiqueta">${escapar(nombre)}</span>` : ''}
                <span class="step-dot">${i < pasoActual ? '' : i + 1}</span>
                <span class="paso-nombre">${escapar(nombre)}</span>
            </li>`;
    });
    return `<ol class="pasos-cliente">${pasos.join('')}</ol>`;
}

// Pantalla de una pregunta
function mostrarPregunta() {
    const pregunta = cuestionario.preguntas[indice];
    const total = cuestionario.preguntas.length;
    const guardada = respuestas[pregunta.id] ?? { opciones: [], texto: '', campos: [] };
    // Secciones del briefing, en orden y sin repetir (salen de la columna "seccion" de cada pregunta)
    const secciones = [...new Set(cuestionario.preguntas.map(p => p.seccion))];
    const pasoActual = secciones.indexOf(pregunta.seccion);
    // El tipo de pregunta lo decide la base de datos (columna tipo_respuesta), no el código
    const esTexto = pregunta.tipo_respuesta === 'texto';
    const esMultiple = pregunta.tipo_respuesta === 'multiple';
    const tipoInput = esMultiple ? 'checkbox' : 'radio';

    let cuerpo;

    if (!esTexto) {
        // Tarjetas de opciones (+ cuadro de texto si se marca "Ninguna de estas opciones")
        const personalizadaMarcada = pregunta.opciones.some(
            op => op.personalizada && guardada.opciones.includes(op.id)
        );
        cuerpo = `
            <div class="opciones">
                ${pregunta.opciones.map(op => pintarOpcion(op, tipoInput, guardada)).join('')}
            </div>
            <textarea id="texto-libre" class="respuesta-texto" rows="4" maxlength="1000"
                placeholder="Escribe tu propia respuesta…"
                ${personalizadaMarcada ? '' : 'hidden'}>${escapar(guardada.texto)}</textarea>`;

    } else if (pregunta.opciones.some(op => !op.personalizada)) {
        // Pregunta de texto con varios campos (ej.: marcas de referencia 1, 2 y 3)
        const campos = pregunta.opciones.filter(op => !op.personalizada);
        const ninguna = pregunta.opciones.find(op => op.personalizada);
        const ningunaMarcada = ninguna && guardada.opciones.includes(ninguna.id);

        cuerpo = `
            <div class="campos-texto">
                ${campos.map((op, i) => `
                    <label class="campo">
                        <span class="campo-etiqueta">${escapar(op.texto)}</span>
                        <input type="text" class="campo-texto" maxlength="300"
                               data-etiqueta="${escapar(op.texto)}"
                               placeholder="${escapar(limpiarEjemplo(op.descripcion))}"
                               value="${escapar(guardada.campos?.[i] ?? '')}"
                               ${ningunaMarcada ? 'disabled' : ''}>
                    </label>`).join('')}
            </div>
            ${ninguna ? `
                <label class="opcion-ninguna">
                    <input type="checkbox" name="opcion" value="${ninguna.id}" ${ningunaMarcada ? 'checked' : ''}>
                    ${escapar(ninguna.texto)}
                </label>` : ''}`;

    } else {
        // Pregunta de texto libre sin campos definidos: un solo cuadro de texto
        cuerpo = `
            <textarea id="texto-libre" class="respuesta-texto" rows="4" maxlength="1000"
                placeholder="Escribe tu respuesta…">${escapar(guardada.texto)}</textarea>`;
    }

    app.innerHTML = `
        <section class="cliente-card pregunta">
            ${pintarPasos(secciones, pasoActual)}            
            <h1>${escapar(pregunta.pregunta)}</h1>
            <div class="pregunta-subtitulo">
                <p class="muted">${escapar(pregunta.descripcion)}</p>
                ${esTexto ? '' : `<span class="pista">${esMultiple ? 'Puedes elegir varias' : 'Elige una opción'}</span>`}
            </div>

            ${cuerpo}

            <p class="form-error" id="error-pregunta" role="alert" hidden></p>

            <div class="pregunta-acciones">
                ${indice > 0 ? '<button type="button" class="btn-outline" id="anterior">← Atrás</button>' : ''}
                <div class="siguiente-grupo">
                    <p class="siguiente-aviso muted" id="aviso-siguiente" hidden>Elige una opción para continuar</p>
                    <button type="button" class="btn-primary" id="siguiente">
                        ${indice === total - 1 ? 'Enviar respuestas' : 'Siguiente →'}
                    </button>
                </div>
            </div>       
            </section>`;

    document.getElementById('cabecera-progreso').textContent = `Pregunta ${indice + 1} de ${total}`;


    // Esconder el aviso de error en cuanto el cliente elige o escribe algo
    const seccion = app.querySelector('.pregunta');
    seccion.addEventListener('change', ocultarError);
    seccion.addEventListener('input', ocultarError);

    // Eventos según el tipo de pregunta
    if (!esTexto) {
        app.querySelectorAll('input[name="opcion"]').forEach(input => {
            input.addEventListener('change', actualizarTextoLibre);
        });
    } else {
        const casilla = app.querySelector('.opcion-ninguna input');
        if (casilla) casilla.addEventListener('change', actualizarNinguna);
    }

    document.getElementById('siguiente').addEventListener('click', irSiguiente);
    if (indice > 0) {
        document.getElementById('anterior').addEventListener('click', irAnterior);
    }

    // "Siguiente" en gris hasta que se elija una opción (Figma B02)
    seccion.addEventListener('change', actualizarSiguiente);
    actualizarSiguiente();
}

// Activa o desactiva "Siguiente" según si hay alguna opción marcada
function actualizarSiguiente() {
    const pregunta = cuestionario.preguntas[indice];
    if (pregunta.tipo_respuesta === 'texto') return;   // las preguntas de texto son opcionales

    const hayMarcada = app.querySelector('input[name="opcion"]:checked') !== null;
    document.getElementById('siguiente').disabled = !hayMarcada;
    document.getElementById('aviso-siguiente').hidden = hayMarcada;
}

// Esconde el aviso de error en cuanto el cliente elige o escribe algo
function ocultarError() {
    document.getElementById('error-pregunta').hidden = true;
}

// Muestra el cuadro de texto solo si está marcada la opción personalizada
function actualizarTextoLibre() {
    const campo = document.getElementById('texto-libre');
    const marcada = app.querySelector('input[data-personalizada="true"]:checked');
    campo.hidden = !marcada;
    if (marcada) campo.focus();
}

// Lee lo que el cliente ha marcado o escrito en la pregunta actual
function leerRespuesta() {
    const marcadas = [...app.querySelectorAll('input[name="opcion"]:checked')]
        .map(input => Number(input.value));

    // Pregunta con varios campos: se juntan en un solo texto, que es lo que guarda el backend
    const campos = [...app.querySelectorAll('.campo-texto')];
    if (campos.length > 0) {
        const texto = marcadas.length > 0 ? '' : campos
            .filter(campo => campo.value.trim() !== '')
            .map(campo => `${campo.dataset.etiqueta}: ${campo.value.trim()}`)
            .join('\n');
        return { opciones: marcadas, texto, campos: campos.map(campo => campo.value) };
    }

    const campo = document.getElementById('texto-libre');
    const texto = campo.hidden ? '' : campo.value.trim();
    return { opciones: marcadas, texto };
}

// Devuelve un mensaje de error, o '' si la respuesta es válida
function validarRespuesta(pregunta, respuesta) {
    if (pregunta.tipo_respuesta === 'texto') {
        return '';   // las preguntas de texto libre son opcionales
    }
    if (respuesta.opciones.length === 0) {
        return 'Elige una opción para continuar.';
    }
    const campo = document.getElementById('texto-libre');
    if (!campo.hidden && !respuesta.texto) {
        return 'Escribe tu propia respuesta o elige otra opción.';
    }
    return '';
}

function irSiguiente() {
    const pregunta = cuestionario.preguntas[indice];
    const respuesta = leerRespuesta();
    const error = validarRespuesta(pregunta, respuesta);

    if (error) {
        const aviso = document.getElementById('error-pregunta');
        aviso.textContent = error;
        aviso.hidden = false;
        return;
    }
    respuestas[pregunta.id] = respuesta;

    if (indice < cuestionario.preguntas.length - 1) {
        indice++;
        mostrarPregunta();
        window.scrollTo(0, 0);   // en el móvil, volver arriba al cambiar de pregunta
    } else {
        enviarRespuestas();
    }
}

function irAnterior() {
    // guardar lo marcado (aunque esté incompleto) para no perderlo al volver
    respuestas[cuestionario.preguntas[indice].id] = leerRespuesta();
    indice--;
    mostrarPregunta();
}

// Envía todas las respuestas al backend (acción "responder")
async function enviarRespuestas() {
    const boton = document.getElementById('siguiente');
    const aviso = document.getElementById('error-pregunta');
    boton.disabled = true;               // evita que se envíe dos veces con doble clic
    boton.textContent = 'Enviando…';

    // El backend espera una lista: [{ id_pregunta, opciones: [ids], texto }]
    const lista = Object.entries(respuestas).map(([idPregunta, r]) => ({
        id_pregunta: Number(idPregunta),
        opciones: r.opciones,
        texto: r.texto,
    }));

    try {
        const res = await fetch(`${API_BRIEFING}?action=responder`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token, respuestas: lista }),
        });
        const datos = await res.json();

        if (!datos.ok) {
            aviso.textContent = datos.error;   // ej.: "Este briefing ya se ha enviado."
            aviso.hidden = false;
            boton.disabled = false;
            boton.textContent = 'Enviar respuestas';
            return;
        }
        mostrarConfirmacion();
    } catch (e) {
        aviso.textContent = 'No se han podido enviar las respuestas. Comprueba tu conexión e inténtalo de nuevo.';
        aviso.hidden = false;
        boton.disabled = false;
        boton.textContent = 'Enviar respuestas';
    }
}

// Pantalla de confirmación
function mostrarConfirmacion() {
    document.getElementById('cabecera-progreso').textContent = '';
    app.innerHTML = `
            <section class="cliente-card confirmacion">
            <span class="confirmacion-icono"><span class="icon" style="--icon: url('${rutaIcono('check')}')"></span></span>
            <h1>¡Gracias! Hemos recibido tus respuestas</h1>
            <p class="muted">Tu diseñador revisará la información y la usará para crear la propuesta de <strong>${escapar(cuestionario.proyecto)}</strong>.</p>
            <div class="pasos-siguientes">
                <p class="pasos-titulo">¿Qué pasa ahora?</p>
                <ol>
                    <li><span class="paso-num">1</span>Tu diseñador revisa tus respuestas.</li>
                    <li><span class="paso-num">2</span>Prepara las recomendaciones de diseño.</li>
                    <li><span class="paso-num">3</span>Se pondrá en contacto contigo con la propuesta.</li>
                </ol>
            </div>
            <p class="muted confirmacion-pie">Ya puedes cerrar esta ventana.</p>
        </section>`;
    window.scrollTo(0, 0);
}

// Pedir las preguntas al backend y decidir qué pantalla mostrar
async function cargarCuestionario() {
    if (!token) {
        mostrarError('Falta el código del enlace. Pide a tu diseñador que te lo vuelva a enviar.');
        return;
    }
    try {
        const respuesta = await fetch(`${API_BRIEFING}?action=cuestionario&token=${encodeURIComponent(token)}`);
        const datos = await respuesta.json();

        if (!datos.ok) {
            mostrarError(datos.error);   // ej.: "Este enlace no es válido o ha caducado."
            return;
        }
        if (datos.completado) {
            mostrarError('Este briefing ya se ha enviado. ¡Gracias!');
            return;
        }
        cuestionario = datos;
        mostrarInvitacion();
    } catch (e) {
        mostrarError('No se ha podido cargar el briefing. Comprueba tu conexión e inténtalo de nuevo.');
    }
}

cargarCuestionario();