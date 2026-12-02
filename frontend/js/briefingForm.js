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

// Devuelve la ruta del SVG de una opción, o null si no tiene icono
function rutaIcono(nombre) {
    if (!nombre) return null;                              // opción sin icono (NULL)
    const archivo = ICONOS_TRADUCIDOS[nombre] ?? nombre;   // si no está en la tabla, se usa tal cual
    return `img/icons/${archivo}.svg`;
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

// Pantalla de invitación
function mostrarInvitacion() {
    const total = cuestionario.preguntas.length;
    const minutos = Math.ceil(total / 2);   // calculamos unos 30 segundos por pregunta
    const saludo = cuestionario.cliente ? `Hola, ${escapar(cuestionario.cliente)}` : 'Hola';

    app.innerHTML = `
        <section class="cliente-card">
            <span class="brand-logo">R</span>
            <h1>${saludo} 👋</h1>
            <p>Tu diseñador te ha preparado un briefing para el proyecto
               <strong>${escapar(cuestionario.proyecto)}</strong>.</p>
            <p class="muted">${total} preguntas · unos ${minutos} minutos · no necesitas crear una cuenta</p>
            <button type="button" class="btn-primary" id="empezar">Empezar</button>
        </section>`;

    document.getElementById('empezar').addEventListener('click', () => {
        indice = 0;
        console.log('Empezar → mostrar la pregunta', indice);   // el paso 3 sustituirá esta línea
    });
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