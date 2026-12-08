<?php
// Briefing: enlace único para el cliente, preguntas y guardado de respuestas.
//
// Acciones del diseñador (necesitan sesión iniciada):
//   GET  BriefingController.php?action=contenido&tipo_briefing=completo
//   POST BriefingController.php?action=regenerar   {id_proyecto}
//   POST BriefingController.php?action=generar     {id_proyecto, tipo_briefing}
//   GET  BriefingController.php?action=enlace&id_proyecto=N
//
// Acciones del cliente (públicas, se identifica con el token del enlace):
//   GET  BriefingController.php?action=cuestionario&token=XXXX
//   POST BriefingController.php?action=responder   {token, respuestas:[{id_pregunta, opciones:[ids], texto}]}
//
// Las respuestas se guardan en la tabla respuesta, una fila por pregunta.
// El campo valor es un JSON: {"opciones":[ids de opciones_pregunta],"texto":"texto libre"}

session_start();
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/db.php';

const TIPOS_BRIEFING = ['sencillo', 'intermedio', 'completo'];

function responder(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

function fallo(int $codigo, string $mensaje): void
{
    responder($codigo, ['ok' => false, 'error' => $mensaje]);
}

$accion = $_GET['action'] ?? '';
$datos = json_decode(file_get_contents('php://input'), true) ?? [];

try {
    $pdo = getConnection();
} catch (Throwable $e) {
    fallo(500, 'No se pudo conectar con la base de datos.');
}

// Acciones públicas del cliente
if ($accion === 'cuestionario' || $accion === 'responder') {
    $token = trim($_GET['token'] ?? ($datos['token'] ?? ''));
    if (!preg_match('/^[a-f0-9]{32}$/', $token)) {
        fallo(404, 'Este enlace no es válido.');
    }

    $stmt = $pdo->prepare(
        'SELECT b.id, b.id_proyecto, b.tipo_briefing, b.estado, p.nombre_logo, c.nombre AS cliente
         FROM briefing b
         JOIN proyecto p ON p.id = b.id_proyecto
         LEFT JOIN cliente c ON c.id = p.id_cliente
         WHERE b.enlaceUnico = ?'
    );
    $stmt->execute([$token]);
    $briefing = $stmt->fetch();
    if (!$briefing) {
        fallo(404, 'Este enlace no es válido o ha caducado.');
    }

    // Preguntas que corresponden al tipo de briefing de este proyecto
    $stmt = $pdo->prepare(
        'SELECT q.id, q.pregunta, q.descripcion, q.orden, q.tipo_respuesta, q.seccion
         FROM preguntas q
         JOIN preguntas_briefing pb ON pb.pregunta_id = q.id
         WHERE pb.tipo_briefing = ? AND q.activa = 1
         ORDER BY q.orden'
    );
    $stmt->execute([$briefing['tipo_briefing']]);
    $preguntas = $stmt->fetchAll();

    if ($accion === 'cuestionario') {
        if ($briefing['estado'] === 'completado') {
            responder(200, [
                'ok' => true,
                'completado' => true,
                'proyecto' => $briefing['nombre_logo'],
                'cliente' => $briefing['cliente'],
            ]);
        }

        $stmt = $pdo->query(
            'SELECT id, pregunta_id, texto, descripcion, icono, imagen, es_personalizada
             FROM opciones_pregunta ORDER BY pregunta_id, orden'
        );
        $opciones = [];
        foreach ($stmt->fetchAll() as $o) {
            $opciones[(int) $o['pregunta_id']][] = [
                'id' => (int) $o['id'],
                'texto' => $o['texto'],
                'descripcion' => $o['descripcion'],
                'icono' => $o['icono'],
                'imagen' => $o['imagen'],
                'personalizada' => (bool) $o['es_personalizada'],
            ];
        }
        foreach ($preguntas as &$q) {
            $q['id'] = (int) $q['id'];
            $q['opciones'] = $opciones[$q['id']] ?? [];
        }
        unset($q);

        responder(200, [
            'ok' => true,
            'completado' => false,
            'proyecto' => $briefing['nombre_logo'],
            'cliente' => $briefing['cliente'],
            'tipo_briefing' => $briefing['tipo_briefing'],
            'preguntas' => $preguntas,
        ]);
    }

    // Guardar respuestas
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        fallo(405, 'Método no permitido.');
    }
    if ($briefing['estado'] === 'completado') {
        fallo(409, 'Este briefing ya se ha enviado.');
    }

    $enviadas = $datos['respuestas'] ?? [];
    if (!is_array($enviadas) || count($enviadas) === 0) {
        fallo(400, 'No hay respuestas que guardar.');
    }

    // Opciones válidas de cada pregunta
    $validas = [];
    foreach ($pdo->query('SELECT id, pregunta_id FROM opciones_pregunta')->fetchAll() as $o) {
        $validas[(int) $o['pregunta_id']][(int) $o['id']] = true;
    }
    $porId = [];
    foreach ($preguntas as $q) {
        $porId[(int) $q['id']] = $q;
    }

    $filas = [];
    foreach ($enviadas as $r) {
        $idPregunta = (int) ($r['id_pregunta'] ?? 0);
        if (!isset($porId[$idPregunta])) {
            fallo(400, 'Hay una respuesta a una pregunta que no pertenece a este briefing.');
        }
        $tipo = $porId[$idPregunta]['tipo_respuesta'];

        $ids = [];
        foreach ((array) ($r['opciones'] ?? []) as $idOpcion) {
            $idOpcion = (int) $idOpcion;
            if (!isset($validas[$idPregunta][$idOpcion])) {
                fallo(400, 'Hay una opción que no corresponde a su pregunta.');
            }
            $ids[] = $idOpcion;
        }
        $ids = array_values(array_unique($ids));
        if ($tipo !== 'multiple' && count($ids) > 1) {
            fallo(400, 'Una de las preguntas solo admite una opción.');
        }
        $texto = mb_substr(trim((string) ($r['texto'] ?? '')), 0, 1000);

        if (count($ids) === 0 && $texto === '') {
            continue; // pregunta sin contestar
        }
        $filas[$idPregunta] = json_encode(['opciones' => $ids, 'texto' => $texto], JSON_UNESCAPED_UNICODE);
    }
    if (count($filas) === 0) {
        fallo(400, 'Contesta al menos una pregunta antes de enviar.');
    }

    try {
        $pdo->beginTransaction();
        $pdo->prepare('DELETE FROM respuesta WHERE id_briefing = ?')->execute([$briefing['id']]);
        $ins = $pdo->prepare('INSERT INTO respuesta (id_briefing, id_pregunta, valor) VALUES (?, ?, ?)');
        foreach ($filas as $idPregunta => $valor) {
            $ins->execute([$briefing['id'], $idPregunta, $valor]);
        }
        $pdo->prepare("UPDATE briefing SET estado = 'completado', fechaRespuesta = NOW() WHERE id = ?")
            ->execute([$briefing['id']]);
        $pdo->prepare("UPDATE proyecto SET estado = 'completado' WHERE id = ?")
            ->execute([$briefing['id_proyecto']]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        fallo(500, 'No se pudieron guardar las respuestas.');
    }

    // Con las respuestas ya guardadas se calcula la recomendación. Si fallara, las respuestas del cliente
    // no se pierden: el diseñador puede generarla después (RecommendController, acción generar).
    try {
        require_once __DIR__ . '/RecommendEngine.php';
        recomendacion_generar($pdo, (int) $briefing['id']);
    } catch (Throwable $e) {
        // se ignora a propósito
    }

    responder(201, ['ok' => true, 'mensaje' => 'Respuestas guardadas.', 'guardadas' => count($filas)]);
}

// Acciones del diseñador
if (empty($_SESSION['usuario_id'])) {
    fallo(401, 'No has iniciado sesión.');
}
$usuarioId = (int) $_SESSION['usuario_id'];

$stmtUsuario = $pdo->prepare('SELECT rol FROM usuario WHERE id = ? AND activo = 1');
$stmtUsuario->execute([$usuarioId]);
$usuarioActual = $stmtUsuario->fetch(PDO::FETCH_ASSOC);
if (!$usuarioActual) {
    fallo(401, 'El usuario no existe o está inactivo.');
}

// Un diseñador solo puede gestionar proyectos que tenga asignados.
// Otros roles conservan el acceso a los proyectos que han creado.
$condicionAccesoBriefing = ($usuarioActual['rol'] === 'disenador')
    ? 'id_disenador = ?'
    : 'id_usuario = ?';

// Devuelve el proyecto únicamente si el usuario tiene permisos sobre él.
function obtenerNivelPlanProyecto(PDO $pdo, int $idProyecto): int
{
    $stmt = $pdo->prepare(
        'SELECT pl.nivel_briefing
         FROM proyecto p
         INNER JOIN usuario u ON u.id = p.id_usuario
         INNER JOIN plan pl ON pl.id = u.id_plan
         WHERE p.id = ? AND u.activo = 1'
    );
    $stmt->execute([$idProyecto]);
    $nivel = $stmt->fetchColumn();

    if ($nivel === false || $nivel === null) {
        fallo(403, 'No se ha podido determinar el plan del propietario del proyecto.');
    }

    return (int) $nivel;
}

function comprobarTipoPermitido(string $tipo, int $nivelMaximo): void
{
    $niveles = [
        'sencillo' => 1,
        'intermedio' => 2,
        'completo' => 3
    ];

    if (!isset($niveles[$tipo]) || $niveles[$tipo] > $nivelMaximo) {
        fallo(403, 'Tu plan no permite utilizar este tipo de briefing. Consulta las opciones de tu suscripción.');
    }
}

function proyectoDelUsuario(PDO $pdo, int $idProyecto, int $usuarioId, string $condicionAccesoBriefing): array
{
    $stmt = $pdo->prepare(
        'SELECT id, nombre_logo, estado FROM proyecto
         WHERE id = ? AND ' . $condicionAccesoBriefing
    );
    $stmt->execute([$idProyecto, $usuarioId]);
    $proyecto = $stmt->fetch();
    if (!$proyecto) {
        fallo(404, 'Proyecto no encontrado.');
    }
    return $proyecto;
}

if ($accion === 'enlace') {
    $idProyecto = (int) ($_GET['id_proyecto'] ?? 0);
    proyectoDelUsuario($pdo, $idProyecto, $usuarioId, $condicionAccesoBriefing);

    $stmt = $pdo->prepare(
        'SELECT id, enlaceUnico, tipo_briefing, estado, fechaEnvio, fechaRespuesta
         FROM briefing WHERE id_proyecto = ? ORDER BY id DESC LIMIT 1'
    );
    $stmt->execute([$idProyecto]);
    $briefing = $stmt->fetch();

    responder(200, ['ok' => true, 'briefing' => $briefing ?: null]);
}

// Lista de briefings del diseñador (pantalla 09)
if ($accion === 'list') {
    $stmt = $pdo->prepare(
        'SELECT p.id AS id_proyecto,
                p.nombre_logo,
                c.nombre AS cliente,
                b.estado,
                b.enlaceUnico,
                b.fechaEnvio,
                b.fechaRespuesta
         FROM proyecto p
         LEFT JOIN cliente c  ON c.id = p.id_cliente
         LEFT JOIN briefing b ON b.id_proyecto = p.id
         WHERE p.id_disenador = ? OR p.id_usuario = ?
         ORDER BY p.fecha_creacion DESC'
    );
    $stmt->execute([$usuarioId, $usuarioId]);

    responder(200, ['ok' => true, 'briefings' => $stmt->fetchAll()]);
}

// Respuestas del cliente, con el texto de cada opción (pantalla Resultados)
if ($accion === 'respuestas') {
    $idProyecto = (int) ($_GET['id_proyecto'] ?? 0);
    proyectoDelUsuario($pdo, $idProyecto, $usuarioId, $condicionAccesoBriefing);

    // El briefing del proyecto
    $stmt = $pdo->prepare(
        'SELECT id, tipo_briefing, estado FROM briefing WHERE id_proyecto = ? ORDER BY id DESC LIMIT 1'
    );
    $stmt->execute([$idProyecto]);
    $briefing = $stmt->fetch();
    if (!$briefing) {
        fallo(404, 'Este proyecto todavía no tiene briefing.');
    }

    // Las respuestas guardadas
    $stmt = $pdo->prepare('SELECT id_pregunta, valor FROM respuesta WHERE id_briefing = ? ORDER BY id_pregunta');
    $stmt->execute([$briefing['id']]);
    $filas = $stmt->fetchAll();

    // Consulta preparada para traducir el número de cada opción a su texto
    $stmtOpcion = $pdo->prepare('SELECT texto FROM opciones_pregunta WHERE id = ?');

    $respuestas = [];
    foreach ($filas as $fila) {
        $valor = json_decode($fila['valor'] ?? '', true);
        if (!is_array($valor)) {
            $valor = ['opciones' => [], 'texto' => $fila['valor'] ?? ''];
        }

        $opciones = [];
        foreach ($valor['opciones'] ?? [] as $idOpcion) {
            $stmtOpcion->execute([(int) $idOpcion]);
            $texto = $stmtOpcion->fetchColumn();
            if ($texto !== false) {
                $opciones[] = $texto;
            }
        }

        $respuestas[] = [
            'id_pregunta' => (int) $fila['id_pregunta'],
            'opciones'    => $opciones,
            'texto'       => $valor['texto'] ?? '',
        ];
    }

    responder(200, ['ok' => true, 'briefing' => $briefing, 'respuestas' => $respuestas]);
}

// Contenido del briefing por secciones, para que el diseñador lo revise antes de generar el enlace
if ($accion === 'contenido') {
    $tipo = $_GET['tipo_briefing'] ?? 'completo';
    if (!in_array($tipo, TIPOS_BRIEFING, true)) {
        fallo(400, 'El tipo de briefing no es válido.');
    }
    $stmt = $pdo->prepare(
        'SELECT q.id, q.pregunta, q.seccion
         FROM preguntas q
         JOIN preguntas_briefing pb ON pb.pregunta_id = q.id
         WHERE pb.tipo_briefing = ? AND q.activa = 1
         ORDER BY q.orden'
    );
    $stmt->execute([$tipo]);

    $secciones = [];
    foreach ($stmt->fetchAll() as $q) {
        $nombre = $q['seccion'] ?: 'General';
        $secciones[$nombre][] = ['id' => (int) $q['id'], 'pregunta' => $q['pregunta']];
    }
    $lista = [];
    foreach ($secciones as $nombre => $preguntas) {
        $lista[] = ['seccion' => $nombre, 'preguntas' => $preguntas];
    }
    responder(200, [
        'ok' => true,
        'tipo_briefing' => $tipo,
        'total_preguntas' => array_sum(array_map(fn($s) => count($s['preguntas']), $lista)),
        'secciones' => $lista,
    ]);
}

// Nuevo enlace: el anterior deja de funcionar. Solo si el cliente aún no ha respondido.
if ($accion === 'regenerar') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        fallo(405, 'Método no permitido.');
    }
    $idProyecto = (int) ($datos['id_proyecto'] ?? 0);
    proyectoDelUsuario($pdo, $idProyecto, $usuarioId, $condicionAccesoBriefing);

    $stmt = $pdo->prepare('SELECT id, tipo_briefing, estado FROM briefing WHERE id_proyecto = ? ORDER BY id DESC LIMIT 1');
    $stmt->execute([$idProyecto]);
    $briefing = $stmt->fetch();
    if (!$briefing) {
        fallo(404, 'Este proyecto todavía no tiene briefing.');
    }

    $nivelMaximo = obtenerNivelPlanProyecto($pdo, $idProyecto);
    comprobarTipoPermitido($briefing['tipo_briefing'], $nivelMaximo);

    if ($briefing['estado'] === 'completado') {
        fallo(409, 'El cliente ya ha respondido: el enlace no se puede regenerar.');
    }

    $token = bin2hex(random_bytes(16));
    $pdo->prepare("UPDATE briefing SET enlaceUnico = ?, estado = 'enviado', fechaEnvio = NOW() WHERE id = ?")
        ->execute([$token, $briefing['id']]);

    responder(200, [
        'ok' => true,
        'briefing' => [
            'id' => (int) $briefing['id'],
            'enlaceUnico' => $token,
            'tipo_briefing' => $briefing['tipo_briefing'],
            'estado' => 'enviado',
        ],
    ]);
}

