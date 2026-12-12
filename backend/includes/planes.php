<?php
/**
 * Devuelve el plan efectivo del usuario.
 *
 * Durante la prueba gratuita (fecha_fin_prueba > NOW()) devuelve Premium.
 * Fuera de la prueba devuelve el plan contratado (Usuario.id_plan).
 *
 * @return array Datos del plan efectivo más la fecha de fin de prueba.
 */
function planEfectivo(PDO $pdo, int $usuarioId): array
{
    $consulta = $pdo->prepare(
        'SELECT u.id_plan, u.fecha_fin_prueba,
                contratado.id AS contratado_id,
                contratado.nombre AS contratado_nombre,
                contratado.descripcion AS contratado_descripcion,
                contratado.precio_mensual AS contratado_precio,
                contratado.nivel_briefing AS contratado_nivel
         FROM Usuario u
         INNER JOIN Plan contratado ON contratado.id = u.id_plan
         WHERE u.id = ? AND u.activo = 1
         LIMIT 1'
    );
    $consulta->execute([$usuarioId]);
    $usuario = $consulta->fetch(PDO::FETCH_ASSOC);

    if (!$usuario) {
        throw new RuntimeException('No se encontró un usuario activo o su plan contratado.');
    }

    $fechaFinPrueba = $usuario['fecha_fin_prueba'];

    $pruebaActiva = false;
    if ($fechaFinPrueba !== null) {
        $comprobar = $pdo->prepare('SELECT (? > NOW())');
        $comprobar->execute([$fechaFinPrueba]);
        $pruebaActiva = (bool) $comprobar->fetchColumn();
    }

    if ($pruebaActiva) {
        $premium = $pdo->prepare(
            'SELECT id, nombre, descripcion, precio_mensual, nivel_briefing
             FROM Plan
             WHERE nombre = ? LIMIT 1'
        );
        $premium->execute(['Premium']);
        $plan = $premium->fetch(PDO::FETCH_ASSOC);

        if (!$plan) {
            throw new RuntimeException('No existe el plan Premium en la tabla Plan.');
        }
    } else {
        $plan = [
            'id' => (int) $usuario['contratado_id'],
            'nombre' => $usuario['contratado_nombre'],
            'descripcion' => $usuario['contratado_descripcion'],
            'precio_mensual' => $usuario['contratado_precio'],
            'nivel_briefing' => $usuario['contratado_nivel']
        ];
    }

    $nivel = (int) $plan['nivel_briefing'];
    $plan['id'] = (int) $plan['id'];
    $plan['nivel_briefing'] = $nivel;
    $plan['preguntas_disponibles'] = [1 => 8, 2 => 14, 3 => 20][$nivel] ?? 0;
    $plan['briefings_permitidos'] = array_slice(
        ['sencillo', 'intermedio', 'completo'],
        0,
        max(0, min(3, $nivel))
    );
    $plan['fin_prueba'] = $fechaFinPrueba;
    $plan['prueba_activa'] = $pruebaActiva;

    return $plan;
}
