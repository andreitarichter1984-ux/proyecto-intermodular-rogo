// Pantalla R01: resultados del briefing (resumen, respuestas del cliente e informe en PDF).
// Se abre con resultados.html?id=ID_DEL_PROYECTO. Necesita js/comun.js.

const API_BRIEFINGS = '../backend/controllers/BriefingController.php';
const API_RECOMENDACION = '../backend/controllers/RecommendController.php';

async function pedir(url) {
    const respuesta = await fetch(url);
    return respuesta.json();
}

function idProyecto() {
    return Number(new URLSearchParams(window.location.search).get('id'));
}

// "personalidad y expresión" → "Personalidad y expresión"
function capitalizar(texto) {
    return texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : '';
}

function rutaIcono(nombre) {
    return `../img/icons/${nombre}.svg`;
}

// ---------- Cabecera: datos del proyecto ----------

function pintarProyecto(proyecto, briefing) {
    const nombre = proyecto?.nombre_logo ?? 'Proyecto';
    document.getElementById('miga-proyecto').textContent = nombre;
    document.getElementById('res-nombre').textContent = nombre;
    document.getElementById('res-iniciales').textContent = iniciales(nombre);
    document.getElementById('res-detalle').textContent =
        `Cliente: ${proyecto?.cliente || '—'} · Briefing ${briefing.tipo_briefing}`;
}

// ---------- Pestaña Resumen ----------

