<?php

session_start();
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../config/db.php';

// Comprobar si el usuario ha iniciado sesion
if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);

    echo json_encode([
        'ok' => false,
        'error' => 'No has iniciado sesion.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

$pdo = getConnection();
$usuarioId = (int) $_SESSION['usuario_id'];

$accion = $_GET['action'] ?? 'list';

// Comprobar que el usuario es diseñador
$stmt = $pdo->prepare(
    'SELECT rol FROM Usuario WHERE id = ? AND activo = 1'
);

$stmt->execute([$usuarioId]);

$usuario = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$usuario || $usuario['rol'] !== 'disenador') {

    http_response_code(403);

    echo json_encode([
        'ok' => false,
        'error' => 'No tienes permisos para consultar esta lista.'
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

//Lista clientes del diseñador
if ($accion === 'list') {

    // Obtener los clientes relacionados con los proyectos del disenador
    $stmt = $pdo->prepare(
        'SELECT
            c.id,
            c.nombre,
            c.email,
            c.telefono,
            c.empresa,
            COUNT(p.id) AS num_proyectos,
            MIN(p.fecha_creacion) AS fecha_alta
         FROM Cliente c
         INNER JOIN Proyecto p
            ON p.id_cliente = c.id
         WHERE p.id_disenador = ?
         GROUP BY c.id
         ORDER BY c.nombre ASC'
    );

    $stmt->execute([$usuarioId]);

    // Recuperar todos los clientes
    $clientes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Devolver respuesta JSON
    echo json_encode([
        'ok' => true,
        'total' => count($clientes),
        'clientes' => $clientes
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Editar los datos de un cliente
if ($accion === 'update') {
    // Leer los datos que envía el panel "Editar datos"
    $datos = json_decode(file_get_contents('php://input'), true) ?? [];

    $id       = (int) ($datos['id'] ?? 0);
    $nombre   = trim($datos['nombre'] ?? '');
    $email    = trim($datos['email'] ?? '');
    $telefono = trim($datos['telefono'] ?? '');
    $empresa  = trim($datos['empresa'] ?? '');

    // Comprobar que los datos son correctos
    if ($id <= 0 || $nombre === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);

        echo json_encode([
            'ok' => false,
            'error' => 'Revisa los datos: el nombre y un email válido son obligatorios.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Comprobar que el cliente tiene algún proyecto de esta diseñadora
    $stmt = $pdo->prepare(
        'SELECT COUNT(*) FROM Proyecto WHERE id_cliente = ? AND id_disenador = ?'
    );
    $stmt->execute([$id, $usuarioId]);

    if ($stmt->fetchColumn() == 0) {
        http_response_code(403);

        echo json_encode([
            'ok' => false,
            'error' => 'No tienes permisos para editar este cliente.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }

    // Guardar los cambios del cliente
    $stmt = $pdo->prepare(
        'UPDATE Cliente
            SET nombre = ?, email = ?, telefono = ?, empresa = ?
          WHERE id = ?'
    );
    $stmt->execute([$nombre, $email, $telefono, $empresa, $id]);

    // Responder que todo ha ido bien
    echo json_encode([
        'ok' => true
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

// Accion no valida
http_response_code(400);

echo json_encode([
    'ok' => false,
    'error' => 'Accion no valida.'
], JSON_UNESCAPED_UNICODE);

exit;