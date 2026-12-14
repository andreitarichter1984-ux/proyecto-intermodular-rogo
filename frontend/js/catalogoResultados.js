// Catálogo visual de la pantalla Resultados (Figma R02–R05).
// El motor de recomendaciones solo devuelve nombres ("Tonos naturales", "Serif fina"…).
// Aquí guardamos lo que se dibuja para cada nombre. Para cambiar un color, solo se toca este archivo.

const CATALOGO_PALETAS = {
    'Tonos naturales': {
        principal: [
            { nombre: 'Verde hoja', hex: '#2E703C', claves: 'Naturaleza · Frescura' },
            { nombre: 'Verde salvia', hex: '#A8B995', claves: 'Equilibrio · Bienestar' },
            { nombre: 'Beige natural', hex: '#F0E2CC', claves: 'Calidez · Simplicidad' },
            { nombre: 'Marrón café', hex: '#5B3A30', claves: 'Confianza · Calidad' },
            { nombre: 'Crema', hex: '#F8F5EF', claves: 'Limpieza · Amplitud' },
        ],
        secundaria: [
            { nombre: 'Terracota', hex: '#D9826A', claves: 'Energía · Cercanía' },
            { nombre: 'Mostaza suave', hex: '#EBBE5A', claves: 'Optimismo · Calidez' },
            { nombre: 'Azul suave', hex: '#5E9BCB', claves: 'Serenidad · Confianza' },
            { nombre: 'Rosa tierra', hex: '#D9A39A', claves: 'Suavidad · Cuidado' },
            { nombre: 'Gris piedra', hex: '#8E8C88', claves: 'Neutralidad · Solidez' },
        ],
        uso: 'Usar verde hoja como color principal, crema como fondo y marrón café para aportar contraste. Reservar los tonos secundarios para campañas y acentos.',
    },
    'Tonos cálidos': {
        principal: [
            { nombre: 'Naranja mandarina', hex: '#EF8B3C', claves: 'Entusiasmo · Cercanía' },
            { nombre: 'Amarillo sol', hex: '#F2C14E', claves: 'Optimismo · Energía' },
            { nombre: 'Rojo teja', hex: '#C8553D', claves: 'Pasión · Fuerza' },
            { nombre: 'Arena', hex: '#F3E3C3', claves: 'Calidez · Suavidad' },
            { nombre: 'Marrón tostado', hex: '#6B3E26', claves: 'Solidez · Tradición' },
        ],
        secundaria: [
            { nombre: 'Coral', hex: '#F28C7A', claves: 'Alegría · Frescura' },
            { nombre: 'Melocotón', hex: '#F7C59F', claves: 'Amabilidad · Calma' },
            { nombre: 'Oliva', hex: '#8A8B4A', claves: 'Naturalidad · Equilibrio' },
            { nombre: 'Burdeos', hex: '#7A2E3A', claves: 'Elegancia · Intensidad' },
            { nombre: 'Gris cálido', hex: '#A39E93', claves: 'Neutralidad · Calma' },
        ],
        uso: 'Usar naranja mandarina como color principal, arena como fondo y marrón tostado para los textos. Dejar el rojo teja y los secundarios para botones y detalles.',
    },
    'Tonos fríos': {
        principal: [
            { nombre: 'Azul océano', hex: '#1F5F99', claves: 'Confianza · Profesionalidad' },
            { nombre: 'Azul cielo', hex: '#6EC1E4', claves: 'Claridad · Frescura' },
            { nombre: 'Violeta', hex: '#6D5BD0', claves: 'Creatividad · Innovación' },
            { nombre: 'Gris azulado', hex: '#E6EDF3', claves: 'Limpieza · Orden' },
            { nombre: 'Azul noche', hex: '#14213D', claves: 'Seriedad · Solidez' },
        ],
        secundaria: [
            { nombre: 'Turquesa', hex: '#2BB3A3', claves: 'Energía · Modernidad' },
            { nombre: 'Lavanda', hex: '#B8B1E8', claves: 'Calma · Suavidad' },
            { nombre: 'Verde menta', hex: '#A8E6CF', claves: 'Frescura · Salud' },
            { nombre: 'Plata', hex: '#C0C6CC', claves: 'Tecnología · Precisión' },
            { nombre: 'Coral suave', hex: '#F29E8E', claves: 'Cercanía · Contraste' },
        ],
        uso: 'Usar azul océano como color principal, gris azulado como fondo y azul noche para los textos. El violeta y los secundarios funcionan bien en botones y gráficos.',
    },
    'Tonos pastel': {
        principal: [
            { nombre: 'Rosa empolvado', hex: '#F7C5D5', claves: 'Dulzura · Cuidado' },
            { nombre: 'Lila', hex: '#D9C9F2', claves: 'Calma · Creatividad' },
            { nombre: 'Menta', hex: '#A8E6D8', claves: 'Frescura · Bienestar' },
            { nombre: 'Melocotón', hex: '#FAD6B8', claves: 'Calidez · Amabilidad' },
            { nombre: 'Marfil', hex: '#FFF8F0', claves: 'Luz · Limpieza' },
        ],
        secundaria: [
            { nombre: 'Azul bebé', hex: '#BFD7F2', claves: 'Serenidad · Suavidad' },
            { nombre: 'Amarillo vainilla', hex: '#F8E9A1', claves: 'Alegría · Ternura' },
            { nombre: 'Verde agua', hex: '#CDEBD5', claves: 'Frescura · Calma' },
            { nombre: 'Gris perla', hex: '#D9D9E0', claves: 'Neutralidad · Elegancia' },
            { nombre: 'Ciruela', hex: '#8E6C8A', claves: 'Contraste · Profundidad' },
        ],
        uso: 'Usar los pastel en fondos y superficies, marfil como base y ciruela para los textos: los pastel solos no se leen bien sobre blanco.',
    },
    'Contraste y energía': {
        principal: [
            { nombre: 'Índigo', hex: '#4338CA', claves: 'Fuerza · Modernidad' },
            { nombre: 'Naranja vivo', hex: '#F59E0B', claves: 'Energía · Acción' },
            { nombre: 'Rojo intenso', hex: '#EF4444', claves: 'Pasión · Urgencia' },
            { nombre: 'Negro tinta', hex: '#111827', claves: 'Contraste · Solidez' },
            { nombre: 'Blanco', hex: '#FFFFFF', claves: 'Claridad · Espacio' },
        ],
        secundaria: [
            { nombre: 'Fucsia', hex: '#DB2777', claves: 'Atrevimiento · Diversión' },
            { nombre: 'Verde lima', hex: '#84CC16', claves: 'Vitalidad · Frescura' },
            { nombre: 'Cian', hex: '#06B6D4', claves: 'Tecnología · Dinamismo' },
            { nombre: 'Amarillo eléctrico', hex: '#FACC15', claves: 'Optimismo · Atención' },
            { nombre: 'Gris grafito', hex: '#4B5563', claves: 'Equilibrio · Solidez' },
        ],
        uso: 'Usar índigo como color principal sobre fondo blanco y negro tinta para los textos. El naranja y el rojo, solo como acentos, para que no compitan entre sí.',
    },
    'Blanco y negro': {
        principal: [
            { nombre: 'Negro', hex: '#111827', claves: 'Elegancia · Autoridad' },
            { nombre: 'Gris carbón', hex: '#374151', claves: 'Seriedad · Equilibrio' },
            { nombre: 'Gris medio', hex: '#9CA3AF', claves: 'Neutralidad · Calma' },
            { nombre: 'Gris claro', hex: '#E5E7EB', claves: 'Orden · Limpieza' },
            { nombre: 'Blanco', hex: '#FFFFFF', claves: 'Pureza · Espacio' },
        ],
        secundaria: [
            { nombre: 'Dorado suave', hex: '#C8A96A', claves: 'Lujo · Detalle' },
            { nombre: 'Azul tinta', hex: '#1E3A5F', claves: 'Confianza · Seriedad' },
            { nombre: 'Rojo burdeos', hex: '#7F1D1D', claves: 'Carácter · Elegancia' },
            { nombre: 'Verde bosque', hex: '#1F4D3A', claves: 'Tradición · Naturaleza' },
            { nombre: 'Beige papel', hex: '#F3EFE6', claves: 'Calidez · Clásico' },
        ],
        uso: 'Usar negro y blanco como base y los grises para crear jerarquía. Elegir solo un color secundario como acento para que la identidad siga siendo sobria.',
    },
};

