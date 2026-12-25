# Carta Digital de Navidad

Experiencia web interactiva y personalizada en español para compartir con un equipo usando **un solo enlace** y **cero registros**, publicada en GitHub Pages.

## Enlaces en vivo

- **Carta / enlace del equipo:** https://ryanrey0.github.io/carta-navidad/
- **Panel de administrador:** https://ryanrey0.github.io/carta-navidad/admin.html

## Qué incluye

- **16 bolas de nieve ilustradas en SVG**, asignadas sin repetir entre integrantes:
  - **Perú (3):** Machu Picchu, Plaza de Armas de Cusco y Puente de los Suspiros (Lima).
  - **Monumentos del mundo (5):** Torre Eiffel (París), Coliseo Romano (Roma), Monte Fuji y Pagoda (Japón), Nueva York en Navidad y Big Ben (Londres).
  - **Clásicas navideñas (8):** Cabaña en la nieve, Árbol y regalos, Farol del bosque, Aldea bajo la aurora, Muñeco de nieve, Trineo bajo la luna, Expreso navideño y Faro de invierno.
- **Sobre 3D lacrado**, física de bola de nieve agitable (`DeviceMotionEvent` + toque/botón) y **escarcha interactiva** sobre el saludo `¡Hola [Nombre], Feliz Navidad!`.
- **Presentación vertical `9:16` lista para redes sociales** con dos descargas:
  - **Imagen PNG (`1080 × 1920`)**
  - **Video animado de 5 segundos (`720 × 1280`, 30 fps)** vía `MediaRecorder` (MP4 cuando el navegador lo soporta, con respaldo WebM)
- **Panel de administrador (`/admin.html`)**: pega la lista del equipo (`Nombre` o `Nombre | dedicatoria opcional`), mezcla o personaliza bolas de nieve con miniaturas en vivo, exporta/importa respaldo JSON y copia **un único enlace comprimido (`#e=...`)** para todo el grupo.