function pintarResumen(datos) {
    if (!datos.ok) {
        document.getElementById('res-direccion').textContent = datos.error;
        return;
    }
    const rec = datos.recomendacion;

    // enfoqueConceptual trae varias frases separadas por saltos de línea (\n):
    // la 1ª es el enfoque y la dirección creativa; las demás, el "por qué" de cada recomendación.
    const lineas = (rec.enfoqueConceptual ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
    const primera = (lineas[0] ?? '').replace(/^Enfoque conceptual:\s*/i, '');
    const [enfoque, ...resto] = primera.split(':');
    const direccion = resto.join(':').trim() || primera;

    const tarjetas = [
        { icono: 'estrella', titulo: 'Estilo visual', valor: rec.estiloVisual },
        { icono: 'texto', titulo: 'Tipografía', valor: rec.tipografia },
        { icono: 'sol', titulo: 'Paleta de colores', valor: rec.paletaColores },
        { icono: 'rayo', titulo: 'Enfoque', valor: capitalizar(enfoque.trim()) },
    ];

    document.getElementById('res-tarjetas').innerHTML = tarjetas.map((t) => `
        <article class="res-tarjeta">
            <span class="opcion-icono res-icono"><span class="icon" style="--icon:url('${rutaIcono(t.icono)}')"></span></span>
            <h3>${escapar(t.titulo)}</h3>
            <p class="muted">${escapar(t.valor || '—')}</p>
        </article>`).join('');

    document.getElementById('res-direccion').textContent = capitalizar(direccion);
    document.getElementById('res-porque').innerHTML =
        lineas.slice(1).map((l) => `<li>${escapar(l)}</li>`).join('');
}
// ---------- Pestaña Colores (Figma R02) ----------

// "Tonos pastel (alternativa: tonos cálidos)" → "Tonos pastel"
function nombreBase(valor) {
    return (valor ?? '').split(' (')[0].trim();
}

// Una tarjeta por color: muestra, nombre, código hex y palabras clave
function tarjetasColor(colores) {
    return colores.map((c) => `
        <article class="res-color">
            <span class="res-color-muestra" style="background: ${c.hex}"></span>
            <strong>${escapar(c.nombre)}</strong>
            <span class="muted">${c.hex}</span>
            <span class="muted">${escapar(c.claves)}</span>
        </article>`).join('');
}

function pintarColores(rec) {
    const nombre = nombreBase(rec.paletaColores);
    const paleta = CATALOGO_PALETAS[nombre];
    const panel = document.getElementById('tab-colores');

    if (!paleta) {
        panel.innerHTML = `
            <h2>Paleta de colores</h2>
            <p class="muted">Todavía no hay una paleta recomendada para este briefing.</p>`;
        return;
    }

    panel.innerHTML = `
        <h2>Paleta de colores recomendada: ${escapar(nombre)}</h2>
        <p class="muted">Colores sugeridos según las respuestas del cliente.</p>

        <h3 class="res-subtitulo">Paleta principal</h3>
        <div class="res-colores">${tarjetasColor(paleta.principal)}</div>

        <h3 class="res-subtitulo">Paleta secundaria</h3>
        <div class="res-colores">${tarjetasColor(paleta.secundaria)}</div>

        <div class="res-direccion">
            <h3>Recomendación de uso</h3>
            <p>${escapar(paleta.uso)}</p>
        </div>`;
}
// ---------- Pestaña Tipografía (Figma R04) ----------

function pintarTipografia(rec, proyecto) {
    const nombre = nombreBase(rec.tipografia);
    const tipo = CATALOGO_TIPOGRAFIAS[nombre];
    const panel = document.getElementById('tab-tipografia');

    if (!tipo) {
        panel.innerHTML = `
            <h2>Tipografía</h2>
            <p class="muted">Todavía no hay una tipografía recomendada para este briefing.</p>`;
        return;
    }

    // Una tarjeta por combinación: "Aa", nombres, rasgos y el nombre del proyecto escrito con esas fuentes
    const tarjetas = tipo.combinaciones.map((c) => `
        <article class="res-tipo">
            <span class="res-tipo-aa" style="font-family: '${c.titulo}'">Aa</span>
            <strong class="res-tipo-nombre">${c.titulo} + ${c.texto}</strong>
            <ul class="res-tipo-rasgos">
                ${c.rasgos.map((r) => `<li>${escapar(r)}</li>`).join('')}
            </ul>
            <div class="res-tipo-muestra">
                <strong style="font-family: '${c.titulo}'">${escapar(proyecto)}</strong>
                <span style="font-family: '${c.texto}'">Así podría verse el texto de tu marca</span>
            </div>
        </article>`).join('');

    panel.innerHTML = `
        <h2>Tipografía recomendada: ${escapar(nombre)}</h2>
        <p class="muted">Fuentes sugeridas según el estilo de marca y las preferencias del cliente.</p>

        <h3 class="res-subtitulo">Combinaciones tipográficas sugeridas</h3>
        <div class="res-tipos">${tarjetas}</div>

        <div class="res-direccion">
            <h3>Orientación</h3>
            <p>${escapar(tipo.orientacion)}</p>
        </div>`;
}
// ---------- Pestaña Formas e iconos (Figma R05) ----------

function pintarFormas(rec) {
    const nombre = nombreBase(rec.estiloVisual);
    const estilo = CATALOGO_FORMAS[nombre];
    const panel = document.getElementById('tab-formas');

    if (!estilo) {
        panel.innerHTML = `
            <h2>Formas e iconos</h2>
            <p class="muted">Todavía no hay un estilo visual recomendado para este briefing.</p>`;
        return;
    }

    // Las figuras se pintan con los colores de la paleta recomendada (si hay)
    const paleta = CATALOGO_PALETAS[nombreBase(rec.paletaColores)];
    const colores = paleta
        ? [paleta.principal[0].hex, paleta.principal[1].hex, paleta.principal[3].hex]
        : ['var(--primary)'];

    const tarjetas = estilo.formas.map((f) => `
        <article class="res-forma">
            <div class="res-forma-dibujo">
                ${f.piezas.map((p, i) => `<span class="forma forma-${p}" style="--c: ${colores[i % colores.length]}"></span>`).join('')}
            </div>
            <strong>${escapar(f.nombre)}</strong>
            <ul class="res-tipo-rasgos">
                ${f.rasgos.map((r) => `<li>${escapar(r)}</li>`).join('')}
            </ul>
        </article>`).join('');

    const iconos = estilo.iconos.map((i) => `
        <span class="res-icono-sugerido"><span class="icon" style="--icon: url('${rutaIcono(i)}')"></span></span>`).join('');

    panel.innerHTML = `
        <h2>Formas, iconos y elementos gráficos</h2>
        <p class="muted">Elementos visuales recomendados para un estilo ${escapar(nombre.toLowerCase())}.</p>

        <h3 class="res-subtitulo">Formas sugeridas</h3>
        <div class="res-formas">${tarjetas}</div>

        <h3 class="res-subtitulo">Iconos sugeridos</h3>
        <div class="res-iconos">${iconos}</div>

        <div class="res-direccion">
            <h3>Criterio de diseño</h3>
            <p>${escapar(estilo.criterio)}</p>
        </div>`;
}

// ---------- Pestaña Estilo visual (Figma R03) ----------

// Foto encima del moodboard. Si no carga (sin internet o enlace roto), se borra sola
// y debajo se ve el moodboard de colores.
function foto(url, texto) {
    return url
        ? `<img class="res-foto" src="${escapar(url)}" alt="${escapar(texto)}" loading="lazy" onerror="this.remove()">`
        : '';
}

function pintarEstilo(rec) {
    const nombre = nombreBase(rec.estiloVisual);
    const estilos = CATALOGO_ESTILOS[nombre];
    const panel = document.getElementById('tab-estilo');

    if (!estilos) {
        panel.innerHTML = `
            <h2>Estilo visual</h2>
            <p class="muted">Todavía no hay un estilo visual recomendado para este briefing.</p>`;
        return;
    }

    // Los 10 colores de la paleta recomendada (principal + secundaria), o el morado de la app si no hay
    const paleta = CATALOGO_PALETAS[nombreBase(rec.paletaColores)];
    const colores = paleta
        ? [...paleta.principal, ...paleta.secundaria].map((c) => c.hex)
        : ['var(--primary)', 'var(--primary-soft)', 'var(--border)'];
    const color = (i) => colores[i % colores.length];

    // Cada tarjeta: mini moodboard con la paleta y, encima, la foto (si la hay)
    const tarjetas = estilos.map((e, i) => `
        <article class="res-estilo">
            <div class="res-mood">
                <span style="background: ${color(i)}"></span>
                <span style="background: ${color(i + 1)}"></span>
                <span style="background: ${color(i + 3)}"></span>
                ${foto(e.imagen, e.nombre)}
            </div>
            <strong>${escapar(e.nombre)}</strong>
            <span class="muted">✓ ${escapar(e.claves)}</span>
        </article>`).join('');

    // Referencias: degradado de la paleta con un icono y, encima, la foto (si la hay)
    const iconos = CATALOGO_FORMAS[nombre]?.iconos ?? [];
    const fotos = CATALOGO_REFERENCIAS[nombre] ?? [];
    const referencias = iconos.slice(0, 6).map((icono, i) => `
        <div class="res-referencia" style="background: linear-gradient(135deg, ${color(i)}, ${color(i + 5)})">
            <span class="res-icono-sugerido"><span class="icon" style="--icon: url('${rutaIcono(icono)}')"></span></span>
            ${foto(fotos[i], `Referencia visual ${i + 1}`)}
        </div>`).join('');

    panel.innerHTML = `
        <h2>Estilo visual recomendado: ${escapar(nombre)}</h2>
        <p class="muted">Dirección estética sugerida según las respuestas del cliente.</p>

        <h3 class="res-subtitulo">Estilos que mejor se ajustan</h3>
        <div class="res-estilos">${tarjetas}</div>

        <h3 class="res-subtitulo">Referencias visuales</h3>
        <div class="res-referencias">${referencias}</div>
        <p class="muted res-nota">Referencias de inspiración inicial, no una propuesta final de identidad. Fotos: Unsplash.</p>`;
}

// ---------- Panel "Ver respuestas" ----------

function textoRespuesta(r) {
    const partes = [...(r?.opciones ?? []), r?.texto].filter(Boolean);
    return partes.length ? partes.join(' · ') : 'Sin respuesta';
}

function pintarRespuestas(secciones, respuestas) {
    const porPregunta = new Map(respuestas.map((r) => [r.id_pregunta, r]));

    document.getElementById('lista-respuestas').innerHTML = secciones.map((s) => `
        <div class="res-seccion">
            <p class="res-seccion-titulo">${escapar(s.seccion)}</p>
            ${s.preguntas.map((p) => `
                <div class="res-item">
                    <p class="res-pregunta">${escapar(p.pregunta)}</p>
                    <p class="res-valor">${escapar(textoRespuesta(porPregunta.get(p.id)))}</p>
                </div>`).join('')}
        </div>`).join('');
}

function abrirPanel() {
    document.getElementById('drawer-fondo').hidden = false;
    document.getElementById('drawer').hidden = false;
}

function cerrarPanel() {
    document.getElementById('drawer-fondo').hidden = true;
    document.getElementById('drawer').hidden = true;
}

// ---------- Pestañas ----------

function cambiarPestana(nombre) {
    document.querySelectorAll('.res-tab[data-tab]').forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.tab === nombre);
    });
    // Enseñar solo el panel de la pestaña elegida (id = "tab-" + nombre) y esconder los demás
    document.querySelectorAll('.res-panel').forEach((panel) => {
        panel.hidden = panel.id !== `tab-${nombre}`;
    });
    // "Sección X de 6" y la barrita de progreso
    const todas = [...document.querySelectorAll('.res-tab')];
    const numero = todas.findIndex((tab) => tab.dataset.tab === nombre) + 1;
    document.getElementById('res-progreso-texto').textContent = `Sección ${numero} de ${todas.length}`;
    document.getElementById('res-barra').style.width = `${(numero / todas.length) * 100}%`;

    // Botones Atrás / Siguiente: escondidos en la primera y en la última sección
    document.getElementById('res-atras').hidden = numero === 1;
    document.getElementById('res-siguiente').hidden = numero === todas.length;
}

