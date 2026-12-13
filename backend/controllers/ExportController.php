<?php
/**
 * Exporta a PDF el briefing y las recomendaciones de un proyecto.
 * GET ExportController.php?action=pdf&id_proyecto=N
 */

session_start();

function responderErrorPdf(int $codigo, string $mensaje): void
{
    http_response_code($codigo);
    header('Content-Type: text/plain; charset=utf-8');
    echo $mensaje;
    exit;
}

if (empty($_SESSION['usuario_id'])) {
    responderErrorPdf(401, 'Debes iniciar sesión para descargar el PDF.');
}

$idProyecto = filter_input(INPUT_GET, 'id_proyecto', FILTER_VALIDATE_INT);
if (!$idProyecto || $idProyecto < 1) {
    responderErrorPdf(400, 'El identificador del proyecto no es válido.');
}

$raizProyecto = dirname(__DIR__, 2);
$autoload = $raizProyecto . '/vendor/autoload.php';
if (!is_file($autoload)) {
    responderErrorPdf(500, 'No se encuentra vendor/autoload.php. Ejecuta composer install en la raíz de ROGO.');
}
require_once $autoload;
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/planes.php';
require_once __DIR__ . '/../includes/proyectos.php';
require_once __DIR__ . '/RecommendEngine.php';

use Dompdf\Dompdf;
use Dompdf\Options;

