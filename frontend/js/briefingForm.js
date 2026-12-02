// Pantalla del cliente: invitación, preguntas del briefing y confirmación.
// Se abre con briefing-cliente.html?t=TOKEN (el enlace lo genera briefing.js). No necesita sesión.

const API_BRIEFING = '../backend/controllers/BriefingController.php';

// 1. Leer el token de la URL: briefing-cliente.html?t=XXXX
const params = new URLSearchParams(window.location.search);
const token = params.get('t');

// 2. Pedir las preguntas al backend
async function cargarCuestionario() {
    const respuesta = await fetch(`${API_BRIEFING}?action=cuestionario&token=${encodeURIComponent(token)}`);
    const datos = await respuesta.json();
    console.log(datos);   // de momento solo miramos lo que llega
}

cargarCuestionario();