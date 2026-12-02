# Academia Real Romana FC — sitio web

Sitio estático (HTML, CSS y JavaScript sin dependencias), listo para GitHub Pages.

## Páginas
| Archivo | Página |
|---|---|
| `index.html` | Inicio |
| `club.html` | Misión, visión, valores, filosofía y cuerpo técnico |
| `equipos.html` | Programas (Formación / Alto Rendimiento) y equipos |
| `la-estacion.html` | Instalaciones, galería y mapa |
| `inscribete.html` | Pasos, buscador de categoría y formulario de inscripción |
| `donar.html` | Donaciones, apadrinamiento y patrocinios |
| `contacto.html` | Datos de contacto, formulario y mapa |
| `404.html` | Página no encontrada |

Los formularios no necesitan servidor: arman el mensaje y abren WhatsApp con el texto listo para enviar.

## Publicar en GitHub Pages
1. Sube el **contenido de esta carpeta** a la raíz del repositorio (el `index.html` debe quedar en la raíz).
2. En GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. En 1–2 minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.
4. Dominio propio (opcional): en la misma pantalla escribe el dominio en **Custom domain** y crea en tu DNS un registro `CNAME` apuntando a `TU-USUARIO.github.io`.

## Cambios frecuentes
- **WhatsApp, correo y enlace a Dribbli:** al inicio de `js/main.js` (objeto `CLUB`).
- **Categorías por año de nacimiento:** al inicio de `js/main.js` (lista `CATEGORIAS`). Actualízala cada temporada.
- **Colores y tipografías:** variables al inicio de `css/styles.css`.
- **Datos bancarios para donaciones:** en `donar.html`, busca `Por confirmar`.

## Fotos
Van en la carpeta `img/` con estos nombres exactos (JPG, idealmente 1600 px de ancho y menos de 400 KB). Si una foto falta, se ve el escudo sobre fondo azul.

| Archivo | Dónde se usa |
|---|---|
| `la-estacion.jpg` | Portada del inicio, La Estación (vista aérea) |
| `plantel.jpg` | Cabecera de Club y Equipos, imagen al compartir en redes |
| `grupo-abrazo.jpg` | Inicio: Formación 360° |
| `formacion.jpg` · `alto-rendimiento.jpg` | Tarjetas de programas |
| `celebracion.jpg` · `remate.jpg` · `charla.jpg` · `entrenamiento.jpg` · `infantiles.jpg` | Galería y cabeceras |
| `cancha.jpg` · `equipo-torneo.jpg` · `familia.jpg` | Galería de La Estación |
| `staff-damiani.jpg` · `staff-infusino.jpg` · `staff-pena.jpg` · `staff-gomez.jpg` · `staff-rossi.jpg` · `staff-administracion.jpg` | Cuerpo técnico (foto vertical 4:5) |

Recuerda: solo fotos de menores con autorización de sus familias.

## Ver en tu computadora
```bash
python3 -m http.server 5179
```
y abre http://localhost:5179