// Tipografía (Figma R04): 3 combinaciones de fuentes por cada tipo que puede recomendar el motor
const CATALOGO_TIPOGRAFIAS = {
    'Sans serif geométrica': {
        combinaciones: [
            { titulo: 'Montserrat', texto: 'Lora', rasgos: ['Moderna y legible', 'Buena legibilidad', 'Versátil y actual'] },
            { titulo: 'Poppins', texto: 'Playfair Display', rasgos: ['Moderna y cercana', 'Contraste elegante', 'Ideal para títulos'] },
            { titulo: 'Raleway', texto: 'Cormorant Garamond', rasgos: ['Moderna y sofisticada', 'Buena legibilidad', 'Estilo premium'] },
        ],
        orientacion: 'Combinar una sans serif geométrica para títulos con una serif cálida para mensajes destacados. Verificar licencias y legibilidad en tamaños pequeños.',
    },
    'Serif fina': {
        combinaciones: [
            { titulo: 'Playfair Display', texto: 'Lato', rasgos: ['Elegante y clásica', 'Gran contraste', 'Textos fáciles de leer'] },
            { titulo: 'Cormorant Garamond', texto: 'Montserrat', rasgos: ['Refinada y ligera', 'Estilo editorial', 'Sensación premium'] },
            { titulo: 'Libre Baskerville', texto: 'Source Sans 3', rasgos: ['Sobria y elegante', 'Muy legible', 'Equilibrada'] },
        ],
        orientacion: 'Usar la serif fina en títulos grandes, donde luce su detalle, y una sans serif sencilla para textos largos. Evitar la serif fina en tamaños muy pequeños.',
    },
    'Display expresiva': {
        combinaciones: [
            { titulo: 'Righteous', texto: 'Poppins', rasgos: ['Divertida y redondeada', 'Mucha personalidad', 'Textos claros'] },
            { titulo: 'Abril Fatface', texto: 'Lato', rasgos: ['Impactante', 'Ideal para carteles', 'Contraste fuerte'] },
            { titulo: 'Bebas Neue', texto: 'Montserrat', rasgos: ['Atrevida y compacta', 'Gran presencia', 'Moderna'] },
        ],
        orientacion: 'Reservar la display para el logotipo y titulares cortos, y acompañarla de una sans serif neutra para que el conjunto no resulte recargado.',
    },
    'Serif clásica': {
        combinaciones: [
            { titulo: 'Libre Baskerville', texto: 'Lato', rasgos: ['Tradicional y fiable', 'Buena legibilidad', 'Atemporal'] },
            { titulo: 'Lora', texto: 'Raleway', rasgos: ['Clásica y cálida', 'Lectura cómoda', 'Toque actual'] },
            { titulo: 'Merriweather', texto: 'Source Sans 3', rasgos: ['Sólida y seria', 'Pensada para pantalla', 'Muy legible'] },
        ],
        orientacion: 'Usar la serif clásica en títulos y textos destacados para transmitir confianza, y una sans serif para menús, botones y textos de apoyo.',
    },
    'Sans serif minimalista': {
        combinaciones: [
            { titulo: 'Inter', texto: 'Lora', rasgos: ['Limpia y neutra', 'Excelente en pantalla', 'Toque cálido'] },
            { titulo: 'Work Sans', texto: 'Merriweather', rasgos: ['Sencilla y clara', 'Buena legibilidad', 'Equilibrada'] },
            { titulo: 'DM Sans', texto: 'Playfair Display', rasgos: ['Discreta y actual', 'Contraste elegante', 'Versátil'] },
        ],
        orientacion: 'Mantener pocas variaciones de tamaño y peso, con mucho espacio en blanco. Una sola serif como acento basta para dar personalidad.',
    },
    'Caligráfica': {
        combinaciones: [
            { titulo: 'Dancing Script', texto: 'Lato', rasgos: ['Cercana y alegre', 'Trazo natural', 'Textos legibles'] },
            { titulo: 'Great Vibes', texto: 'Raleway', rasgos: ['Elegante y fluida', 'Ideal para firmas', 'Sensación premium'] },
            { titulo: 'Pacifico', texto: 'Poppins', rasgos: ['Desenfadada', 'Mucha personalidad', 'Moderna'] },
        ],
        orientacion: 'Usar la caligráfica solo en el logotipo o en palabras sueltas, nunca en textos largos, y combinarla con una sans serif clara.',
    },
};
// Formas e iconos (Figma R05): según el estilo visual recomendado.
// "piezas" son las figuras que se dibujan con CSS (clases .forma-circulo, .forma-hoja…);
// "iconos" son nombres de archivos de img/icons.
const CATALOGO_FORMAS = {
    'Minimalista': {
        formas: [
            { nombre: 'Geometría pura', piezas: ['circulo', 'cuadrado'], rasgos: ['Orden', 'Claridad', 'Equilibrio'] },
            { nombre: 'Líneas finas', piezas: ['linea', 'linea'], rasgos: ['Ligereza', 'Precisión', 'Sencillez'] },
            { nombre: 'Espacio negativo', piezas: ['anillo'], rasgos: ['Aire', 'Calma', 'Elegancia'] },
            { nombre: 'Bloques simples', piezas: ['cuadrado', 'cuadrado'], rasgos: ['Estructura', 'Firmeza', 'Modernidad'] },
        ],
        iconos: ['capas', 'diana', 'check', 'ojo', 'documento', 'columnas', 'enlace', 'estrella'],
        criterio: 'Usar pocas formas, trazos finos y mucho espacio en blanco. Evitar adornos: cada elemento gráfico debe tener una función clara.',
    },
    'Moderno': {
        formas: [
            { nombre: 'Geometría precisa', piezas: ['cuadrado', 'triangulo'], rasgos: ['Precisión', 'Actualidad', 'Estructura'] },
            { nombre: 'Formas redondeadas', piezas: ['redondeado', 'circulo'], rasgos: ['Amigable', 'Moderna', 'Equilibrio'] },
            { nombre: 'Diagonales', piezas: ['rombo', 'linea'], rasgos: ['Dinamismo', 'Movimiento', 'Energía'] },
            { nombre: 'Módulos', piezas: ['redondeado', 'redondeado'], rasgos: ['Sistema', 'Orden', 'Versátil'] },
        ],
        iconos: ['rayo', 'cohete', 'diana', 'capas', 'bombilla', 'compartir', 'enlace', 'ojo'],
        criterio: 'Combinar geometría limpia con esquinas suaves y un grosor de trazo constante. Los iconos deben compartir la misma rejilla y estilo.',
    },
    'Elegante': {
        formas: [
            { nombre: 'Arcos', piezas: ['arco'], rasgos: ['Armonía', 'Sofisticación', 'Calma'] },
            { nombre: 'Líneas finas', piezas: ['linea', 'linea'], rasgos: ['Delicadeza', 'Detalle', 'Lujo'] },
            { nombre: 'Simetría', piezas: ['rombo', 'circulo'], rasgos: ['Equilibrio', 'Orden', 'Clase'] },
            { nombre: 'Marcos', piezas: ['anillo'], rasgos: ['Exclusividad', 'Enfoque', 'Atemporal'] },
        ],
        iconos: ['corona', 'estrella', 'gota', 'diana', 'escudo', 'ojo', 'corazon', 'sol'],
        criterio: 'Preferir trazos finos, proporciones cuidadas y composiciones simétricas. Usar los adornos con moderación para mantener la sensación premium.',
    },
    'Creativo': {
        formas: [
            { nombre: 'Formas orgánicas', piezas: ['blob', 'circulo'], rasgos: ['Expresión', 'Libertad', 'Cercanía'] },
            { nombre: 'Contraste de tamaños', piezas: ['circulo', 'redondeado'], rasgos: ['Ritmo', 'Sorpresa', 'Energía'] },
            { nombre: 'Formas libres', piezas: ['hoja', 'blob'], rasgos: ['Originalidad', 'Juego', 'Movimiento'] },
            { nombre: 'Collage', piezas: ['triangulo', 'circulo'], rasgos: ['Atrevido', 'Dinámico', 'Diferente'] },
        ],
        iconos: ['bombilla', 'rayo', 'estrella', 'sonrisa', 'corazon', 'cohete', 'sol', 'lapiz'],
        criterio: 'Mezclar formas libres y colores con contraste para dar personalidad. Mantener un mismo grosor de trazo para que el conjunto no se vea desordenado.',
    },
    'Artesanal': {
        formas: [
            { nombre: 'Formas orgánicas', piezas: ['blob', 'circulo'], rasgos: ['Naturaleza', 'Autenticidad', 'Cercanía'] },
            { nombre: 'Formas redondeadas', piezas: ['redondeado', 'circulo'], rasgos: ['Amigable', 'Cálida', 'Equilibrio'] },
            { nombre: 'Geometría suave', piezas: ['arco', 'arco'], rasgos: ['Estabilidad', 'Sencillez', 'Calma'] },
            { nombre: 'Formas botánicas', piezas: ['hoja', 'hoja'], rasgos: ['Natural', 'Fresca', 'Versátil'] },
        ],
        iconos: ['hoja', 'sol', 'gota', 'corazon', 'sonrisa', 'persona', 'packaging', 'estrella'],
        criterio: 'Priorizar trazos sencillos, formas orgánicas y símbolos inspirados en la naturaleza y el origen del producto. Evitar detalles finos en tamaños pequeños.',
    },
    'Clásico': {
        formas: [
            { nombre: 'Simetría', piezas: ['rombo', 'rombo'], rasgos: ['Orden', 'Confianza', 'Tradición'] },
            { nombre: 'Arcos', piezas: ['arco'], rasgos: ['Solidez', 'Herencia', 'Armonía'] },
            { nombre: 'Marcos', piezas: ['anillo'], rasgos: ['Sello', 'Calidad', 'Atemporal'] },
            { nombre: 'Geometría equilibrada', piezas: ['cuadrado', 'circulo'], rasgos: ['Estabilidad', 'Seriedad', 'Claridad'] },
        ],
        iconos: ['escudo', 'corona', 'edificio', 'estrella', 'diana', 'documento', 'check', 'persona'],
        criterio: 'Usar composiciones centradas y simétricas, con sellos y marcos como recurso gráfico. Mantener los iconos sobrios y de trazo uniforme.',
    },
};

