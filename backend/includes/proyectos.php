<?php
/**
 * Funciones compartidas para comprobar el acceso a proyectos.
 * Mantiene el mismo criterio usado por BriefingController:
 * - disenador: solo proyectos asignados (id_disenador).
 * - otros roles: proyectos creados por el usuario (id_usuario).
 */

if (!function_exists('proyectoDelUsuario')) {
    function proyectoDelUsuario(PDO $pdo, int $idProyecto, int $usuarioId, string $condicionAccesoBriefing): array
    {
        // La columna se construye únicamente a partir del rol consultado en la BD.
        if (!in_array($condicionAccesoBriefing, ['id_disenador = ?', 'id_usuario = ?'], true)) {
            throw new InvalidArgumentException('Condición de acceso no válida.');
        }

        $stmt = $pdo->prepare(
            'SELECT id, nombre_logo, estado FROM proyecto WHERE id = ? AND ' . $condicionAccesoBriefing . ' LIMIT 1'
        );
        $stmt->execute([$idProyecto, $usuarioId]);
        $proyecto = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$proyecto) {
            // En BriefingController se conserva la respuesta JSON habitual.
            if (function_exists('fallo')) {
                fallo(404, 'Proyecto no encontrado.');
            }
            throw new RuntimeException('Proyecto no encontrado o no tienes permiso para acceder a él.', 404);
        }

        return $proyecto;
    }
}
