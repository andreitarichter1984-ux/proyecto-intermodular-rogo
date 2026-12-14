<?php
// Motor de recomendaciones de ROGO.
//
// No usa inteligencia artificial: aplica unas reglas fijas a las respuestas del cliente.
// Cada opción elegida suma (o resta) puntos a varios candidatos de tres categorías:
// estilo visual, tipografía y paleta de colores. En cada categoría gana el que más puntos suma.
// Cada regla lleva una frase ("motivo") con la que se explica la recomendación al diseñador (mejora CP-05).
//
// Para cambiar el criterio solo hay que editar la tabla de reglas de recomendacion_reglas():
// el resto del código no se toca. Las reglas se identifican por el número de la pregunta y el
// texto de la opción, tal como están en las tablas preguntas y opciones_pregunta.
//
// Este archivo solo define funciones (no escribe nada en pantalla), así que se puede incluir desde
// otros controladores y desde las pruebas (backend/tests/RecommendEngineTest.php).

const REC_ESTILOS = ['Minimalista', 'Moderno', 'Elegante', 'Creativo', 'Artesanal', 'Clásico'];
const REC_TIPOGRAFIAS = ['Sans serif geométrica', 'Serif fina', 'Display expresiva', 'Serif clásica', 'Sans serif minimalista', 'Caligráfica'];
const REC_PALETAS = ['Tonos naturales', 'Tonos cálidos', 'Tonos fríos', 'Tonos pastel', 'Contraste y energía', 'Blanco y negro'];

// Idea de fondo que se propone para cada estilo (parte del enfoque conceptual).
const REC_CONCEPTOS = [
    'Minimalista' => 'esencia y claridad: pocos elementos, mucho espacio en blanco y un mensaje directo',
    'Moderno' => 'actualidad y precisión: formas limpias, geometría y una imagen contemporánea',
    'Elegante' => 'sofisticación atemporal: proporciones cuidadas, detalles finos y sensación premium',
    'Creativo' => 'personalidad y expresión: una identidad original que se atreva a destacar',
    'Artesanal' => 'autenticidad y cercanía: texturas, trazos naturales y un tono humano',
    'Clásico' => 'tradición y confianza: composiciones equilibradas y un aire refinado y duradero',
];