// Estilo visual (Figma R03): 4 estilos cercanos al recomendado, con dos palabras clave y una foto (Unsplash) cada uno.
// Si una foto no carga, se ve el mini moodboard con la paleta del cliente.
const CATALOGO_ESTILOS = {
    'Minimalista': [
        { nombre: 'Minimalista puro', claves: 'Espacio en blanco · Orden', imagen: 'https://images.unsplash.com/photo-1517816743773-6e0fd518b4a6?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Escandinavo', claves: 'Luz · Calidez', imagen: 'https://images.unsplash.com/photo-1605774337664-7a846e9cdf17?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Monocromo', claves: 'Contraste · Sobriedad', imagen: 'https://images.unsplash.com/photo-1507421056395-518dddcab93c?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Geométrico limpio', claves: 'Precisión · Estructura', imagen: 'https://images.unsplash.com/photo-1515155075601-23009d0cb6d4?w=800&q=60&auto=format&fit=crop' },
    ],
    'Moderno': [
        { nombre: 'Moderno y limpio', claves: 'Líneas limpias · Contemporáneo', imagen: 'https://images.unsplash.com/photo-1774953037913-af0cf688491a?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Tecnológico', claves: 'Innovación · Precisión', imagen: 'https://images.unsplash.com/photo-1757466762489-52fea38071ad?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Flat colorido', claves: 'Color · Simplicidad', imagen: 'https://images.unsplash.com/photo-1758035453674-f9091ea34c3f?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Corporativo actual', claves: 'Confianza · Claridad', imagen: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&q=60&auto=format&fit=crop' },
    ],
    'Elegante': [
        { nombre: 'Lujo discreto', claves: 'Detalles finos · Premium', imagen: 'https://images.unsplash.com/photo-1549439602-43ebca2327af?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Editorial', claves: 'Tipografía · Composición', imagen: 'https://images.unsplash.com/photo-1592966719124-2ca2978ba325?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Art déco', claves: 'Simetría · Glamour', imagen: 'https://images.unsplash.com/photo-1681057575281-e6a14449e0c5?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Clásico refinado', claves: 'Atemporal · Sobrio', imagen: 'https://images.unsplash.com/photo-1561047741-8999b48b20d2?w=800&q=60&auto=format&fit=crop' },
    ],
    'Creativo': [
        { nombre: 'Expresivo', claves: 'Color · Personalidad', imagen: 'https://images.unsplash.com/photo-1532540983331-3260f8487880?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Ilustrado', claves: 'Dibujo · Cercanía', imagen: 'https://images.unsplash.com/photo-1611150257812-e2296b43202b?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Collage', claves: 'Mezcla · Sorpresa', imagen: 'https://images.unsplash.com/photo-1697224687385-5a6263118fbc?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Pop', claves: 'Energía · Atrevimiento', imagen: 'https://images.unsplash.com/photo-1756421637139-3f717f5e8410?w=800&q=60&auto=format&fit=crop' },
    ],
    'Artesanal': [
        { nombre: 'Natural y orgánico', claves: 'Texturas naturales · Botánica', imagen: 'https://images.unsplash.com/photo-1525498128493-380d1990a112?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Minimalista cálido', claves: 'Simplicidad · Espacios amplios', imagen: 'https://images.unsplash.com/photo-1772442364639-20fe5e5438a1?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Rústico', claves: 'Madera · Tradición', imagen: 'https://images.unsplash.com/photo-1774621205274-3b1e348261ad?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Hecho a mano', claves: 'Trazos · Autenticidad', imagen: 'https://images.unsplash.com/photo-1609881583302-61548332039c?w=800&q=60&auto=format&fit=crop' },
    ],
    'Clásico': [
        { nombre: 'Tradicional', claves: 'Herencia · Confianza', imagen: 'https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Vintage', claves: 'Nostalgia · Carácter', imagen: 'https://images.unsplash.com/photo-1518893883800-45cd0954574b?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Institucional', claves: 'Seriedad · Solidez', imagen: 'https://images.unsplash.com/photo-1764345090443-6c45ed9f41e6?w=800&q=60&auto=format&fit=crop' },
        { nombre: 'Heráldico', claves: 'Sellos · Prestigio', imagen: 'https://images.unsplash.com/photo-1646568779353-b9d2b903b3e1?w=800&q=60&auto=format&fit=crop' },
    ],
};

// Fotos de referencia (Unsplash) por estilo: 6 enlaces cada uno.
// Si un estilo no tiene fotos (o no cargan), se ven los degradados de la paleta.
const CATALOGO_REFERENCIAS = {
    'Minimalista': [
        'https://images.unsplash.com/photo-1784012980517-005c26585344?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1783685157642-ec5a1b54b922?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1763046289892-857b83dc070f?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1765498069015-aaf7e6bc1759?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1621619856624-42fd193a0661?w=800&q=60&auto=format&fit=crop',
    ],
    'Moderno': [
        'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1523961131990-5ea7c61b2107?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1770575472023-e123684a315a?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1531972111231-7482a960e109?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1760784016748-79421d6f8e74?w=800&q=60&auto=format&fit=crop',
    ],
    'Elegante': [
        'https://images.unsplash.com/photo-1738664926458-d8ca7f56549f?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1653823357555-ca67b53821be?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1630587148265-761cbd139043?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1758915753451-b478b4e6f920?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1613235120967-e2c32a7da2c7?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1700221458834-e0ba7b3849a2?w=800&q=60&auto=format&fit=crop',
    ],
    'Creativo': [
        'https://images.unsplash.com/photo-1613463639651-4aca3f3dd83e?w=800&q=60&auto=format&fit=crop',  // creative studio
        'https://images.unsplash.com/photo-1716147182002-8a6b1430a760?w=800&q=60&auto=format&fit=crop',  // pastel colors
        'https://images.unsplash.com/photo-1665933078635-0a7cd3487bf3?w=800&q=60&auto=format&fit=crop',  // bakery colorful
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=60&auto=format&fit=crop',  // art supplies
        'https://images.unsplash.com/photo-1669328598481-2d514b77c771?w=800&q=60&auto=format&fit=crop',  // colorful pattern
        'https://images.unsplash.com/photo-1780736309258-2587e2821123?w=800&q=60&auto=format&fit=crop',  // handmade
    ],
    'Artesanal': [
        'https://images.unsplash.com/photo-1631125915902-d8abe9225ff2?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1618574760337-2750f6251d20?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1744104135578-6768f2061be1?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1506806732259-39c2d0268443?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1503149779833-1de50ebe5f8a?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1537165924986-cc3568f5d454?w=800&q=60&auto=format&fit=crop',
    ],
    'Clásico': [
        'https://images.unsplash.com/photo-1521920592574-49e0b121c964?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1757368080834-6a46c46f41a0?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1774891937579-53b8cd45516f?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1523966211575-eb4a01e7dd51?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1759732419233-5b84c4cb5a9c?w=800&q=60&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1676517201570-beb8e2f36ede?w=800&q=60&auto=format&fit=crop',
    ],
};