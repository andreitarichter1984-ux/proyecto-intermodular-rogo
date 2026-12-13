-- Migración: prueba gratuita de 30 días del plan Premium.
-- Ejecutar una vez sobre la base de datos briefingtool (después de importar briefingtool.sql).
--
-- fecha_fin_prueba: hasta cuándo dura la prueba. Si es NULL, el usuario no tiene prueba
-- y se usa su plan contratado (id_plan). Lo usa planEfectivo() en backend/includes/planes.php.

ALTER TABLE `usuario`
  ADD COLUMN `fecha_fin_prueba` DATETIME NULL DEFAULT NULL AFTER `activo`;