// Puntos y motivo de cada opción. Formato:
//   número de pregunta => [ 'texto de la opción' => [ 'estilo' => [candidato => puntos], 'tipografia' => [...], 'paleta' => [...], 'motivo' => '...' ] ]
// Los puntos negativos son para lo que el cliente quiere evitar.
function recomendacion_reglas(): array
{
    return [
        // Marca
        4 => [
            'Profesional' => ['estilo' => ['Moderno' => 1], 'tipografia' => ['Sans serif geométrica' => 1], 'paleta' => ['Tonos fríos' => 1], 'motivo' => 'describe su marca como profesional'],
            'Cercana' => ['estilo' => ['Artesanal' => 1], 'paleta' => ['Tonos cálidos' => 1], 'motivo' => 'describe su marca como cercana'],
            'Creativa' => ['estilo' => ['Creativo' => 1], 'tipografia' => ['Display expresiva' => 1], 'motivo' => 'describe su marca como creativa'],
            'Elegante' => ['estilo' => ['Elegante' => 1], 'tipografia' => ['Serif fina' => 1], 'motivo' => 'describe su marca como elegante'],
            'Innovadora' => ['estilo' => ['Moderno' => 1], 'tipografia' => ['Sans serif geométrica' => 1], 'motivo' => 'describe su marca como innovadora'],
            'Natural' => ['estilo' => ['Artesanal' => 1], 'paleta' => ['Tonos naturales' => 1], 'motivo' => 'describe su marca como natural'],
        ],
        5 => [
            'Profesional y segura' => ['estilo' => ['Moderno' => 1], 'tipografia' => ['Sans serif geométrica' => 1], 'paleta' => ['Tonos fríos' => 1], 'motivo' => 'imagina su marca como una persona profesional y segura'],
            'Cercana y amable' => ['estilo' => ['Artesanal' => 1], 'paleta' => ['Tonos cálidos' => 1], 'motivo' => 'imagina su marca como una persona cercana y amable'],
            'Creativa y espontánea' => ['estilo' => ['Creativo' => 1], 'tipografia' => ['Display expresiva' => 1], 'motivo' => 'imagina su marca como una persona creativa y espontánea'],
            'Tranquila y natural' => ['estilo' => ['Minimalista' => 1], 'paleta' => ['Tonos naturales' => 1], 'motivo' => 'imagina su marca como una persona tranquila y natural'],
            'Elegante y sofisticada' => ['estilo' => ['Elegante' => 1], 'tipografia' => ['Serif fina' => 1], 'motivo' => 'imagina su marca como una persona elegante y sofisticada'],
            'Enérgica y dinámica' => ['estilo' => ['Creativo' => 1], 'paleta' => ['Contraste y energía' => 1], 'motivo' => 'imagina su marca como una persona enérgica y dinámica'],
        ],
        // Lo que quiere evitar transmitir
        6 => [
            'Demasiado seria' => ['paleta' => ['Tonos fríos' => -1], 'motivo' => 'quiere evitar una imagen fría o distante'],
            'Infantil' => ['tipografia' => ['Caligráfica' => -1, 'Display expresiva' => -1], 'motivo' => 'quiere evitar una imagen infantil'],
            'Anticuada' => ['estilo' => ['Clásico' => -2], 'tipografia' => ['Serif clásica' => -2], 'motivo' => 'quiere evitar una imagen anticuada'],
            'Recargada' => ['estilo' => ['Minimalista' => 1, 'Creativo' => -1], 'motivo' => 'quiere evitar una imagen recargada'],
        ],
        // Diferenciación
        10 => [
            'Más profesional' => ['paleta' => ['Tonos fríos' => 1], 'motivo' => 'quiere diferenciarse por una imagen más profesional'],
            'Más cercano' => ['paleta' => ['Tonos cálidos' => 1], 'motivo' => 'quiere diferenciarse por una relación más cercana'],
            'Más innovador' => ['estilo' => ['Moderno' => 1], 'motivo' => 'quiere diferenciarse por una propuesta más innovadora'],
            'Más exclusivo' => ['estilo' => ['Elegante' => 1], 'paleta' => ['Blanco y negro' => 1], 'motivo' => 'quiere transmitir una imagen más exclusiva'],
            'Más sostenible' => ['estilo' => ['Artesanal' => 1], 'paleta' => ['Tonos naturales' => 1], 'motivo' => 'quiere destacar su compromiso sostenible'],
        ],
        // Estilo
        12 => [
            'Minimalista' => ['estilo' => ['Minimalista' => 3], 'tipografia' => ['Sans serif minimalista' => 1], 'paleta' => ['Blanco y negro' => 1], 'motivo' => 'elige un estilo minimalista, limpio y ordenado'],
            'Moderno' => ['estilo' => ['Moderno' => 3], 'tipografia' => ['Sans serif geométrica' => 1], 'motivo' => 'elige un estilo moderno, actual y versátil'],
            'Elegante' => ['estilo' => ['Elegante' => 3], 'tipografia' => ['Serif fina' => 1], 'paleta' => ['Blanco y negro' => 1], 'motivo' => 'elige un estilo elegante, sofisticado y atemporal'],
            'Creativo' => ['estilo' => ['Creativo' => 3], 'tipografia' => ['Display expresiva' => 1], 'paleta' => ['Contraste y energía' => 1], 'motivo' => 'elige un estilo creativo, original y expresivo'],
            'Artesanal' => ['estilo' => ['Artesanal' => 3], 'tipografia' => ['Caligráfica' => 1], 'paleta' => ['Tonos naturales' => 1], 'motivo' => 'elige un estilo artesanal, natural y auténtico'],
            'Clásico' => ['estilo' => ['Clásico' => 3], 'tipografia' => ['Serif clásica' => 1], 'motivo' => 'elige un estilo clásico, tradicional y refinado'],
        ],
        // Colores
        13 => [
            'Tonos naturales' => ['paleta' => ['Tonos naturales' => 3], 'estilo' => ['Artesanal' => 1], 'motivo' => 'prefiere tonos naturales (verdes y tierras)'],
            'Tonos cálidos' => ['paleta' => ['Tonos cálidos' => 3], 'motivo' => 'prefiere tonos cálidos (amarillos, naranjas y rojos)'],
            'Tonos fríos' => ['paleta' => ['Tonos fríos' => 3], 'estilo' => ['Moderno' => 1], 'motivo' => 'prefiere tonos fríos (azules y violetas)'],
            'Tonos pastel' => ['paleta' => ['Tonos pastel' => 3], 'motivo' => 'prefiere tonos pastel, suaves y delicados'],
            'Contraste y energía' => ['paleta' => ['Contraste y energía' => 3], 'estilo' => ['Creativo' => 1], 'motivo' => 'prefiere colores intensos y de mucho contraste'],
            'Blanco y negro' => ['paleta' => ['Blanco y negro' => 3], 'estilo' => ['Minimalista' => 1], 'motivo' => 'prefiere una paleta sobria en blanco y negro'],
        ],
        // Estilo que quiere evitar
        14 => [
            'Demasiado recargado' => ['estilo' => ['Minimalista' => 1, 'Creativo' => -1], 'motivo' => 'quiere evitar un estilo demasiado recargado'],
            'Muy llamativo' => ['paleta' => ['Contraste y energía' => -2], 'estilo' => ['Creativo' => -1], 'motivo' => 'quiere evitar colores muy llamativos'],
            'Anticuado' => ['estilo' => ['Clásico' => -2], 'tipografia' => ['Serif clásica' => -2], 'motivo' => 'quiere evitar un aspecto anticuado'],
            'Demasiado formal' => ['estilo' => ['Clásico' => -1, 'Elegante' => -1], 'motivo' => 'quiere evitar un aspecto frío o demasiado formal'],
        ],
        // Tipografía
        15 => [
            'Moderna' => ['tipografia' => ['Sans serif geométrica' => 3], 'estilo' => ['Moderno' => 1], 'motivo' => 'prefiere una tipografía moderna, limpia y actual'],
            'Elegante' => ['tipografia' => ['Serif fina' => 3], 'estilo' => ['Elegante' => 1], 'motivo' => 'prefiere una tipografía elegante y sofisticada'],
            'Creativa' => ['tipografia' => ['Display expresiva' => 3], 'estilo' => ['Creativo' => 1], 'motivo' => 'prefiere una tipografía creativa y expresiva'],
            'Clásica' => ['tipografia' => ['Serif clásica' => 3], 'estilo' => ['Clásico' => 1], 'motivo' => 'prefiere una tipografía clásica y tradicional'],
            'Minimalista' => ['tipografia' => ['Sans serif minimalista' => 3], 'estilo' => ['Minimalista' => 1], 'motivo' => 'prefiere una tipografía sencilla y discreta'],
            'Manuscrita' => ['tipografia' => ['Caligráfica' => 3], 'estilo' => ['Artesanal' => 1], 'motivo' => 'prefiere una tipografía manuscrita, cercana y personal'],
        ],
        // Logotipo
        16 => [
            'Solo el nombre' => ['estilo' => ['Minimalista' => 1], 'tipografia' => ['Sans serif minimalista' => 1], 'motivo' => 'prefiere un logotipo con solo el nombre'],
            'Nombre e icono' => ['estilo' => ['Moderno' => 1], 'motivo' => 'prefiere un logotipo con nombre e icono'],
            'Iniciales' => ['estilo' => ['Minimalista' => 1], 'tipografia' => ['Sans serif geométrica' => 1], 'motivo' => 'prefiere un monograma con las iniciales'],
            'Emblema' => ['estilo' => ['Clásico' => 1], 'tipografia' => ['Serif clásica' => 1], 'motivo' => 'prefiere un emblema'],
            'Personaje o mascota' => ['estilo' => ['Creativo' => 1], 'motivo' => 'prefiere un personaje o mascota'],
        ],
        // Recursos visuales
        17 => [
            'Ilustraciones' => ['estilo' => ['Creativo' => 1], 'motivo' => 'le encajan las ilustraciones'],
            'Formas geométricas' => ['estilo' => ['Moderno' => 1], 'tipografia' => ['Sans serif geométrica' => 1], 'motivo' => 'le encajan las formas geométricas'],
            'Texturas naturales' => ['estilo' => ['Artesanal' => 1], 'paleta' => ['Tonos naturales' => 1], 'motivo' => 'le encajan las texturas naturales'],
            'Iconos sencillos' => ['estilo' => ['Minimalista' => 1], 'motivo' => 'le encajan los iconos sencillos'],
            'Tipografía protagonista' => ['tipografia' => ['Display expresiva' => 1], 'motivo' => 'quiere que la tipografía sea protagonista'],
        ],
        // Ambiente visual
        18 => [
            'Luminoso y limpio' => ['estilo' => ['Minimalista' => 2], 'paleta' => ['Tonos pastel' => 1], 'motivo' => 'busca un ambiente luminoso y limpio'],
            'Cálido y acogedor' => ['estilo' => ['Artesanal' => 1], 'paleta' => ['Tonos cálidos' => 2], 'motivo' => 'busca un ambiente cálido y acogedor'],
            'Premium y sobrio' => ['estilo' => ['Elegante' => 2], 'paleta' => ['Blanco y negro' => 1], 'motivo' => 'busca un ambiente premium y sobrio'],
            'Natural y orgánico' => ['estilo' => ['Artesanal' => 2], 'paleta' => ['Tonos naturales' => 2], 'motivo' => 'busca un ambiente natural y orgánico'],
            'Vibrante y atrevido' => ['estilo' => ['Creativo' => 2], 'paleta' => ['Contraste y energía' => 2], 'motivo' => 'busca un ambiente vibrante y atrevido'],
            'Tecnológico' => ['estilo' => ['Moderno' => 2], 'tipografia' => ['Sans serif geométrica' => 1], 'paleta' => ['Tonos fríos' => 1], 'motivo' => 'busca un ambiente tecnológico y contemporáneo'],
        ],
    ];
}

