<?php
// Endpoint de autenticación: registro, inicio, cierre y consulta de sesión.
session_start();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/planes.php';

function responder(int $codigo, array $datos): void
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function verificarContrasena(PDO $pdo, array $usuario, string $contrasena): bool
{
    if (password_verify($contrasena, $usuario['contrasena'])) {
        return true;
    }

    // Compatibilidad con cuentas antiguas que almacenaban SHA-256.
    if (preg_match('/^[a-f0-9]{64}$/i', (string) $usuario['contrasena'])
        && hash_equals(strtolower($usuario['contrasena']), hash('sha256', $contrasena))) {
        $actualizar = $pdo->prepare('UPDATE Usuario SET contrasena = ? WHERE id = ?');
        $actualizar->execute([password_hash($contrasena, PASSWORD_DEFAULT), (int) $usuario['id']]);
        return true;
    }

    return false;
}

function iniciarSesion(array $usuario): void
{
    session_regenerate_id(true);
    $_SESSION['usuario_id'] = (int) $usuario['id'];
    $_SESSION['nombre'] = $usuario['nombre'];
    $_SESSION['email'] = $usuario['email'];
    $_SESSION['rol'] = $usuario['rol'];
}

$accion = strtolower(trim($_GET['action'] ?? ''));
$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $pdo = getConnection();

    switch ($accion) {
        case 'register':
            if ($metodo !== 'POST') {
                responder(405, ['ok' => false, 'error' => 'Método no permitido.']);
            }

            $nombre = trim((string) ($_POST['nombre'] ?? ''));
            $email = strtolower(trim((string) ($_POST['email'] ?? '')));
            $contrasena = (string) ($_POST['contrasena'] ?? '');

            if ($nombre === '' || mb_strlen($nombre) > 100) {
                responder(400, ['ok' => false, 'error' => 'Introduce un nombre válido (máximo 100 caracteres).']);
            }
            if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 150) {
                responder(400, ['ok' => false, 'error' => 'El correo electrónico no es válido.']);
            }
            if (strlen($contrasena) < 8) {
                responder(400, ['ok' => false, 'error' => 'La contraseña debe tener al menos 8 caracteres.']);
            }

            $comprobar = $pdo->prepare('SELECT id FROM Usuario WHERE email = ? LIMIT 1');
            $comprobar->execute([$email]);
            if ($comprobar->fetch()) {
                responder(409, ['ok' => false, 'error' => 'Ya existe una cuenta con ese correo.']);
            }

            // El plan contratado comienza en Basic (id_plan=1).
            // La prueba Premium finaliza automáticamente 30 días después.
            $insertar = $pdo->prepare(
                "INSERT INTO Usuario
                    (id_plan, nombre, email, contrasena, rol, activo, fecha_fin_prueba)
                 VALUES
                    (1, ?, ?, ?, 'disenador', 1, DATE_ADD(NOW(), INTERVAL 30 DAY))"
            );
            $insertar->execute([$nombre, $email, password_hash($contrasena, PASSWORD_DEFAULT)]);

            $usuario = [
                'id' => (int) $pdo->lastInsertId(),
                'nombre' => $nombre,
                'email' => $email,
                'rol' => 'disenador'
            ];
            iniciarSesion($usuario);

            responder(201, [
                'ok' => true,
                'mensaje' => 'Cuenta creada correctamente. Tu prueba Premium de 30 días ya está activa.',
                'redirect' => 'dashboard.html'
            ]);

        case 'login':
            if ($metodo !== 'POST') {
                responder(405, ['ok' => false, 'error' => 'Método no permitido.']);
            }

            $email = strtolower(trim((string) ($_POST['email'] ?? '')));
            $contrasena = (string) ($_POST['contrasena'] ?? '');

            if ($email === '' || $contrasena === '') {
                responder(400, ['ok' => false, 'error' => 'Introduce tu correo y tu contraseña.']);
            }

            $consulta = $pdo->prepare(
                'SELECT id, nombre, email, contrasena, rol, activo
                 FROM Usuario WHERE email = ? LIMIT 1'
            );
            $consulta->execute([$email]);
            $usuario = $consulta->fetch(PDO::FETCH_ASSOC);

            if (!$usuario || (int) $usuario['activo'] !== 1
                || !verificarContrasena($pdo, $usuario, $contrasena)) {
                responder(401, ['ok' => false, 'error' => 'Correo o contraseña incorrectos.']);
            }

            iniciarSesion($usuario);
            responder(200, ['ok' => true, 'redirect' => 'dashboard.html']);

        case 'logout':
            if ($metodo !== 'POST') {
                responder(405, ['ok' => false, 'error' => 'Método no permitido.']);
            }

            $_SESSION = [];
            if (ini_get('session.use_cookies')) {
                $parametros = session_get_cookie_params();
                setcookie(session_name(), '', time() - 42000, $parametros['path'],
                    $parametros['domain'] ?? '', $parametros['secure'], $parametros['httponly']);
            }
            session_destroy();
            responder(200, ['ok' => true, 'redirect' => 'index.html']);

        case 'session':
            if (empty($_SESSION['usuario_id'])) {
                responder(401, ['ok' => false, 'error' => 'No has iniciado sesión.']);
            }

            $usuarioId = (int) $_SESSION['usuario_id'];
            $consulta = $pdo->prepare(
                'SELECT id, nombre, email, rol, activo
                 FROM Usuario WHERE id = ? LIMIT 1'
            );
            $consulta->execute([$usuarioId]);
            $usuario = $consulta->fetch(PDO::FETCH_ASSOC);

            if (!$usuario || (int) $usuario['activo'] !== 1) {
                $_SESSION = [];
                session_destroy();
                responder(401, ['ok' => false, 'error' => 'La sesión ya no es válida.']);
            }

            $plan = planEfectivo($pdo, $usuarioId);
            $usuario['plan'] = $plan['nombre'];
            $usuario['fin_prueba'] = $plan['fin_prueba'];

            $_SESSION['nombre'] = $usuario['nombre'];
            $_SESSION['email'] = $usuario['email'];
            $_SESSION['rol'] = $usuario['rol'];

            responder(200, ['ok' => true, 'usuario' => $usuario]);

        default:
            responder(400, ['ok' => false, 'error' => 'Acción no válida.']);
    }
} catch (Throwable $e) {
    error_log('[ROGO auth.php] ' . $e->getMessage());
    responder(500, ['ok' => false, 'error' => 'No se ha podido completar la operación. Comprueba la configuración de la base de datos.']);
}
