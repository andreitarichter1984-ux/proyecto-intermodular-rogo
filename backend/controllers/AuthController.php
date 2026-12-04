<?php
declare(strict_types=1);

/**
 * Controlador de autenticación de ROGO.
 * Acciones: login, register, session y logout.
 */

if (session_status() !== PHP_SESSION_ACTIVE) {
    // Cookie de sesión accesible solo por PHP y limitada al mismo sitio.
    ini_set('session.use_strict_mode', '1');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax'
    ]);
    session_start();
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

require_once __DIR__ . '/../BD/db.php';

function responder(array $datos, int $codigo = 200): never
{
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function usuarioPublico(array $usuario): array
{
    return [
        'id' => (int) $usuario['id'],
        'nombre' => $usuario['nombre'],
        'email' => $usuario['email'],
        'rol' => $usuario['rol']
    ];
}

function iniciarSesionUsuario(array $usuario): void
{
    session_regenerate_id(true);
    $_SESSION['usuario_id'] = (int) $usuario['id'];
    $_SESSION['usuario_nombre'] = $usuario['nombre'];
    $_SESSION['usuario_email'] = $usuario['email'];
    $_SESSION['usuario_rol'] = $usuario['rol'];
}

$accion = strtolower(trim($_GET['action'] ?? ''));
$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $pdo = getConnection();

    // Consultar si existe una sesión activa.
    if ($accion === 'session') {
        if (empty($_SESSION['usuario_id'])) {
            responder(['ok' => false, 'error' => 'No hay una sesión iniciada.'], 401);
        }

        $stmt = $pdo->prepare(
            'SELECT id, nombre, email, rol, activo
             FROM Usuario
             WHERE id = ?
             LIMIT 1'
        );
        $stmt->execute([(int) $_SESSION['usuario_id']]);
        $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$usuario || (int) $usuario['activo'] !== 1) {
            $_SESSION = [];
            if (ini_get('session.use_cookies')) {
                $params = session_get_cookie_params();
                setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'] ?? '', $params['secure'], $params['httponly']);
            }
            session_destroy();
            responder(['ok' => false, 'error' => 'La sesión ya no es válida.'], 401);
        }

        // Refrescar los datos básicos de sesión desde la base de datos.
        $_SESSION['usuario_nombre'] = $usuario['nombre'];
        $_SESSION['usuario_email'] = $usuario['email'];
        $_SESSION['usuario_rol'] = $usuario['rol'];

        responder(['ok' => true, 'usuario' => usuarioPublico($usuario)]);
    }

    // Cerrar sesión.
    if ($accion === 'logout') {
        if ($metodo !== 'POST') {
            responder(['ok' => false, 'error' => 'Método no permitido.'], 405);
        }

        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'] ?? '', $params['secure'], $params['httponly']);
        }
        session_destroy();
        responder(['ok' => true, 'mensaje' => 'Sesión cerrada correctamente.']);
    }

    if ($metodo !== 'POST') {
        responder(['ok' => false, 'error' => 'Método no permitido.'], 405);
    }

    // Inicio de sesión.
    if ($accion === 'login') {
        $email = strtolower(trim((string) ($_POST['email'] ?? '')));
        $contrasena = (string) ($_POST['contrasena'] ?? '');

        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $contrasena === '') {
            responder(['ok' => false, 'error' => 'Introduce un correo y una contraseña válidos.'], 400);
        }

        $stmt = $pdo->prepare(
            'SELECT id, nombre, email, contrasena, rol, activo
             FROM Usuario
             WHERE email = ?
             LIMIT 1'
        );
        $stmt->execute([$email]);
        $usuario = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$usuario || (int) $usuario['activo'] !== 1) {
            responder(['ok' => false, 'error' => 'El correo o la contraseña no son correctos.'], 401);
        }

        $hashGuardado = (string) $usuario['contrasena'];
        $contrasenaCorrecta = password_verify($contrasena, $hashGuardado);

        // Compatibilidad temporal con contraseñas antiguas almacenadas como SHA-256.
        // Si se valida una de ellas, se migra inmediatamente a password_hash().
        if (!$contrasenaCorrecta && preg_match('/^[a-f0-9]{64}$/i', $hashGuardado)) {
            $contrasenaCorrecta = hash_equals(strtolower($hashGuardado), hash('sha256', $contrasena));
            if ($contrasenaCorrecta) {
                $nuevoHash = password_hash($contrasena, PASSWORD_DEFAULT);
                $actualizar = $pdo->prepare('UPDATE Usuario SET contrasena = ? WHERE id = ?');
                $actualizar->execute([$nuevoHash, (int) $usuario['id']]);
            }
        }

        if (!$contrasenaCorrecta) {
            responder(['ok' => false, 'error' => 'El correo o la contraseña no son correctos.'], 401);
        }

        iniciarSesionUsuario($usuario);
        responder([
            'ok' => true,
            'mensaje' => 'Has iniciado sesión correctamente.',
            'usuario' => usuarioPublico($usuario),
            'redirect' => 'dashboard.html'
        ]);
    }

    // Registro de nuevos usuarios. Nunca se permite elegir el rol desde el formulario.
    if ($accion === 'register') {
        $nombre = trim((string) ($_POST['nombre'] ?? ''));
        $email = strtolower(trim((string) ($_POST['email'] ?? '')));
        $contrasena = (string) ($_POST['contrasena'] ?? '');

        if ($nombre === '' || mb_strlen($nombre) > 100) {
            responder(['ok' => false, 'error' => 'Introduce un nombre válido (máximo 100 caracteres).'], 400);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 150) {
            responder(['ok' => false, 'error' => 'Introduce un correo electrónico válido.'], 400);
        }
        if (strlen($contrasena) < 8 || !preg_match('/[A-Z]/', $contrasena) || !preg_match('/\d/', $contrasena)) {
            responder(['ok' => false, 'error' => 'La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.'], 400);
        }

        $comprobar = $pdo->prepare('SELECT id FROM Usuario WHERE email = ? LIMIT 1');
        $comprobar->execute([$email]);
        if ($comprobar->fetch()) {
            responder(['ok' => false, 'error' => 'Este correo ya está registrado.'], 409);
        }

        $hash = password_hash($contrasena, PASSWORD_DEFAULT);
        // El rol se fija en el servidor: el registro público siempre crea usuarios normales.
        $insertar = $pdo->prepare(
            "INSERT INTO Usuario (id_plan, nombre, email, contrasena, rol, activo)
             VALUES (1, ?, ?, ?, 'usuario', 1)"
        );
        $insertar->execute([$nombre, $email, $hash]);

        $usuario = [
            'id' => (int) $pdo->lastInsertId(),
            'nombre' => $nombre,
            'email' => $email,
            'rol' => 'usuario'
        ];
        iniciarSesionUsuario($usuario);

        responder([
            'ok' => true,
            'mensaje' => 'Cuenta creada correctamente.',
            'usuario' => usuarioPublico($usuario),
            'redirect' => 'dashboard.html'
        ], 201);
    }

    responder(['ok' => false, 'error' => 'Acción no válida.'], 400);

} catch (PDOException $e) {
    // El detalle técnico se registra en el servidor; nunca se envía al navegador.
    error_log('[ROGO AuthController] ' . $e->getMessage());
    responder(['ok' => false, 'error' => 'No se ha podido completar la operación. Comprueba la conexión con la base de datos.'], 500);
} catch (Throwable $e) {
    error_log('[ROGO AuthController] ' . $e->getMessage());
    responder(['ok' => false, 'error' => 'Se ha producido un error interno.'], 500);
}
