-- Migración: tipo de briefing y enlace único irrepetible.
-- Ejecutar una vez sobre la base de datos briefingtool (después de importar briefingtool.sql).
--
-- tipo_briefing: define qué preguntas ve el cliente (se cruza con preguntas_briefing).
-- enlaceUnico: el token del enlace no puede repetirse entre briefings.

ALTER TABLE `briefing`
  ADD COLUMN `tipo_briefing` ENUM('sencillo','intermedio','completo') NOT NULL DEFAULT 'sencillo' AFTER `titulo`,
  ADD UNIQUE KEY `uq_briefing_enlace` (`enlaceUnico`);
