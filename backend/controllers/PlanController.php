<?php
// Consulta de planes y del plan efectivo del usuario.
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/planes.php';

function responderPlan(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

try {
    $pdo = getConnection();
    $accion = $_GET['action'] ?? 'list';

    if ($accion === 'list') {
        $consulta = $pdo->query(
            'SELECT id, nombre, descripcion, precio_mensual, nivel_briefing
             FROM Plan ORDER BY id ASC'
        );
        $planes = $consulta->fetchAll(PDO::FETCH_ASSOC);

        foreach ($planes as &$plan) {
            $nivel = (int) $plan['nivel_briefing'];
            $plan['nivel_briefing'] = $nivel;
            $plan['preguntas_disponibles'] = [1 => 8, 2 => 14, 3 => 20][$nivel] ?? 0;
            $plan['briefings_permitidos'] = array_slice(
                ['sencillo', 'intermedio', 'completo'], 0, max(0, min(3, $nivel))
            );
        }
        unset($plan);

        responderPlan(200, ['ok' => true, 'planes' => $planes]);
    }

    if ($accion === 'actual') {
        if (empty($_SESSION['usuario_id'])) {
            responderPlan(401, ['ok' => false, 'error' => 'No has iniciado sesión.']);
        }

        $plan = planEfectivo($pdo, (int) $_SESSION['usuario_id']);
        responderPlan(200, ['ok' => true, 'plan' => $plan]);
    }

    responderPlan(400, ['ok' => false, 'error' => 'Acción no válida.']);
} catch (Throwable $e) {
    error_log('[ROGO PlanController] ' . $e->getMessage());
    responderPlan(500, ['ok' => false, 'error' => 'No se pudo consultar la información de los planes.']);
}
