<?php
// Consulta de planes y sus características.
// GET PlanController.php?action=list
// GET PlanController.php?action=actual  (requiere sesión)

session_start();
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/db.php';

function responderPlan(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $pdo = getConnection();
} catch (Throwable $e) {
    responderPlan(500, [
        'ok' => false,
        'error' => 'No se pudo conectar con la base de datos.'
    ]);
}

$accion = $_GET['action'] ?? 'list';

if ($accion === 'list') {
    try {
        $stmt = $pdo->query(
            'SELECT id, nombre, descripcion, precio_mensual, nivel_briefing
             FROM Plan
             ORDER BY id ASC'
        );

        $planes = $stmt->fetchAll(PDO::FETCH_ASSOC);

        foreach ($planes as &$plan) {
            $nivel = (int) $plan['nivel_briefing'];
            $plan['nivel_briefing'] = $nivel;
            $plan['preguntas_disponibles'] = [1 => 8, 2 => 14, 3 => 20][$nivel] ?? 0;
            $plan['briefings_permitidos'] = array_slice(
                ['sencillo', 'intermedio', 'completo'],
                0,
                max(0, min(3, $nivel))
            );
        }
        unset($plan);

        responderPlan(200, [
            'ok' => true,
            'planes' => $planes
        ]);
    } catch (Throwable $e) {
        responderPlan(500, [
            'ok' => false,
            'error' => 'No se pudieron consultar los planes.'
        ]);
    }
}

if ($accion === 'actual') {
    if (empty($_SESSION['usuario_id'])) {
        responderPlan(401, [
            'ok' => false,
            'error' => 'No has iniciado sesión.'
        ]);
    }

    try {
        $stmt = $pdo->prepare(
            'SELECT pl.id, pl.nombre, pl.descripcion, pl.precio_mensual,
                    pl.nivel_briefing
             FROM Usuario u
             INNER JOIN Plan pl ON pl.id = u.id_plan
             WHERE u.id = ? AND u.activo = 1'
        );
        $stmt->execute([(int) $_SESSION['usuario_id']]);
        $plan = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$plan) {
            responderPlan(404, [
                'ok' => false,
                'error' => 'No se ha encontrado un plan activo para este usuario.'
            ]);
        }

        $nivel = (int) $plan['nivel_briefing'];
        $plan['nivel_briefing'] = $nivel;
        $plan['preguntas_disponibles'] = [1 => 8, 2 => 14, 3 => 20][$nivel] ?? 0;
        $plan['briefings_permitidos'] = array_slice(
            ['sencillo', 'intermedio', 'completo'],
            0,
            max(0, min(3, $nivel))
        );

        responderPlan(200, [
            'ok' => true,
            'plan' => $plan
        ]);
    } catch (Throwable $e) {
        responderPlan(500, [
            'ok' => false,
            'error' => 'No se pudo consultar el plan del usuario.'
        ]);
    }
}

responderPlan(400, [
    'ok' => false,
    'error' => 'Acción no válida.'
]);
