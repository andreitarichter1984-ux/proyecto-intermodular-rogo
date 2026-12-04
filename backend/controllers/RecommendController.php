<?php
// Recomendaciones de un briefing (las calcula RecommendEngine.php).
//
//   GET  RecommendController.php?action=obtener&id_briefing=N     devuelve la recomendación guardada
//   POST RecommendController.php?action=generar   {id_briefing}   la calcula de nuevo con las respuestas y la guarda
//
// Hace falta haber iniciado sesión y tener acceso al proyecto del briefing (un diseñador, solo si se lo han asignado).
// La recomendación también se genera sola cuando el cliente envía sus respuestas (BriefingController, acción responder).

session_start();
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/RecommendEngine.php';

function responderRecomendacion(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

if (empty($_SESSION['usuario_id'])) {
    responderRecomendacion(401, ['ok' => false, 'error' => 'No has iniciado sesión.']);
}
$usuarioId = (int) $_SESSION['usuario_id'];

try {
    $pdo = getConnection();
} catch (Throwable $e) {
    responderRecomendacion(500, ['ok' => false, 'error' => 'No se pudo conectar con la base de datos.']);
}

$accion = $_GET['action'] ?? '';
$datos = json_decode(file_get_contents('php://input'), true) ?? [];
$idBriefing = (int) ($datos['id_briefing'] ?? $_GET['id_briefing'] ?? 0);
if ($idBriefing <= 0) {
    responderRecomendacion(400, ['ok' => false, 'error' => 'Falta el briefing.']);
}

// Mismo criterio de acceso que BriefingController: un diseñador solo ve los proyectos que tiene asignados;
// el resto de roles, los que ha creado.
$stmtUsuario = $pdo->prepare('SELECT rol FROM usuario WHERE id = ? AND activo = 1');
$stmtUsuario->execute([$usuarioId]);
$usuarioActual = $stmtUsuario->fetch(PDO::FETCH_ASSOC);
if (!$usuarioActual) {
    responderRecomendacion(401, ['ok' => false, 'error' => 'El usuario no existe o está inactivo.']);
}
$columnaAcceso = ($usuarioActual['rol'] === 'disenador') ? 'p.id_disenador' : 'p.id_usuario';

$stmt = $pdo->prepare(
    'SELECT b.id, b.estado
     FROM briefing b
     INNER JOIN proyecto p ON p.id = b.id_proyecto
     WHERE b.id = ? AND ' . $columnaAcceso . ' = ?'
);
$stmt->execute([$idBriefing, $usuarioId]);
$briefing = $stmt->fetch(PDO::FETCH_ASSOC);
if (!$briefing) {
    responderRecomendacion(404, ['ok' => false, 'error' => 'No se encontró el briefing.']);
}

if ($accion === 'obtener') {
    $recomendacion = recomendacion_leer($pdo, $idBriefing);
    if (!$recomendacion) {
        responderRecomendacion(404, ['ok' => false, 'error' => 'Este briefing todavía no tiene recomendaciones.']);
    }
    responderRecomendacion(200, ['ok' => true, 'recomendacion' => $recomendacion]);
}

if ($accion === 'generar') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        responderRecomendacion(405, ['ok' => false, 'error' => 'Método no permitido.']);
    }
    if ($briefing['estado'] !== 'completado') {
        responderRecomendacion(409, ['ok' => false, 'error' => 'El cliente todavía no ha respondido el briefing.']);
    }
    try {
        $recomendacion = recomendacion_generar($pdo, $idBriefing);
    } catch (Throwable $e) {
        responderRecomendacion(500, ['ok' => false, 'error' => 'No se pudo generar la recomendación.']);
    }
    if (!$recomendacion) {
        responderRecomendacion(409, ['ok' => false, 'error' => 'El briefing no tiene respuestas.']);
    }
    responderRecomendacion(200, ['ok' => true, 'recomendacion' => $recomendacion]);
}

responderRecomendacion(400, ['ok' => false, 'error' => 'Acción no válida.']);
