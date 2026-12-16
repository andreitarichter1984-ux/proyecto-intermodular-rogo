// Pantalla de planes: qué incluye cada plan (Basic, Medium y Premium).
// Los planes salen de la base de datos (PlanController.php) y se marca el plan del usuario.
// Necesita js/comun.js.

const API_PLANES = '../backend/controllers/PlanController.php';

// Lo que añade cada plan, aparte del tipo de briefing (sale de la planificación del lanzamiento).
const EXTRAS = {
    Basic: ['Preguntas esenciales: objetivo, marca, público, estilo y colores', 'Recomendaciones de estilo y paleta', 'Informe PDF con el pie "Generado con ROGO"'],
    Medium: ['Añade personalidad de marca, clientes y diferenciación', 'Recomendaciones más precisas', 'Informe PDF sin la marca de ROGO'],
    Premium: ['Añade tipografía, logotipo, ambiente y referencias visuales', 'Recomendaciones completas', 'Informe PDF sin la marca de ROGO'],
};

function precio(plan) {
    const valor = Number(plan.precio_mensual);
    if (!valor) return '<strong>Gratis</strong>';
    const texto = valor.toLocaleString('es-ES', { minimumFractionDigits: 2 });
    return `<strong>${texto} €</strong><span>/mes</span>`;
}

function textoBriefing(plan) {
    const tipos = plan.briefings_permitidos;
    const lista = tipos.length > 1 ? `${tipos.slice(0, -1).join(', ')} o ${tipos.at(-1)}` : tipos[0];
    return `Briefing ${lista} (hasta ${plan.preguntas_disponibles} preguntas)`;
}

// Días que le quedan a la prueba Premium (0 si no tiene prueba o ya ha terminado).
function diasDePrueba(finPrueba) {
    if (!finPrueba) return 0;
    const fin = new Date(finPrueba.replace(' ', 'T'));
    const dias = Math.ceil((fin - new Date()) / 86400000);
    return dias > 0 ? dias : 0;
}

function textoPrueba(dias) {
    if (!dias) return 'Incluye prueba gratuita';
    if (dias === 1) return 'Prueba activa · queda 1 día';
    return `Prueba activa · quedan ${dias} días`;
}

function pintarPlanes(planes, planUsuario, finPrueba) {
    const prueba = textoPrueba(diasDePrueba(finPrueba));
    document.getElementById('planes').innerHTML = planes.map((plan) => {
        const esActual = plan.nombre === planUsuario;
        const esPremium = plan.nombre === 'Premium';
        const lineas = [textoBriefing(plan), ...(EXTRAS[plan.nombre] ?? [])];

        let etiqueta = '';
        if (esActual) etiqueta = '<span class="badge badge-completado">Tu plan</span>';
        else if (esPremium) etiqueta = '<span class="badge badge-enviado">Recomendado</span>';

        return `
        <article class="plan-box${esPremium ? ' plan-destacado' : ''}${esActual ? ' plan-actual' : ''}">
            <div class="plan-box-head">
                <h2>${escapar(plan.nombre)}</h2>
                ${etiqueta}
            </div>
            <p class="muted">${escapar(plan.descripcion)}</p>
            <p class="plan-precio">${precio(plan)}</p>
            <ul class="plan-lista">
                ${lineas.map((l) => `<li><span class="icon" style="--icon:url('../img/icons/check.svg')"></span>${escapar(l)}</li>`).join('')}
            </ul>
            ${esPremium ? '<p class="plan-prueba"><span class="icon" style="--icon:url(\'../img/icons/estrella.svg\')"></span>' + prueba + '</p>' : ''}
            ${esActual
                ? '<button type="button" class="btn-outline" disabled>Plan actual</button>'
                : '<button type="button" class="btn-primary" disabled title="Próximamente">Elegir plan</button>'}
        </article>`;
    }).join('');
}

function mostrarError(mensaje) {
    const el = document.getElementById('dash-error');
    el.textContent = mensaje;
    el.hidden = false;
}

async function iniciar() {
    const usuario = await cargarSesion();
    if (!usuario) return;

    const respuesta = await fetch(`${API_PLANES}?action=list`, { credentials: 'same-origin' });
    const datos = await respuesta.json();
    if (!datos.ok) {
        mostrarError(datos.error);
        return;
    }
    pintarPlanes(datos.planes, usuario.plan, usuario.fin_prueba);
}

activarSalir();
iniciar().catch(() => mostrarError('No se pudo conectar con el servidor.'));