if ($accion === 'generar') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        fallo(405, 'Método no permitido.');
    }
    $idProyecto = (int) ($datos['id_proyecto'] ?? 0);
    $tipo = $datos['tipo_briefing'] ?? 'sencillo';
    if (!in_array($tipo, TIPOS_BRIEFING, true)) {
        fallo(400, 'El tipo de briefing no es válido.');
    }
    $proyecto = proyectoDelUsuario($pdo, $idProyecto, $usuarioId, $condicionAccesoBriefing);

    // El plan que se comprueba es el del propietario del proyecto,
    // no el plan personal del diseñador que genera el enlace.
    $nivelMaximo = obtenerNivelPlanProyecto($pdo, $idProyecto);
    comprobarTipoPermitido($tipo, $nivelMaximo);

    // Si ya hay un briefing, se reutiliza el mismo enlace
    $stmt = $pdo->prepare(
        'SELECT id, enlaceUnico, tipo_briefing, estado FROM briefing
         WHERE id_proyecto = ? ORDER BY id DESC LIMIT 1'
    );
    $stmt->execute([$idProyecto]);
    $existente = $stmt->fetch();

    if ($existente) {
        if ($existente['estado'] === 'completado') {
            responder(200, ['ok' => true, 'nuevo' => false, 'briefing' => $existente]);
        }
        if ($existente['tipo_briefing'] !== $tipo) {
            $pdo->prepare('UPDATE briefing SET tipo_briefing = ? WHERE id = ?')->execute([$tipo, $existente['id']]);
            $existente['tipo_briefing'] = $tipo;
        }
        responder(200, ['ok' => true, 'nuevo' => false, 'briefing' => $existente]);
    }

    $token = bin2hex(random_bytes(16));
    try {
        $pdo->beginTransaction();
        $pdo->prepare(
            "INSERT INTO briefing (id_proyecto, titulo, tipo_briefing, enlaceUnico, estado, fechaEnvio)
             VALUES (?, ?, ?, ?, 'enviado', NOW())"
        )->execute([$idProyecto, 'Briefing ' . $proyecto['nombre_logo'], $tipo, $token]);
        $idBriefing = (int) $pdo->lastInsertId();
        $pdo->prepare("UPDATE proyecto SET estado = 'en_progreso' WHERE id = ? AND estado = 'pendiente'")
            ->execute([$idProyecto]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        fallo(500, 'No se pudo generar el enlace.');
    }

    responder(201, [
        'ok' => true,
        'nuevo' => true,
        'briefing' => [
            'id' => $idBriefing,
            'enlaceUnico' => $token,
            'tipo_briefing' => $tipo,
            'estado' => 'enviado',
        ],
    ]);
}

fallo(400, 'Acción no válida.');
