-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 02-12-2026 a las 18:50:00
-- Versión del servidor: 10.11.16-MariaDB
-- Versión de PHP: 8.5.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `briefingtool`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `briefing`
--

CREATE TABLE `briefing` (
  `id` int(11) NOT NULL,
  `id_proyecto` int(11) NOT NULL,
  `titulo` varchar(150) NOT NULL,
  `enlaceUnico` varchar(64) NOT NULL,
  `estado` varchar(50) DEFAULT 'pendiente',
  `fechaEnvio` timestamp NULL DEFAULT NULL,
  `fechaRespuesta` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cliente`
--

CREATE TABLE `cliente` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `telefono` varchar(20) DEFAULT NULL,
  `empresa` varchar(150) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `opciones_pregunta`
--

CREATE TABLE `opciones_pregunta` (
  `id` int(11) NOT NULL,
  `pregunta_id` int(11) NOT NULL,
  `texto` varchar(255) NOT NULL,
  `imagen` varchar(255) DEFAULT NULL,
  `orden` int(11) NOT NULL DEFAULT 1,
  `es_personalizada` tinyint(1) DEFAULT 0,
  `descripcion` varchar(500) DEFAULT NULL,
  `icono` varchar(80) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `opciones_pregunta`
--

INSERT INTO `opciones_pregunta` (`id`, `pregunta_id`, `texto`, `imagen`, `orden`, `es_personalizada`, `descripcion`, `icono`) VALUES
(1, 1, 'Identidad de marca', NULL, 1, 0, 'Logo, colores y tipografía', 'star'),
(2, 1, 'Rediseño de marca', NULL, 2, 0, 'Actualizar una marca existente', 'refresh-cw'),
(3, 1, 'Packaging', NULL, 3, 0, 'Etiquetas, envases y empaques', 'package'),
(4, 1, 'Sitio web', NULL, 4, 0, 'Página web o tienda online', 'link'),
(5, 1, 'Redes sociales', NULL, 5, 0, 'Plantillas y contenido visual', 'share-2'),
(6, 2, 'Estoy empezando', 'frontend/img/icons/bombilla.svg', 1, 0, 'Es una idea nueva', 'bombilla'),
(7, 2, 'Ya tengo una marca', NULL, 2, 0, 'Quiero mejorarla', 'star'),
(8, 2, 'Voy a lanzar algo nuevo', 'frontend/img/icons/cohete.svg', 3, 0, 'Un producto o servicio', 'cohete'),
(9, 2, 'Quiero cambiar mi imagen', NULL, 4, 0, 'Necesito un nuevo enfoque', 'refresh-cw'),
(10, 3, 'Dar a conocer mi marca', 'frontend/img/icons/personas.svg', 1, 0, 'Llegar a más personas', 'personas'),
(11, 3, 'Conseguir clientes', 'frontend/img/icons/diana.svg', 2, 0, 'Aumentar ventas', 'diana'),
(12, 3, 'Diferenciarme', NULL, 3, 0, 'Destacar frente a otras marcas', 'star'),
(13, 3, 'Transmitir profesionalidad', 'frontend/img/icons/escudo.svg', 4, 0, 'Mejorar la percepción', 'escudo'),
(14, 3, 'Lanzar algo nuevo', 'frontend/img/icons/cohete.svg', 5, 0, 'Presentar un producto o servicio', 'cohete'),
(15, 4, 'Profesional', 'frontend/img/icons/escudo.svg', 1, 0, 'Transmite confianza', 'escudo'),
(16, 4, 'Cercana', 'frontend/img/icons/sonrisa.svg', 2, 0, 'Humana y amable', 'sonrisa'),
(17, 4, 'Creativa', 'frontend/img/icons/bombilla.svg', 3, 0, 'Original y diferente', 'bombilla'),
(18, 4, 'Elegante', 'frontend/img/icons/corona.svg', 4, 0, 'Cuidada y sofisticada', 'corona'),
(19, 4, 'Innovadora', 'frontend/img/icons/rayo.svg', 5, 0, 'Moderna y actual', 'rayo'),
(20, 4, 'Natural', 'frontend/img/icons/hoja.svg', 6, 0, 'Auténtica y sostenible', 'hoja'),
(21, 5, 'Profesional y segura', 'frontend/img/icons/escudo.svg', 1, 0, 'Confiable y competente', 'escudo'),
(22, 5, 'Cercana y amable', 'frontend/img/icons/sonrisa.svg', 2, 0, 'Humana y accesible', 'sonrisa'),
(23, 5, 'Creativa y espontánea', 'frontend/img/icons/bombilla.svg', 3, 0, 'Original y expresiva', 'bombilla'),
(24, 5, 'Tranquila y natural', 'frontend/img/icons/hoja.svg', 4, 0, 'Serena y sencilla', 'hoja'),
(25, 5, 'Elegante y sofisticada', 'frontend/img/icons/corona.svg', 5, 0, 'Refinada y cuidada', 'corona'),
(26, 5, 'Enérgica y dinámica', 'frontend/img/icons/rayo.svg', 6, 0, 'Activa y atrevida', 'rayo'),
(27, 6, 'Demasiado seria', 'frontend/img/icons/persona.svg', 1, 0, 'Fría o distante', 'persona'),
(28, 6, 'Infantil', 'frontend/img/icons/sonrisa.svg', 2, 0, 'Demasiado juvenil', 'sonrisa'),
(29, 6, 'Genérica', 'frontend/img/icons/copiar.svg', 3, 0, 'Sin personalidad propia', 'copiar'),
(30, 6, 'Anticuada', 'frontend/img/icons/reloj.svg', 4, 0, 'Poco actual', 'reloj'),
(31, 6, 'Barata', 'frontend/img/icons/euro.svg', 5, 0, 'Poco cuidada', 'euro'),
(32, 6, 'Recargada', 'frontend/img/icons/capas.svg', 6, 0, 'Demasiados elementos', 'capas'),
(33, 7, 'Personas consumidoras', 'frontend/img/icons/persona.svg', 1, 0, 'Clientes finales', 'persona'),
(34, 7, 'Empresas', 'frontend/img/icons/edificio.svg', 2, 0, 'Otras marcas o negocios', 'edificio'),
(35, 7, 'Ambos', 'frontend/img/icons/personas.svg', 3, 0, 'Personas y empresas', 'personas'),
(36, 8, 'Jóvenes que exploran', 'frontend/img/icons/rayo.svg', 1, 0, 'Buscan novedades', 'rayo'),
(37, 8, 'Profesionales exigentes', 'frontend/img/icons/diana.svg', 2, 0, 'Valoran la calidad', 'diana'),
(38, 8, 'Familias', 'frontend/img/icons/corazon.svg', 3, 0, 'Buscan confianza', 'corazon'),
(39, 8, 'Personas sostenibles', 'frontend/img/icons/hoja.svg', 4, 0, 'Valoran lo responsable', 'hoja'),
(40, 8, 'Clientes expertos', NULL, 5, 0, 'Saben lo que necesitan', 'star'),
(41, 9, 'Calidad', NULL, 1, 0, 'Buenos materiales o resultados', 'star'),
(42, 9, 'Precio accesible', 'frontend/img/icons/euro.svg', 2, 0, 'Buena relación calidad-precio', 'euro'),
(43, 9, 'Confianza', 'frontend/img/icons/escudo.svg', 3, 0, 'Seguridad y transparencia', 'escudo'),
(44, 9, 'Diseño original', 'frontend/img/icons/bombilla.svg', 4, 0, 'Algo distinto y memorable', 'bombilla'),
(45, 9, 'Atención cercana', 'frontend/img/icons/corazon.svg', 5, 0, 'Trato humano y directo', 'corazon'),
(46, 9, 'Sostenibilidad', 'frontend/img/icons/hoja.svg', 6, 0, 'Impacto responsable', 'hoja'),
(47, 10, 'Más profesional', 'frontend/img/icons/escudo.svg', 1, 0, 'Transmite confianza', 'escudo'),
(48, 10, 'Más cercano', 'frontend/img/icons/corazon.svg', 2, 0, 'Relación más humana', 'corazon'),
(49, 10, 'Más innovador', 'frontend/img/icons/rayo.svg', 3, 0, 'Propuesta diferente', 'rayo'),
(50, 10, 'Más exclusivo', 'frontend/img/icons/corona.svg', 4, 0, 'Imagen premium', 'corona'),
(51, 10, 'Más accesible', 'frontend/img/icons/personas.svg', 5, 0, 'Para más personas', 'personas'),
(52, 10, 'Más sostenible', 'frontend/img/icons/hoja.svg', 6, 0, 'Compromiso ambiental', 'hoja'),
(53, 12, 'Minimalista', 'frontend/img/icons/gota.svg', 1, 0, 'Limpio y ordenado', 'gota'),
(54, 12, 'Moderno', 'frontend/img/icons/rayo.svg', 2, 0, 'Actual y versátil', 'rayo'),
(55, 12, 'Elegante', 'frontend/img/icons/corona.svg', 3, 0, 'Sofisticado y atemporal', 'corona'),
(56, 12, 'Creativo', 'frontend/img/icons/bombilla.svg', 4, 0, 'Original y expresivo', 'bombilla'),
(57, 12, 'Artesanal', 'frontend/img/icons/hoja.svg', 5, 0, 'Natural y auténtico', 'hoja'),
(58, 12, 'Clásico', NULL, 6, 0, 'Tradicional y refinado', 'star'),
(59, 13, 'Tonos naturales', 'frontend/img/icons/hoja.svg', 1, 0, 'Verdes y tierras', 'hoja'),
(60, 13, 'Tonos cálidos', 'frontend/img/icons/sol.svg', 2, 0, 'Amarillos, naranjas y rojos', 'sol'),
(61, 13, 'Tonos fríos', 'frontend/img/icons/gota.svg', 3, 0, 'Azules y violetas', 'gota'),
(62, 13, 'Tonos pastel', NULL, 4, 0, 'Suaves y delicados', NULL),
(63, 13, 'Contraste y energía', NULL, 5, 0, 'Colores intensos', NULL),
(64, 13, 'Blanco y negro', NULL, 6, 0, 'Sobrio y atemporal', NULL),
(65, 14, 'Demasiado recargado', 'frontend/img/icons/capas.svg', 1, 0, 'Muchos elementos', 'capas'),
(66, 14, 'Muy llamativo', 'frontend/img/icons/sol.svg', 2, 0, 'Colores muy intensos', 'sol'),
(67, 14, 'Anticuado', 'frontend/img/icons/reloj.svg', 3, 0, 'Aspecto pasado de moda', 'reloj'),
(68, 14, 'Genérico', 'frontend/img/icons/copiar.svg', 4, 0, 'Sin rasgos propios', 'copiar'),
(69, 14, 'Demasiado formal', 'frontend/img/icons/documento.svg', 5, 0, 'Frío o rígido', 'documento'),
(70, 15, 'Moderna', NULL, 1, 0, 'Limpia y actual (Aa en una sans geométrica)', NULL),
(71, 15, 'Elegante', NULL, 2, 0, 'Sofisticada (Aa en una serif fina)', NULL),
(72, 15, 'Creativa', NULL, 3, 0, 'Original y expresiva (Aa en una display)', NULL),
(73, 15, 'Clásica', NULL, 4, 0, 'Tradicional (Aa en una serif clásica)', NULL),
(74, 15, 'Minimalista', NULL, 5, 0, 'Sencilla y discreta (Aa en una sans)', NULL),
(75, 15, 'Manuscrita', NULL, 6, 0, 'Cercana y personal (Aa en una caligráfica)', NULL),
(76, 16, 'Solo el nombre', 'frontend/img/icons/texto.svg', 1, 0, 'La marca escrita', 'texto'),
(77, 16, 'Nombre e icono', NULL, 2, 0, 'Texto con símbolo', 'star'),
(78, 16, 'Iniciales', 'frontend/img/icons/texto.svg', 3, 0, 'Un monograma', 'texto'),
(79, 16, 'Emblema', 'frontend/img/icons/escudo.svg', 4, 0, 'Texto dentro de una forma', 'escudo'),
(80, 16, 'Personaje o mascota', 'frontend/img/icons/sonrisa.svg', 5, 0, 'Una figura reconocible', 'sonrisa'),
(81, 17, 'Fotografía real', 'frontend/img/icons/ojo.svg', 1, 0, 'Personas o productos reales', 'ojo'),
(82, 17, 'Ilustraciones', NULL, 2, 0, 'Dibujos y escenas', 'pencil'),
(83, 17, 'Formas geométricas', 'frontend/img/icons/columnas.svg', 3, 0, 'Figuras y patrones', 'columnas'),
(84, 17, 'Texturas naturales', 'frontend/img/icons/hoja.svg', 4, 0, 'Papel, madera o tejidos', 'hoja'),
(85, 17, 'Iconos sencillos', NULL, 5, 0, 'Símbolos claros', 'star'),
(86, 17, 'Tipografía protagonista', 'frontend/img/icons/texto.svg', 6, 0, 'El texto como elemento visual', 'texto'),
(87, 18, 'Luminoso y limpio', 'frontend/img/icons/sol.svg', 1, 0, 'Espacios claros', 'sol'),
(88, 18, 'Cálido y acogedor', 'frontend/img/icons/corazon.svg', 2, 0, 'Tonos suaves y cercanos', 'corazon'),
(89, 18, 'Premium y sobrio', 'frontend/img/icons/corona.svg', 3, 0, 'Contraste y elegancia', 'corona'),
(90, 18, 'Natural y orgánico', 'frontend/img/icons/hoja.svg', 4, 0, 'Materiales y tonos tierra', 'hoja'),
(91, 18, 'Vibrante y atrevido', 'frontend/img/icons/rayo.svg', 5, 0, 'Color y movimiento', 'rayo'),
(92, 18, 'Tecnológico', 'frontend/img/icons/capas.svg', 6, 0, 'Preciso y contemporáneo', 'capas'),
(93, 11, 'Marca de referencia 1 (opcional)', NULL, 1, 0, 'Campo de texto. Ejemplo: Ej.: Nike o https://www.marca.com', 'link'),
(94, 11, 'Marca de referencia 2 (opcional)', NULL, 2, 0, 'Campo de texto. Ejemplo: una marca con una identidad visual que te guste', 'star'),
(95, 11, 'Marca de referencia 3 (opcional)', NULL, 3, 0, 'Campo de texto. Ejemplo: Nombre de marca o enlace', 'star'),
(96, 11, 'No tengo marcas de referencia', NULL, 4, 1, 'Casilla. Puedes dejar los campos vacíos y continuar con el briefing.', NULL),
(97, 19, 'Enlace a una web (opcional)', NULL, 1, 0, 'Campo de texto. Ejemplo: https://ejemplo.com', 'link'),
(98, 19, 'Imagen o referencia visual (opcional)', 'frontend/img/icons/descargar.svg', 2, 0, 'Subida de archivo. JPG o PNG, máximo 5 MB', 'descargar'),
(99, 20, 'No, eso es todo', NULL, 1, 0, 'Ya he indicado lo necesario', 'check'),
(100, 20, 'Sí, tengo algo que añadir', NULL, 2, 0, 'Quiero escribir un detalle. Abre el campo «Tu comentario» (máximo 500 caracteres)', 'plus'),
(101, 20, 'Tu comentario', 'frontend/img/icons/texto.svg', 3, 1, 'Campo de texto condicional; máximo 500 caracteres', 'texto'),
(102, 1, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(103, 2, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(104, 3, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(105, 4, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(106, 5, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(107, 6, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(108, 7, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(109, 8, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(110, 9, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(111, 10, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(112, 12, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(113, 13, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(114, 14, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(115, 15, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(116, 16, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(117, 17, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(118, 18, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil'),
(119, 20, 'Ninguna de estas opciones', NULL, 99, 1, 'Escribir mi propia respuesta', 'pencil');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `plan`
--

CREATE TABLE `plan` (
  `id` int(11) NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `precio_mensual` decimal(8,2) DEFAULT 0.00,
  `nivel_briefing` tinyint(4) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `plan`
--

INSERT INTO `plan` (`id`, `nombre`, `descripcion`, `precio_mensual`, `nivel_briefing`) VALUES
(1, 'Basic', 'Plan básico con funciones esenciales', 0.00, 1),
(2, 'Medium', 'Plan intermedio con más opciones', 9.99, 2),
(3, 'Premium', 'Acceso completo a todas las funciones', 19.99, 3);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pregunta`
--

CREATE TABLE `pregunta` (
  `id` int(11) NOT NULL,
  `id_plan` int(11) DEFAULT NULL,
  `texto` text NOT NULL,
  `tipo` varchar(50) DEFAULT NULL,
  `orden` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `pregunta`
--

INSERT INTO `pregunta` (`id`, `id_plan`, `texto`, `tipo`, `orden`) VALUES
(1, NULL, '¿Cuál es el nombre de tu empresa o proyecto?', 'texto', 1),
(2, NULL, '¿A qué sector pertenece tu negocio?', 'texto', 2),
(3, NULL, '¿Cuál es el público objetivo principal?', 'texto', 3),
(4, NULL, '¿Qué valores o conceptos quieres transmitir con tu marca?', 'texto', 4),
(5, NULL, '¿Tienes preferencias de colores o colores que quieras evitar?', 'texto', 5),
(6, NULL, '¿Tienes referencias visuales de logos que te gusten?', 'texto', 6),
(7, NULL, '¿Qué estilo gráfico prefieres? (Moderno, clásico, minimalista)', 'texto', 7),
(8, NULL, '¿El logo llevará solo símbolo, solo texto, o ambos?', 'texto', 8),
(9, NULL, '¿Dónde se usará principalmente el logo? (Web, redes, impresión)', 'texto', 9),
(10, NULL, '¿Tienes algún plazo de entrega o consideración adicional?', 'texto', 10);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `preguntas`
--

CREATE TABLE `preguntas` (
  `id` int(11) NOT NULL,
  `pregunta` text NOT NULL,
  `descripcion` text DEFAULT NULL,
  `orden` int(11) NOT NULL,
  `tipo_respuesta` varchar(30) DEFAULT 'opciones',
  `activa` tinyint(1) DEFAULT 1,
  `seccion` varchar(80) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `preguntas`
--

INSERT INTO `preguntas` (`id`, `pregunta`, `descripcion`, `orden`, `tipo_respuesta`, `activa`, `seccion`) VALUES
(1, '¿Qué necesitas crear o mejorar?', 'Selecciona la opción que mejor describa tu proyecto.', 1, 'unica', 1, 'Proyecto'),
(2, '¿En qué situación se encuentra tu proyecto?', 'Elige la opción que más se ajuste a tu momento actual.', 2, 'unica', 1, 'Proyecto'),
(3, '¿Qué quieres conseguir principalmente?', 'Elige tu objetivo principal.', 3, 'unica', 1, 'Objetivos'),
(4, '¿Cómo describirías tu marca?', 'Elige las palabras que mejor te representan.', 4, 'multiple', 1, 'Marca'),
(5, 'Si tu marca fuera una persona, ¿cómo sería?', 'Imagina cómo hablaría, actuaría y trataría a los demás.', 5, 'unica', 1, 'Marca'),
(6, '¿Qué te gustaría evitar transmitir?', 'Selecciona los estilos que no encajan con tu marca.', 6, 'multiple', 1, 'Marca'),
(7, '¿A quién quieres llegar principalmente?', 'Elige el público que más se parece a tus clientes.', 7, 'unica', 1, 'Público'),
(8, '¿Qué tipo de personas son tus clientes ideales?', 'Selecciona el perfil que mejor los representa.', 8, 'unica', 1, 'Público'),
(9, '¿Qué valoran más tus clientes?', 'Piensa en lo que les hace elegir una marca como la tuya.', 9, 'multiple', 1, 'Público'),
(10, '¿Cómo quieres diferenciarte de otras marcas?', 'Elige las fortalezas que te gustaría destacar.', 10, 'multiple', 1, 'Competencia'),
(11, '¿Qué marcas te inspiran o se parecen a lo que buscas?', 'Puedes indicar hasta tres marcas o compartir un enlace.', 11, 'texto', 1, 'Competencia'),
(12, '¿Qué estilo visual te representa más?', 'Elige el estilo que más se acerque a lo que imaginas.', 12, 'unica', 1, 'Estilo'),
(13, '¿Qué colores te representan más?', 'Elige una paleta o explica qué colores prefieres.', 13, 'multiple', 1, 'Estilo'),
(14, '¿Qué estilo visual quieres evitar?', 'Selecciona los estilos que no encajan con tu marca.', 14, 'multiple', 1, 'Estilo'),
(15, '¿Qué tipo de tipografía te gusta más?', 'Fíjate en la sensación que transmite cada estilo de letra.', 15, 'unica', 1, 'Estilo'),
(16, '¿Qué tipo de logotipo prefieres?', 'Elige una idea inicial; el diseñador la desarrollará contigo.', 16, 'unica', 1, 'Estilo'),
(17, '¿Qué imágenes o recursos encajan con tu marca?', 'Elige las referencias que te gustaría explorar.', 17, 'multiple', 1, 'Referencias'),
(18, '¿Qué ambiente visual te atrae más?', 'Escoge la atmósfera que mejor conecte con tu marca.', 18, 'unica', 1, 'Referencias'),
(19, '¿Tienes alguna referencia visual que quieras compartir?', 'Es opcional: puedes dejar los campos vacíos y continuar.', 19, 'texto', 1, 'Referencias'),
(20, '¿Hay algo más que debamos tener en cuenta?', 'Añade cualquier detalle importante que no hayamos preguntado.', 20, 'unica', 1, 'Info adicional');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `preguntas_briefing`
--

CREATE TABLE `preguntas_briefing` (
  `id` int(11) NOT NULL,
  `pregunta_id` int(11) NOT NULL,
  `tipo_briefing` enum('sencillo','intermedio','completo') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `preguntas_briefing`
--

INSERT INTO `preguntas_briefing` (`id`, `pregunta_id`, `tipo_briefing`) VALUES
(1, 1, 'sencillo'),
(2, 1, 'intermedio'),
(3, 1, 'completo'),
(4, 2, 'intermedio'),
(5, 2, 'completo'),
(6, 3, 'sencillo'),
(7, 3, 'intermedio'),
(8, 3, 'completo'),
(9, 4, 'sencillo'),
(10, 4, 'intermedio'),
(11, 4, 'completo'),
(12, 5, 'intermedio'),
(13, 5, 'completo'),
(14, 6, 'completo'),
(15, 7, 'sencillo'),
(16, 7, 'intermedio'),
(17, 7, 'completo'),
(18, 8, 'intermedio'),
(19, 8, 'completo'),
(20, 9, 'intermedio'),
(21, 9, 'completo'),
(22, 10, 'intermedio'),
(23, 10, 'completo'),
(24, 11, 'sencillo'),
(25, 11, 'intermedio'),
(26, 11, 'completo'),
(27, 12, 'sencillo'),
(28, 12, 'intermedio'),
(29, 12, 'completo'),
(30, 13, 'sencillo'),
(31, 13, 'intermedio'),
(32, 13, 'completo'),
(33, 14, 'intermedio'),
(34, 14, 'completo'),
(35, 15, 'completo'),
(36, 16, 'completo'),
(37, 17, 'completo'),
(38, 18, 'completo'),
(39, 19, 'completo'),
(40, 20, 'sencillo'),
(41, 20, 'intermedio'),
(42, 20, 'completo');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proyecto`
--

CREATE TABLE `proyecto` (
  `id` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `id_disenador` int(11) DEFAULT NULL,
  `id_cliente` int(11) DEFAULT NULL,
  `nombre_logo` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `colores` varchar(255) DEFAULT NULL,
  `sector` varchar(100) DEFAULT NULL,
  `estilo` varchar(100) DEFAULT NULL,
  `referencias` text DEFAULT NULL,
  `estado` varchar(50) NOT NULL DEFAULT 'pendiente',
  `fecha_creacion` timestamp NULL DEFAULT current_timestamp(),
  `fecha_actualizacion` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `proyecto`
--

INSERT INTO `proyecto` (`id`, `id_usuario`, `id_disenador`, `id_cliente`, `nombre_logo`, `descripcion`, `colores`, `sector`, `estilo`, `referencias`, `estado`, `fecha_creacion`, `fecha_actualizacion`) VALUES
(1, 1, 3, NULL, 'Marca NovaTech', 'Identidad visual para startup tecnologica', NULL, 'Tecnologia', 'Moderno/Minimalista', NULL, 'en_progreso', '2026-11-09 22:50:09', '2026-11-09 22:50:09');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `recomendacion`
--

CREATE TABLE `recomendacion` (
  `id` int(11) NOT NULL,
  `id_briefing` int(11) NOT NULL,
  `estiloVisual` varchar(150) DEFAULT NULL,
  `tipografia` varchar(150) DEFAULT NULL,
  `paletaColores` varchar(255) DEFAULT NULL,
  `enfoqueConceptual` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `respuesta`
--

CREATE TABLE `respuesta` (
  `id` int(11) NOT NULL,
  `id_briefing` int(11) NOT NULL,
  `id_pregunta` int(11) NOT NULL,
  `valor` text DEFAULT NULL,
  `imagenRef` varchar(255) DEFAULT NULL,
  `fechaRegistro` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuario`
--

CREATE TABLE `usuario` (
  `id` int(11) NOT NULL,
  `id_plan` int(11) DEFAULT 1,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `contrasena` varchar(255) NOT NULL,
  `rol` enum('usuario','disenador') NOT NULL DEFAULT 'usuario',
  `portafolio_url` varchar(255) DEFAULT NULL,
  `fecha_registro` timestamp NULL DEFAULT current_timestamp(),
  `activo` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuario`
--

INSERT INTO `usuario` (`id`, `id_plan`, `nombre`, `email`, `contrasena`, `rol`, `portafolio_url`, `fecha_registro`, `activo`) VALUES
(1, 3, 'Ana Garcia', 'ana@test.com', '$2y$12$gSIeYbIulIAILmQNdmi6DO2Qidg.tO1gbEGWsQSth/GKxjUv8KDiO', 'usuario', NULL, '2026-11-09 22:50:09', 1),
(2, 1, 'Luis Torres', 'luis@test.com', '937e8d5fbb48bd4949536cd65b8d35c426b80d2f830c5c308e2cdec422ae2244', 'usuario', NULL, '2026-11-09 22:50:09', 1),
(3, 1, 'Carlos Ruiz', 'carlos@rogo.com', '$2y$12$MpRHTlPj3NDqe.92uiAQvuHpfwSZN0RcPBCqd3fsocB.x8KTGhfqi', 'disenador', NULL, '2026-11-09 22:50:09', 1),
(4, 1, 'Pepe Gonzalez', 'pepe@test.com', '$2y$12$tfNPCFIbzXaD47dVBWpwc.RSENKP1AifDItQI96uL7UtONS0z8pD.', 'usuario', NULL, '2026-11-28 10:20:50', 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `briefing`
--
ALTER TABLE `briefing`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `id_proyecto` (`id_proyecto`),
  ADD UNIQUE KEY `enlaceUnico` (`enlaceUnico`);

--
-- Indices de la tabla `cliente`
--
ALTER TABLE `cliente`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `opciones_pregunta`
--
ALTER TABLE `opciones_pregunta`
  ADD PRIMARY KEY (`id`),
  ADD KEY `pregunta_id` (`pregunta_id`);

--
-- Indices de la tabla `plan`
--
ALTER TABLE `plan`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `pregunta`
--
ALTER TABLE `pregunta`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_pregunta_plan` (`id_plan`);

--
-- Indices de la tabla `preguntas`
--
ALTER TABLE `preguntas`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `preguntas_briefing`
--
ALTER TABLE `preguntas_briefing`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `pregunta_id` (`pregunta_id`,`tipo_briefing`);

--
-- Indices de la tabla `proyecto`
--
ALTER TABLE `proyecto`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_proyecto_disenador` (`id_disenador`),
  ADD KEY `fk_proyecto_cliente` (`id_cliente`),
  ADD KEY `idx_proyecto_usuario` (`id_usuario`);

--
-- Indices de la tabla `recomendacion`
--
ALTER TABLE `recomendacion`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_recomendacion_briefing` (`id_briefing`);

--
-- Indices de la tabla `respuesta`
--
ALTER TABLE `respuesta`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_respuesta_briefing` (`id_briefing`),
  ADD KEY `fk_respuesta_pregunta` (`id_pregunta`);

--
-- Indices de la tabla `usuario`
--
ALTER TABLE `usuario`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `fk_usuario_plan` (`id_plan`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `briefing`
--
ALTER TABLE `briefing`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `cliente`
--
ALTER TABLE `cliente`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `opciones_pregunta`
--
ALTER TABLE `opciones_pregunta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=120;

--
-- AUTO_INCREMENT de la tabla `plan`
--
ALTER TABLE `plan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `pregunta`
--
ALTER TABLE `pregunta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `preguntas`
--
ALTER TABLE `preguntas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT de la tabla `preguntas_briefing`
--
ALTER TABLE `preguntas_briefing`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=43;

--
-- AUTO_INCREMENT de la tabla `proyecto`
--
ALTER TABLE `proyecto`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `recomendacion`
--
ALTER TABLE `recomendacion`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `respuesta`
--
ALTER TABLE `respuesta`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `usuario`
--
ALTER TABLE `usuario`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `briefing`
--
ALTER TABLE `briefing`
  ADD CONSTRAINT `fk_briefing_proyecto` FOREIGN KEY (`id_proyecto`) REFERENCES `proyecto` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `opciones_pregunta`
--
ALTER TABLE `opciones_pregunta`
  ADD CONSTRAINT `opciones_pregunta_ibfk_1` FOREIGN KEY (`pregunta_id`) REFERENCES `preguntas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `pregunta`
--
ALTER TABLE `pregunta`
  ADD CONSTRAINT `fk_pregunta_plan` FOREIGN KEY (`id_plan`) REFERENCES `plan` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `preguntas_briefing`
--
ALTER TABLE `preguntas_briefing`
  ADD CONSTRAINT `preguntas_briefing_ibfk_1` FOREIGN KEY (`pregunta_id`) REFERENCES `preguntas` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `proyecto`
--
ALTER TABLE `proyecto`
  ADD CONSTRAINT `fk_proyecto_cliente` FOREIGN KEY (`id_cliente`) REFERENCES `cliente` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_proyecto_disenador` FOREIGN KEY (`id_disenador`) REFERENCES `usuario` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_proyecto_usuario` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `recomendacion`
--
ALTER TABLE `recomendacion`
  ADD CONSTRAINT `fk_recomendacion_briefing` FOREIGN KEY (`id_briefing`) REFERENCES `briefing` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `respuesta`
--
ALTER TABLE `respuesta`
  ADD CONSTRAINT `fk_respuesta_briefing` FOREIGN KEY (`id_briefing`) REFERENCES `briefing` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_respuesta_pregunta` FOREIGN KEY (`id_pregunta`) REFERENCES `pregunta` (`id`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `usuario`
--
ALTER TABLE `usuario`
  ADD CONSTRAINT `fk_usuario_plan` FOREIGN KEY (`id_plan`) REFERENCES `plan` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