// ---------- Eventos ----------

document.querySelector('.res-tabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.res-tab[data-tab]');
    if (tab) cambiarPestana(tab.dataset.tab);
});

document.getElementById('ver-respuestas').addEventListener('click', abrirPanel);
document.getElementById('drawer-cerrar').addEventListener('click', cerrarPanel);
document.getElementById('drawer-fondo').addEventListener('click', cerrarPanel);
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarPanel();
});

// Atrás / Siguiente: van a la pestaña de al lado (paso = -1 o +1)
function moverPestana(paso) {
    const todas = [...document.querySelectorAll('.res-tab')];
    const actual = todas.findIndex((tab) => tab.classList.contains('active'));
    const destino = todas[actual + paso];
    if (destino) {
        cambiarPestana(destino.dataset.tab);
        document.querySelector('.res-tabs').scrollIntoView({ behavior: 'smooth' });
    }
}

document.getElementById('res-atras').addEventListener('click', () => moverPestana(-1));
document.getElementById('res-siguiente').addEventListener('click', () => moverPestana(1));

// Al abrir la página, marcar la pestaña Resumen (sección 1)
cambiarPestana('resumen');

function mostrarError(mensaje) {
    const el = document.getElementById('dash-error');
    el.textContent = mensaje;
    el.hidden = false;
}

