<?php
// Pruebas del motor de recomendaciones. No necesitan base de datos ni librerías.
// Se ejecutan desde la carpeta del proyecto con:  php backend/tests/RecommendEngineTest.php

require_once __DIR__ . '/../controllers/RecommendEngine.php';

$fallos = 0;
$total = 0;

function comprobar(string $nombre, bool $condicion, string $detalle = ''): void
{
    global $fallos, $total;
    $total++;
    if ($condicion) {
        echo "OK     $nombre\n";
    } else {
        $fallos++;
        echo "FALLA  $nombre" . ($detalle !== '' ? " -> $detalle" : '') . "\n";
    }
}

// Atajo: opción elegida en una pregunta.
function op(int $pregunta, string $texto): array
{
    return ['pregunta_id' => $pregunta, 'texto' => $texto];
}

// 1. Un cliente claramente minimalista
$r = recomendacion_calcular([op(12, 'Minimalista'), op(13, 'Blanco y negro'), op(15, 'Minimalista'), op(18, 'Luminoso y limpio')]);
comprobar('Minimalista: estilo', str_starts_with($r['estilo'], 'Minimalista'), (string) $r['estilo']);
comprobar('Minimalista: tipografía', str_starts_with($r['tipografia'], 'Sans serif minimalista'), (string) $r['tipografia']);
comprobar('Minimalista: paleta', str_starts_with($r['paleta'], 'Blanco y negro'), (string) $r['paleta']);

// 2. Un cliente elegante
$r = recomendacion_calcular([op(4, 'Elegante'), op(5, 'Elegante y sofisticada'), op(12, 'Elegante'), op(15, 'Elegante'), op(18, 'Premium y sobrio')]);
comprobar('Elegante: estilo', str_starts_with($r['estilo'], 'Elegante'), (string) $r['estilo']);
comprobar('Elegante: tipografía', str_starts_with($r['tipografia'], 'Serif fina'), (string) $r['tipografia']);

// 3. Lo que se quiere evitar resta puntos: quiere estilo clásico pero evita lo anticuado
$sin = recomendacion_calcular([op(12, 'Clásico'), op(15, 'Clásica')]);
$con = recomendacion_calcular([op(12, 'Clásico'), op(15, 'Clásica'), op(14, 'Anticuado'), op(6, 'Anticuada')]);
comprobar('Sin evitar nada gana el clásico', str_starts_with($sin['estilo'], 'Clásico'), (string) $sin['estilo']);
comprobar('Evitar lo anticuado resta puntos al clásico', !str_starts_with((string) $con['estilo'], 'Clásico'), (string) $con['estilo']);

// 4. La explicación cita lo que dijo el cliente
$r = recomendacion_calcular([op(12, 'Creativo'), op(13, 'Contraste y energía')]);
comprobar('La explicación menciona la respuesta del cliente', str_contains($r['enfoque'], 'elige un estilo creativo'), $r['enfoque']);
comprobar('Hay enfoque conceptual', str_contains($r['enfoque'], 'Enfoque conceptual:'), $r['enfoque']);

// 5. Sin respuestas útiles no se inventa nada
$r = recomendacion_calcular([]);
comprobar('Sin respuestas: sin estilo', $r['estilo'] === null);
comprobar('Sin respuestas: mensaje claro', str_contains($r['enfoque'], 'Todavía no hay respuestas suficientes'));
$r = recomendacion_calcular([op(12, 'Ninguna de estas opciones'), op(3, 'Conseguir clientes')]);
comprobar('Opciones sin regla se ignoran', $r['estilo'] === null);

// 6. Desempate: con los mismos puntos gana el primero de la lista (Minimalista antes que Moderno)
$r = recomendacion_calcular([op(12, 'Minimalista'), op(12, 'Moderno')]);
comprobar('Empate: gana el primero de la lista', str_starts_with($r['estilo'], 'Minimalista'), (string) $r['estilo']);
comprobar('Empate: se indica la alternativa', str_contains($r['estilo'], 'alternativa: moderno'), (string) $r['estilo']);

// 7. Sin alternativa cuando la diferencia es clara
$r = recomendacion_calcular([op(12, 'Elegante'), op(15, 'Elegante'), op(4, 'Elegante'), op(18, 'Premium y sobrio')]);
comprobar('Sin alternativa si el ganador destaca', !str_contains($r['estilo'], 'alternativa'), (string) $r['estilo']);

// 8. Todas las reglas apuntan a candidatos que existen
$bien = true;
foreach (recomendacion_reglas() as $pregunta => $opciones) {
    foreach ($opciones as $texto => $regla) {
        foreach (['estilo' => REC_ESTILOS, 'tipografia' => REC_TIPOGRAFIAS, 'paleta' => REC_PALETAS] as $cat => $lista) {
            foreach (array_keys($regla[$cat] ?? []) as $candidato) {
                if (!in_array($candidato, $lista, true)) {
                    $bien = false;
                    echo "       regla con candidato desconocido: pregunta $pregunta, '$texto', $cat, '$candidato'\n";
                }
            }
        }
        if (empty($regla['motivo'])) {
            $bien = false;
            echo "       regla sin motivo: pregunta $pregunta, '$texto'\n";
        }
    }
}
comprobar('Las reglas usan candidatos que existen y todas tienen motivo', $bien);

// 7. La explicación no repite frases
$r = recomendacion_calcular([op(4, 'Profesional'), op(4, 'Elegante'), op(4, 'Innovadora'), op(12, 'Moderno')]);
comprobar('No repite el comienzo "describe su marca como"', substr_count($r['enfoque'], 'describe su marca como') === 1, $r['enfoque']);
comprobar('Usa "e" delante de "innovadora"', str_contains($r['enfoque'], 'elegante e innovadora') || str_contains($r['enfoque'], 'profesional e innovadora'), $r['enfoque']);
$r = recomendacion_calcular([op(4, 'Cercana'), op(4, 'Natural')]);
comprobar('Un motivo ya dicho no se repite en otra frase', str_contains($r['enfoque'], 'por los mismos motivos'), $r['enfoque']);

echo "\n" . ($total - $fallos) . " de $total pruebas correctas\n";
exit($fallos === 0 ? 0 : 1);