// Une una lista de frases: "a", "a y b", "a, b y c". Delante de "i" o "hi" usa "e" ("elegante e innovadora").
function recomendacion_unir(array $frases): string
{
    $frases = array_values($frases);
    $n = count($frases);
    if ($n === 0) {
        return '';
    }
    if ($n === 1) {
        return $frases[0];
    }
    $ultima = $frases[$n - 1];
    $conjuncion = preg_match('/^h?i(?!e)/iu', $ultima) ? ' e ' : ' y ';
    return implode(', ', array_slice($frases, 0, $n - 1)) . $conjuncion . $ultima;
}

// Comienzos de motivo que se pueden juntar en una sola frase:
// "describe su marca como profesional" + "describe su marca como elegante"
// -> "describe su marca como profesional y elegante".
const REC_PREFIJOS_AGRUPABLES = ['describe su marca como ', 'quiere evitar una imagen ', 'quiere diferenciarse por una ', 'le encajan '];

// Junta los motivos que empiezan igual para no repetir el comienzo de la frase.
function recomendacion_agrupar(array $motivos): array
{
    $grupos = [];
    foreach ($motivos as $motivo) {
        $clave = $motivo;
        $resto = null;
        foreach (REC_PREFIJOS_AGRUPABLES as $prefijo) {
            if (str_starts_with($motivo, $prefijo)) {
                $clave = $prefijo;
                $resto = substr($motivo, strlen($prefijo));
                break;
            }
        }
        if ($resto === null) {
            $grupos[$clave] = null;           // motivo que no se agrupa
        } else {
            $grupos[$clave][] = $resto;       // mismo comienzo: se guarda solo el final
        }
    }
    $frases = [];
    foreach ($grupos as $clave => $restos) {
        $frases[] = $restos === null ? $clave : $clave . recomendacion_unir($restos);
    }
    return $frases;
}