async function iniciar() {
    activarSalir();
    if (!(await cargarSesion())) return;

    const id = idProyecto();
    if (!id) {
        mostrarError('Falta el proyecto. Abre los resultados desde la pantalla Briefings.');
        return;
    }

        // Enlace del botón "Descargar informe en PDF" (lo genera ExportController con Dompdf)
    document.getElementById('btn-pdf').href =
        `../backend/controllers/ExportController.php?action=pdf&id_proyecto=${id}`;

    // 1) El proyecto (de la lista de briefings) y las respuestas, a la vez
    const [lista, resp] = await Promise.all([
        pedir(`${API_BRIEFINGS}?action=list`),
        pedir(`${API_BRIEFINGS}?action=respuestas&id_proyecto=${id}`),
    ]);
    if (!resp.ok) {
        mostrarError(resp.error);
        return;
    }
    const proyecto = lista.ok ? lista.briefings.find((b) => Number(b.id_proyecto) === id) : null;
    pintarProyecto(proyecto, resp.briefing);

    // 2) Las preguntas (para los títulos) y la recomendación, a la vez
    const [contenido, recomendacion] = await Promise.all([
        pedir(`${API_BRIEFINGS}?action=contenido&tipo_briefing=${encodeURIComponent(resp.briefing.tipo_briefing)}`),
        pedir(`${API_RECOMENDACION}?action=obtener&id_briefing=${resp.briefing.id}`),
    ]);
    pintarRespuestas(contenido.ok ? contenido.secciones : [], resp.respuestas);
    pintarResumen(recomendacion);
    if (recomendacion.ok) {
        pintarColores(recomendacion.recomendacion);
        pintarTipografia(recomendacion.recomendacion, proyecto?.nombre_logo ?? 'Tu marca');
        pintarFormas(recomendacion.recomendacion);
        pintarEstilo(recomendacion.recomendacion);
    }
}

iniciar().catch((error) => {
    console.error(error);   // el error real, para depurar en la Consola
    mostrarError('No se pudo conectar con el servidor.');
});