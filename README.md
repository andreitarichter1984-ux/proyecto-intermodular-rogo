# Soluciones ROGO

## Prototipo navegable (Figma)
[Abrir el prototipo](https://www.figma.com/proto/ygfcfIKq2HGcSJ9i9ytJ9V/Pantallas-Soluciones-Rogo?node-id=0-1&t=6ixCrIz7B3LhyuE6-1)

## Aplicación desplegada

La aplicación está publicada en un hosting gratuito (InfinityFree):

**https://soluciones-rogo.infinityfreeapp.com**

## Manual de usuario

El manual de usuario está publicado en GitBook:
https://andrea-amador-dam.gitbook.io/rogo-manual-de-usuario

## Vídeo de presentación

[Ver el vídeo de presentación del proyecto](https://youtu.be/ORKB8Ru-63A)

### Usuarios de prueba

| Usuario | Contraseña | Rol | Plan |
|---|---|---|---|
| carlos@rogo.com | rogo1234 | Diseñador | Basic (8 preguntas) |
| ana@test.com | test1234 | Usuario | Premium (20 preguntas) |
| prueba.premium@rogo.com | Prueba2026 | Usuario | Premium, prueba gratuita de 30 días |

El **cliente** no tiene cuenta: responde el briefing desde el enlace único que genera el diseñador (Proyectos → Briefing → Generar enlace).

> **Aviso:** Chrome puede mostrar la página "Sitio peligroso". Es un falso positivo de Google Safe Browsing, habitual en los subdominios de hosting gratuito, y ya se ha notificado a Google. Para entrar, pulsa **Detalles** → **visitar este sitio no seguro**.

## Documentación de prototipado

- [Documento Tareas 2.1 y 2.2](docs/docPrototipado/Tarea_2_1_y_2_2_Fase_Prototipado.pdf)
- [Mockups de las pantallas](docs/mockups/)
- [Diagrama de navegación](docs/navegacion/diagrama_navegacion.pdf)

## Documentación de testeo

- [Diagrama de la técnica de Interacción Constructiva (Figma)](https://www.figma.com/board/KRka5U1YzSmgPUIV64gx7f/Digramas-de-t%C3%A9cnicas-de-testeo?node-id=3-980&t=QrTStEWZxOt9eDgT-4)
- [Diagrama de la técnica de Evaluación del Valor (Figma)](https://www.figma.com/board/KRka5U1YzSmgPUIV64gx7f/Digramas-de-t%C3%A9cnicas-de-testeo?node-id=4-3055&t=QrTStEWZxOt9eDgT-4)

### Banco de pruebas

- [Documento del banco de pruebas (CP-01 a CP-05)](docs/testeo/Banco_de_pruebas.pdf)
- [Vídeo CP-04: el cliente responde el briefing (Interacción Constructiva)](https://youtu.be/RjtgiDwUkMU)
- [Vídeo CP-05: el diseñador obtiene recomendaciones (Evaluación del Valor)](https://youtu.be/PWrWX6_K9s8)

| Caso | Prueba | Tipo | Resultado |
|---|---|---|---|
| CP-01 | Smoke test | Smoke test | Superada |
| CP-02 | Registro de un diseñador | Funcional | Superada, con observación |
| CP-03 | Login con credenciales incorrectas | Funcional (caso negativo) | Superada |
| CP-04 | El cliente responde el briefing | Usabilidad | Superada, con observación |
| CP-05 | El diseñador obtiene recomendaciones | Aceptación | Superada, con observaciones |
  
  
## Descripción del proyecto

Soluciones ROGO es un proyecto académico del Ciclo Formativo de Grado Superior en Desarrollo de Aplicaciones Multiplataforma (DAM).

El objetivo es desarrollar una aplicación web que permita a diseñadores gráficos crear briefings guiados, compartirlos con sus clientes y obtener recomendaciones para definir la identidad visual de sus proyectos.

## Funcionalidades 

- Creación de briefings guiados para clientes.
- Gestión y consulta de proyectos.
- Selección de tres niveles de servicio: Basic, Medium y Premium.
- Generación de recomendaciones de identidad visual a partir de las respuestas del cliente.

## Tecnologías 

- Frontend: HTML, CSS y JavaScript.
- Backend: PHP.
- Base de datos: MySQL.
- Entorno de desarrollo: Visual Studio Code y XAMPP.
- Diseño: Figma.
- Control de versiones: Git y GitHub.
- Dompdf (PDF) y Composer.

## Equipo de trabajo

- Paula Leppanen Socas: Diseño UX/UI.
- Albert Montesinos i Pérez: Desarrollo backend.
- Andrea Katherine Amador Richter: Desarrollo frontend y coordinación general.
- Hugo Alonso Valencia Dávila: Desarrollo backend.

## Estado del proyecto

Aplicación completa, probada en local y desplegada en un servidor público.

| Módulo | Estado |
|---|---|
| Base de datos (`database/briefingtool.sql`) | Implementado y probado |
| Registro, inicio y cierre de sesión | Implementado y probado |
| Panel del diseñador, proyectos y clientes | Implementado y probado |
| Formulario de briefing para el cliente (enlace único) | Implementado y probado |
| Motor de recomendaciones de identidad visual | Implementado y probado (19 pruebas automáticas) |
| Pantalla de resultados | Implementado y probado |
| Exportación del informe a PDF (Dompdf) | Implementado y probado |
| Planes Basic, Medium y Premium, con prueba de 30 días | Implementado y probado |
| Despliegue en servidor público (InfinityFree) | Implementado |

## Estructura del repositorio

```
proyecto-intermodular-rogo/
├── backend/
│   ├── auth.php                  # Registro, login, logout y sesión (JSON)
│   ├── config/
│   │   ├── db.php                # Conexión PDO
│   │   └── db_config.example.php # Plantilla de credenciales
│   └── controllers/              # Proyectos, briefings, clientes y recomendaciones
├── database/
│   └── briefingtool.sql          # Script de creación de la base de datos
├── docs/
│   ├── docPrototipado/           # Documento de las tareas 2.1 y 2.2 (Entregable 4)
│   ├── mockups/                  # Mockups de las pantallas
│   ├── navegacion/               # Diagrama de navegación
│   └── testeo/                   # Banco de pruebas CP-01 a CP-05 (Entregable 5)
├── frontend/
│   ├── index.html                # Inicio de sesión y registro
│   ├── dashboard.html            # Panel del diseñador
│   ├── css/styles.css
│   └── js/                       # auth.js, dashboard.js, briefingForm.js, resultViewer.js
├── Analisis.pdf                  # Análisis heurístico de usabilidad (Entregable 4)
└── README.md
```

## Instalación y ejecución en local

Requisitos: XAMPP 8.2 o superior (Apache, PHP 8.x y MySQL/MariaDB) y Git.

1. Clonar el repositorio dentro de la carpeta `htdocs` de XAMPP:
   ```
   cd C:\xampp\htdocs
   git clone https://github.com/andreitarichter1984-ux/proyecto-intermodular-rogo.git
   ```
2. Abrir el XAMPP Control Panel e iniciar **Apache** y **MySQL**.
3. Crear la base de datos: en http://localhost/phpmyadmin, pestaña **Importar**, seleccionar `database/briefingtool.sql` y pulsar **Continuar**.
4. Copiar `backend/config/db_config.example.php` como `backend/config/db_config.php` y revisar los datos de conexión (en XAMPP: usuario `root` y contraseña vacía). Este archivo no se sube al repositorio.
5. Abrir http://localhost/proyecto-intermodular-rogo/frontend/ y crear una cuenta o entrar con un usuario de prueba:

| Usuario | Contraseña | Rol |
|---|---|---|
| ana@test.com | test1234 | usuario (plan Premium) |
| carlos@rogo.com | rogo1234 | diseñador |

## Flujo de trabajo con Git

- Antes de empezar a trabajar: `git pull` para partir de la última versión.
- Commits pequeños y con mensajes descriptivos.
- No subir credenciales: `db_config.php` está en `.gitignore`.
