# Carta Digital de Navidad

Experiencia web interactiva y personalizada en español para compartir con un equipo usando **un solo enlace** y **cero registros**, publicada en GitHub Pages.

## Enlaces en vivo

- **Carta / enlace del equipo:** https://ryanrey0.github.io/carta-navidad/
- **Panel de administrador:** https://ryanrey0.github.io/carta-navidad/admin.html
- **Historia 1080p (Reel vertical):** https://ryanrey0.github.io/carta-navidad/historia.html

## Qué incluye

- **20 bolas de nieve animadas ilustradas en SVG**, asignadas sin repetir entre integrantes:
  - **Perú (7):** Machu Picchu, Plaza de Armas de Cusco, Puente de los Suspiros (Lima), Plaza de Armas y el Misti (Arequipa), Mirador de Yanahuara (Arequipa), Monasterio de Santa Catalina (Arequipa) y Cañón del Colca (Arequipa).
  - **Monumentos del mundo (5):** Torre Eiffel (París), Coliseo Romano (Roma), Monte Fuji y Pagoda (Japón), Nueva York en Navidad y Big Ben (Londres).
  - **Clásicas navideñas (8):** Cabaña en la nieve, Árbol y regalos, Farol del bosque, Aldea bajo la aurora, Muñeco de nieve, Trineo bajo la luna, Expreso navideño y Faro de invierno.
- **20 paletas de color y 20 mensajes sobrios de equipo** sin repetir para grupos de hasta 20 personas, con **20 deseos** aleatorios.
- **Sobre 3D lacrado**, física de bola de nieve agitable (`DeviceMotionEvent` + toque/botón) con escenas animadas en vivo y **escarcha interactiva** sobre el saludo `¡Hola [Nombre], Feliz Navidad!`.
- **Presentación vertical `9:16` lista para redes sociales** con dos descargas:
  - **Imagen PNG (`1080 × 1920`)**
  - **Video animado de 8 segundos (`720 × 1280`, 30 fps)** vía `MediaRecorder` desde la apertura del sobre lacrado hasta las escenas animadas (MP4 cuando el navegador lo soporta, con respaldo WebM)
- **Historia 1080p (`/historia.html`)**: video vertical `1080 × 1920` que abre el sobre **Para Ti**, recorre las **20 bolas de nieve animadas** en carrusel horizontal con sus mensajes y principios clásicos de animación (anticipación, aplastar/estirar, inercia, arcos y paralaje), y cierra con un mensaje genérico firmado **Con cariño, Bryan**, con modo pantalla limpia y exportación directa en 1080p.
- **Panel de administrador (`/admin.html`)**: pega la lista del equipo (`Nombre`, `Nombre | correo@gmail.com | dedicatoria opcional`), mezcla o personaliza bolas de nieve, colores y mensajes con miniaturas en vivo, exporta/importa respaldo JSON y copia **un único enlace comprimido (`#e=...`)** con acceso privado vía Google o búsqueda por nombre.