// Elige el ganador de una categoría. Devuelve [nombre, alternativa|null, motivos que sumaron al ganador].
// En caso de empate gana el que aparece antes en la lista de candidatos.
function recomendacion_ganador(array $candidatos, array $puntos, array $motivos): array
{
    $mejor = null;
    foreach ($candidatos as $c) {
        if ($mejor === null || ($puntos[$c] ?? 0) > ($puntos[$mejor] ?? 0)) {
            $mejor = $c;
        }
    }
    if (($puntos[$mejor] ?? 0) <= 0) {
        return [null, null, []];
    }
    $segundo = null;
    foreach ($candidatos as $c) {
        if ($c === $mejor) {
            continue;
        }
        if ($segundo === null || ($puntos[$c] ?? 0) > ($puntos[$segundo] ?? 0)) {
            $segundo = $c;
        }
    }
    // La alternativa solo se menciona si está casi a la par del ganador.
    $alternativa = ($segundo !== null && ($puntos[$segundo] ?? 0) > 0 && ($puntos[$segundo] ?? 0) >= $puntos[$mejor] - 1) ? $segundo : null;
    return [$mejor, $alternativa, array_values(array_unique($motivos[$mejor] ?? []))];
}

// Calcula la recomendación a partir de las opciones elegidas.
// $elegidas: lista de ['pregunta_id' => int, 'texto' => 'texto de la opción'].
// Devuelve ['estilo', 'tipografia', 'paleta', 'enfoque'], con los textos tal y como se guardan en la tabla recomendacion.
function recomendacion_calcular(array $elegidas): array
{
    $reglas = recomendacion_reglas();
    $categorias = ['estilo' => REC_ESTILOS, 'tipografia' => REC_TIPOGRAFIAS, 'paleta' => REC_PALETAS];
    $puntos = ['estilo' => [], 'tipografia' => [], 'paleta' => []];
    $motivos = ['estilo' => [], 'tipografia' => [], 'paleta' => []];

    foreach ($elegidas as $e) {
        $regla = $reglas[(int) $e['pregunta_id']][$e['texto']] ?? null;
        if ($regla === null) {
            continue; // opción sin regla (por ejemplo "Ninguna de estas opciones")
        }
        foreach ($categorias as $cat => $lista) {
            foreach ($regla[$cat] ?? [] as $candidato => $p) {
                $puntos[$cat][$candidato] = ($puntos[$cat][$candidato] ?? 0) + $p;
                if ($p > 0) {
                    $motivos[$cat][$candidato][] = $regla['motivo'];
                }
            }
        }
    }

    $resultado = [];
    foreach ($categorias as $cat => $lista) {
        $resultado[$cat] = recomendacion_ganador($lista, $puntos[$cat], $motivos[$cat]);
    }
    [$estilo, $estiloAlt, $estiloMotivos] = $resultado['estilo'];
    [$tipo, $tipoAlt, $tipoMotivos] = $resultado['tipografia'];
    [$paleta, $paletaAlt, $paletaMotivos] = $resultado['paleta'];

    if ($estilo === null && $tipo === null && $paleta === null) {
        return [
            'estilo' => null, 'tipografia' => null, 'paleta' => null,
            'enfoque' => 'Todavía no hay respuestas suficientes para recomendar un estilo, una tipografía o una paleta.',
        ];
    }

    $explicacion = [];
    $yaDichos = []; // motivos que ya salen en una frase anterior: no se repiten
    $porque = function (array $motivos) use (&$yaDichos): string {
        if (!count($motivos)) {
            return '';
        }
        $nuevos = array_values(array_diff($motivos, $yaDichos));
        if (!count($nuevos)) {
            return ' por los mismos motivos';
        }
        $nuevos = array_slice($nuevos, 0, 3);
        $yaDichos = array_merge($yaDichos, $nuevos);
        return ' porque el cliente ' . recomendacion_unir(recomendacion_agrupar($nuevos));
    };
    if ($estilo !== null) {
        $explicacion[] = 'Estilo ' . mb_strtolower($estilo) . $porque($estiloMotivos) . '.';
    }
    if ($tipo !== null) {
        $explicacion[] = 'Tipografía ' . mb_strtolower($tipo) . $porque($tipoMotivos) . '.';
    }
    if ($paleta !== null) {
        $explicacion[] = 'Paleta de ' . mb_strtolower($paleta) . $porque($paletaMotivos) . '.';
    }
    $enfoque = ($estilo !== null ? 'Enfoque conceptual: ' . REC_CONCEPTOS[$estilo] . '.' . "\n" : '') . implode("\n", $explicacion);

    $texto = function (?string $nombre, ?string $alt): ?string {
        return $nombre === null ? null : ($alt !== null ? $nombre . ' (alternativa: ' . mb_strtolower($alt) . ')' : $nombre);
    };
    return [
        'estilo' => $texto($estilo, $estiloAlt),
        'tipografia' => $texto($tipo, $tipoAlt),
        'paleta' => $texto($paleta, $paletaAlt),
        'enfoque' => $enfoque,
    ];
}