try {
    $pdo = getConnection();
    $usuarioId = (int) $_SESSION['usuario_id'];

    // Confirmar que la cuenta existe y sigue activa.
    $stmtUsuario = $pdo->prepare('SELECT rol FROM usuario WHERE id = ? AND activo = 1 LIMIT 1');
    $stmtUsuario->execute([$usuarioId]);
    $usuario = $stmtUsuario->fetch(PDO::FETCH_ASSOC);
    if (!$usuario) {
        responderErrorPdf(401, 'La cuenta no existe o está inactiva.');
    }

    // Se conserva exactamente el criterio de acceso de BriefingController.
    $condicionAcceso = ($usuario['rol'] === 'disenador') ? 'id_disenador = ?' : 'id_usuario = ?';
    proyectoDelUsuario($pdo, (int) $idProyecto, $usuarioId, $condicionAcceso);

    // Datos del proyecto y del cliente.
    $stmt = $pdo->prepare(
        'SELECT p.id, p.nombre_logo, p.descripcion, p.colores, p.sector, p.estilo,
                p.referencias, p.fecha_creacion,
                c.nombre AS cliente_nombre, c.email AS cliente_email,
                c.telefono AS cliente_telefono, c.empresa AS cliente_empresa
         FROM proyecto p
         LEFT JOIN cliente c ON c.id = p.id_cliente
         WHERE p.id = ? LIMIT 1'
    );
    $stmt->execute([(int) $idProyecto]);
    $proyecto = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$proyecto) {
        responderErrorPdf(404, 'No se encontró el proyecto.');
    }

    // Último briefing asociado al proyecto.
    $stmt = $pdo->prepare(
        'SELECT id, titulo, estado, fechaEnvio, fechaRespuesta
         FROM briefing WHERE id_proyecto = ? ORDER BY id DESC LIMIT 1'
    );
    $stmt->execute([(int) $idProyecto]);
    $briefing = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$briefing) {
        responderErrorPdf(404, 'Este proyecto todavía no tiene un briefing.');
    }
    if (($briefing['estado'] ?? '') !== 'completado') {
        responderErrorPdf(409, 'El cliente todavía no ha completado el briefing. No se puede exportar el PDF.');
    }

    // Respuestas, respetando el JSON que guarda BriefingController.
    $stmt = $pdo->prepare(
        'SELECT q.pregunta, q.seccion, q.orden, r.valor, r.imagenRef
         FROM respuesta r
         INNER JOIN preguntas q ON q.id = r.id_pregunta
         WHERE r.id_briefing = ?
         ORDER BY q.orden'
    );
    $stmt->execute([(int) $briefing['id']]);
    $respuestas = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $opcionesPorId = [];
    $stmtOpciones = $pdo->query('SELECT id, texto FROM opciones_pregunta');
    foreach ($stmtOpciones->fetchAll(PDO::FETCH_ASSOC) as $opcion) {
        $opcionesPorId[(int) $opcion['id']] = $opcion['texto'];
    }

    // Recomendación guardada por RecommendEngine.
    $recomendacion = recomendacion_leer($pdo, (int) $briefing['id']);
    if (!$recomendacion) {
        responderErrorPdf(409, 'Este briefing todavía no tiene recomendaciones guardadas.');
    }

    // El pie se determina con el plan efectivo del usuario que descarga el PDF.
    $plan = planEfectivo($pdo, $usuarioId);
    $mostrarMarca = (($plan['nombre'] ?? 'Basic') === 'Basic');

    $e = static function ($valor): string {
        return htmlspecialchars((string) ($valor ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    };

    $html = '<!doctype html><html lang="es"><head><meta charset="UTF-8"><style>
        @page { margin: 35px 42px 58px 42px; }
        body { font-family: "DejaVu Sans", sans-serif; color: #242436; font-size: 10px; line-height: 1.5; }
        h1 { font-size: 23px; margin: 0 0 5px; color: #252545; }
        h2 { font-size: 14px; color: #34345c; border-bottom: 1px solid #dedee8; padding-bottom: 5px; margin: 22px 0 10px; }
        h3 { font-size: 11px; margin: 12px 0 3px; color: #454568; }
        .sub { color: #77778a; font-size: 9px; }
        .panel { background: #f5f5fa; padding: 10px 12px; border-radius: 5px; margin: 9px 0; }
        .meta { width: 100%; border-collapse: collapse; }
        .meta td { width: 50%; padding: 4px 5px; vertical-align: top; }
        .label { color: #77778a; font-size: 8px; text-transform: uppercase; }
        .value { font-size: 10px; font-weight: bold; }
        .answer { margin: 0 0 10px; page-break-inside: avoid; }
        .question { font-weight: bold; margin-bottom: 3px; }
        .response { margin-left: 8px; white-space: pre-wrap; }
        .recommendation { page-break-inside: avoid; background: #f7f7fb; padding: 9px 11px; margin: 8px 0; }
        .footer { position: fixed; bottom: -37px; left: 0; right: 0; text-align: center; font-size: 8px; color: #9292a2; }
        .muted { color: #77778a; }
    </style></head><body>';

    $html .= '<h1>' . $e($proyecto['nombre_logo']) . '</h1>';
    $html .= '<div class="sub">Informe de briefing y recomendaciones generado por ROGO</div>';

    $html .= '<h2>Datos del proyecto</h2><div class="panel"><table class="meta">';
    $campos = [
        'Cliente' => $proyecto['cliente_nombre'],
        'Empresa' => $proyecto['cliente_empresa'],
        'Correo' => $proyecto['cliente_email'],
        'Teléfono' => $proyecto['cliente_telefono'],
        'Sector' => $proyecto['sector'],
        'Estilo indicado' => $proyecto['estilo'],
    ];
    $pares = array_chunk($campos, 2, true);
    foreach ($pares as $par) {
        $html .= '<tr>';
        foreach ($par as $etiqueta => $valor) {
            $html .= '<td><div class="label">' . $e($etiqueta) . '</div><div class="value">' . ($e($valor) !== '' ? $e($valor) : 'No indicado') . '</div></td>';
        }
        if (count($par) === 1) $html .= '<td></td>';
        $html .= '</tr>';
    }
    $html .= '</table>';
    if (!empty($proyecto['descripcion'])) $html .= '<p><strong>Descripción:</strong> ' . nl2br($e($proyecto['descripcion'])) . '</p>';
    if (!empty($proyecto['colores'])) $html .= '<p><strong>Colores indicados:</strong> ' . $e($proyecto['colores']) . '</p>';
    if (!empty($proyecto['referencias'])) $html .= '<p><strong>Referencias:</strong> ' . nl2br($e($proyecto['referencias'])) . '</p>';
    $html .= '</div>';

    $html .= '<h2>Briefing: ' . $e($briefing['titulo'] ?: 'Briefing del proyecto') . '</h2>';
    $html .= '<p class="sub">Estado: completado';
    if (!empty($briefing['fechaRespuesta'])) $html .= ' · Fecha de respuesta: ' . $e($briefing['fechaRespuesta']);
    $html .= '</p>';

    if (!$respuestas) {
        $html .= '<p class="muted">No se han encontrado respuestas para este briefing.</p>';
    } else {
        $seccionActual = null;
        foreach ($respuestas as $fila) {
            $seccion = trim((string) ($fila['seccion'] ?? '')) ?: 'General';
            if ($seccion !== $seccionActual) {
                $html .= '<h3>' . $e($seccion) . '</h3>';
                $seccionActual = $seccion;
            }
            $valor = json_decode((string) $fila['valor'], true);
            if (!is_array($valor)) $valor = ['texto' => (string) $fila['valor'], 'opciones' => []];
            $partes = [];
            foreach ((array) ($valor['opciones'] ?? []) as $idOpcion) {
                $idOpcion = (int) $idOpcion;
                if (isset($opcionesPorId[$idOpcion])) $partes[] = $opcionesPorId[$idOpcion];
            }
            $textoLibre = trim((string) ($valor['texto'] ?? ''));
            if ($textoLibre !== '') $partes[] = $textoLibre;
            if (!empty($fila['imagenRef'])) $partes[] = 'Referencia adjunta: ' . $fila['imagenRef'];
            $respuestaTexto = $partes ? implode(' · ', $partes) : 'Sin respuesta';
            $html .= '<div class="answer"><div class="question">' . $e($fila['pregunta']) . '</div><div class="response">' . nl2br($e($respuestaTexto)) . '</div></div>';
        }
    }

    $html .= '<h2>Recomendaciones de ROGO</h2>';
    $recs = [
        'Estilo visual' => $recomendacion['estiloVisual'] ?? null,
        'Tipografía' => $recomendacion['tipografia'] ?? null,
        'Paleta de colores' => $recomendacion['paletaColores'] ?? null,
    ];
    foreach ($recs as $titulo => $valor) {
        $html .= '<div class="recommendation"><strong>' . $e($titulo) . '</strong><br>' . ($e($valor) !== '' ? $e($valor) : '<span class="muted">Sin recomendación</span>') . '</div>';
    }
    $html .= '<h3>Enfoque conceptual y explicación</h3><div class="panel">' . nl2br($e($recomendacion['enfoqueConceptual'] ?? 'No hay explicación disponible.')) . '</div>';

    if ($mostrarMarca) {
        $html .= '<div class="footer">Generado con ROGO</div>';
    } else {
        $html .= '<div class="footer"></div>';
    }
    $html .= '</body></html>';

    $opciones = new Options();
    $opciones->set('defaultFont', 'DejaVu Sans');
    $opciones->set('isRemoteEnabled', false);
    // Carpeta temporal donde Dompdf prepara las fuentes. En XAMPP (Mac) puede
    // no tener permisos de escritura: en ese caso se usa /tmp.
    $carpetaTemporal = sys_get_temp_dir();
    if (!is_writable($carpetaTemporal)) {
        $carpetaTemporal = '/tmp';
    }
    $opciones->set('tempDir', $carpetaTemporal);
    $dompdf = new Dompdf($opciones);
    $dompdf->loadHtml($html, 'UTF-8');
    $dompdf->setPaper('A4', 'portrait');
    $dompdf->render();

    // Número de página abajo a la derecha. Se escribe después de render(),
    // cuando Dompdf ya sabe cuántas páginas tiene el PDF.
    $lienzo = $dompdf->getCanvas();
    $fuente = $dompdf->getFontMetrics()->getFont('DejaVu Sans');
    $lienzo->page_text($lienzo->get_width() - 90, $lienzo->get_height() - 30,
        'Página {PAGE_NUM} de {PAGE_COUNT}', $fuente, 8, [0.57, 0.57, 0.64]);

    $nombre = 'ROGO_briefing_proyecto_' . (int) $idProyecto . '.pdf';
    $dompdf->stream($nombre, ['Attachment' => true]);
    exit;
} catch (Throwable $e) {
    error_log('[ROGO PDF] ' . $e->getMessage() . ' en ' . $e->getFile() . ':' . $e->getLine());
    responderErrorPdf(500, 'No se pudo generar el PDF. Revisa el registro de errores de PHP para más información.');
}