// Lee las respuestas de un briefing, calcula la recomendación y la guarda en la tabla recomendacion
// (una fila por briefing: si ya había una, se sustituye). Devuelve la fila guardada o null si no hay respuestas.
function recomendacion_generar(PDO $pdo, int $idBriefing): ?array
{
    $opciones = [];
    foreach ($pdo->query('SELECT id, pregunta_id, texto FROM opciones_pregunta')->fetchAll(PDO::FETCH_ASSOC) as $o) {
        $opciones[(int) $o['id']] = ['pregunta_id' => (int) $o['pregunta_id'], 'texto' => $o['texto']];
    }

    $stmt = $pdo->prepare('SELECT id_pregunta, valor FROM respuesta WHERE id_briefing = ?');
    $stmt->execute([$idBriefing]);
    $filas = $stmt->fetchAll(PDO::FETCH_ASSOC);
    if (count($filas) === 0) {
        return null;
    }

    $elegidas = [];
    foreach ($filas as $fila) {
        $valor = json_decode((string) $fila['valor'], true);
        foreach ((array) ($valor['opciones'] ?? []) as $idOpcion) {
            if (isset($opciones[(int) $idOpcion])) {
                $elegidas[] = $opciones[(int) $idOpcion];
            }
        }
    }

    $r = recomendacion_calcular($elegidas);

    $pdo->beginTransaction();
    try {
        $pdo->prepare('DELETE FROM recomendacion WHERE id_briefing = ?')->execute([$idBriefing]);
        $pdo->prepare('INSERT INTO recomendacion (id_briefing, estiloVisual, tipografia, paletaColores, enfoqueConceptual) VALUES (?, ?, ?, ?, ?)')
            ->execute([$idBriefing, $r['estilo'], $r['tipografia'], $r['paleta'], $r['enfoque']]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    return recomendacion_leer($pdo, $idBriefing);
}

// Devuelve la recomendación guardada de un briefing (o null si todavía no hay).
function recomendacion_leer(PDO $pdo, int $idBriefing): ?array
{
    $stmt = $pdo->prepare('SELECT id, id_briefing, estiloVisual, tipografia, paletaColores, enfoqueConceptual FROM recomendacion WHERE id_briefing = ? ORDER BY id DESC LIMIT 1');
    $stmt->execute([$idBriefing]);
    $fila = $stmt->fetch(PDO::FETCH_ASSOC);
    return $fila ?: null;
}
