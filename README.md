# Academia Real Romana FC — sitio web

Sitio estático (HTML, CSS y JavaScript sin dependencias), listo para GitHub Pages.
Identidad: azul-romana, rojo y dorado · Jost (Futura) y Open Sans · valores del Taller ADN Real Romana (ago. 2026).

## Páginas
| Archivo | Página |
|---|---|
| `index.html` | Inicio |
| `club.html` | Misión, visión, valores ADN, Formación 360°, áreas y cuerpo técnico |
| `equipos.html` | Programas (Formación / Alto Rendimiento), equipos y fútbol femenino |
| `la-estacion.html` | Instalaciones, alquiler de canchas, galería y mapa |
| `inscribete.html` | Pasos y botón de pre-inscripción (https://realromanafc.com/inscription/pre-registration) |
| `competiciones.html` | Así va El Tren: Liga del Este (en vivo), TNAC de la Federación y MIC 2027 |
| `donar.html` | Apoya: Padrino de un sueño, patrocinios y donaciones |
| `contacto.html` | Datos de contacto, formulario y mapa |
| `juego/` | Juego "A Todo Vapor" (ajustes de dificultad al inicio de `juego/juego.js`) |
| `404.html` | Página no encontrada |

**Top 10 del juego:** los puntajes se guardan en Firebase (proyecto `real-romana-juego`, Realtime Database, `top/AÑO-MES`). Para quitar un apodo, bórralo en la pestaña **Datos**.

Los botones **"Conviértete en padrino de un sueño"** llevan a https://padrino.realromanafc.com.
Los formularios no necesitan servidor: arman el mensaje y abren WhatsApp con el texto listo para enviar.

## Competiciones (datos en vivo)
- **Liga del Este:** `js/competiciones.js` lee cada vez que alguien abre la página el archivo de Dribbli que publica la Liga del Este
  (`https://ligadeleste.eslrd.com/data/dribbli.json`, se actualiza a diario). No hay que tocar nada cada jornada.
  Muestra el resumen, la posición de cada equipo, la agenda, los últimos resultados, las tablas por categoría y los goleadores.
  El inicio muestra los 3 últimos resultados.
- El club se identifica con `COMP.clubId` (`"1966"` = Academia Real Romana en Dribbli), al inicio de `js/competiciones.js`.
- **Federación (TNAC):** se actualiza **a mano** en `data/federacion.json` (Copa Fácil no publica sus datos para otras webs).

### Cómo actualizar la Federación después de cada partido (2 minutos)
1. En GitHub abre `data/federacion.json` y pulsa el lápiz ✏️ (Edit).
2. En `"partidos"`, busca el partido que se jugó y cambia `null` por los goles:
   `"gl"` = goles del equipo local, `"gv"` = goles del visitante. Si ya tiene fecha, pon también `"fecha": "2026-12-06"`,
   `"hora"` y `"sede"` (las fechas van entre comillas, en formato año-mes-día).
3. En `"tabla"`, copia de Copa Fácil (pestaña **Tabla**, grupo **Zona Este**) los números de cada equipo:
   `pj` jugados, `g` ganados, `e` empatados, `p` perdidos, `gf` goles a favor, `gc` goles en contra y `pts` puntos.
   **Deja los equipos en el mismo orden que la tabla de Copa Fácil**: la posición sale de ese orden.
4. Cambia `"actualizado"` por la fecha de hoy y pulsa **Commit changes**. En 1–2 minutos se ve en la web.

La ficha (posición, puntos, rendimiento y racha) se calcula sola con esos datos.
Si pasan de fase, cambia `"fase"` y `"grupo"`, reemplaza la `"tabla"` por la del nuevo grupo y añade los nuevos partidos.

### Torneos (Liga del Este, Federación, MIC y otros)
Las tarjetas de "Dónde compite El Tren" salen de `data/torneos.json`. Para añadir un torneo copia un bloque y cambia:
`nombre`, `detalle`, `organizador`, `fechas`, `estado` (`"en-curso"`, `"proximo"` o `"finalizado"`), `boton`,
y `ir` (una sección de la página, por ejemplo `"#mic"`) **o** `enlace` (una web externa).
Con `"destacado": true` la tarjeta sale en azul. Para quitar un torneo, borra su bloque (cuidado con las comas).
La sección del **MIC 2027** está en `competiciones.html` (`id="mic"`); la cuenta regresiva usa `data-faltan="2027-07-01"`.

## Publicar en GitHub Pages
1. Sube el **contenido de esta carpeta** a la raíz del repositorio (el `index.html` debe quedar en la raíz).
2. En GitHub: **Settings → Pages → Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. En 1–2 minutos queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.
4. Dominio propio (opcional): escríbelo en **Custom domain** y crea en tu DNS un `CNAME` hacia `TU-USUARIO.github.io`.

## Cambios frecuentes
- **WhatsApp, correo, enlace de padrinos y Dribbli:** al inicio de `js/main.js` (objeto `CLUB`).
- **Categorías por año de nacimiento:** al inicio de `js/main.js` (lista `CATEGORIAS`). Actualízala cada temporada.
- **Colores y tipografías:** variables al inicio de `css/styles.css`.
- **Datos bancarios para donaciones:** en `donar.html`, apartado "Transferencia bancaria" (Banco Popular, cuenta corriente).

## Patrocinadores
La banda "Gracias a nuestros patrocinadores" del inicio muestra los logos de `assets/patrocinadores/`
(`patrocinador-1.svg` … `patrocinador-5.svg`). Se ven en blanco automáticamente sobre el azul del club.
- **Cambiar un logo:** reemplaza el archivo con el mismo nombre (SVG o PNG con fondo transparente).
- **Añadir o quitar logos:** pídelo o ajusta la lista `PATROCINADORES` del generador; cada logo es una línea `<li>` en `index.html`.

## Fotos: cómo cambiar las de ejemplo
Las fotos actuales son **de ejemplo** (Unsplash, uso libre). Para poner las del club **no hace falta editar código**:
guarda tu foto en la carpeta `img/` con el nombre indicado (en `.jpg`) y la web la usa sola en lugar de la de ejemplo.

| Archivo en `img/` | Dónde aparece |
|---|---|
| `hero.jpg` | Portada del inicio (horizontal, idealmente 2400 px) |
| `grupo.jpg` | Inicio: "Juntos por el gol de tu vida" (vertical) |
| `formacion.jpg` · `alto-rendimiento.jpg` | Tarjetas de programas, Equipos |
| `padrino.jpg` | Banda "Padrino de un sueño" (niño o niña, horizontal) |
| `la-estacion.jpg` · `cancha.jpg` · `balon.jpg` | La Estación |
| `celebracion.jpg` · `remate.jpg` · `entrenadores.jpg` · `entrenamiento.jpg` | Galería del inicio y cabeceras |
| `plantel.jpg` · `torneo.jpg` · `infantiles.jpg` · `familias.jpg` · `femenino-2.jpg` | Cabeceras de Club, Equipos, Inscríbete y Apoya |
| `staff-damiani.jpg` · `staff-infusino.jpg` · `staff-pena.jpg` · `staff-gomez.jpg` · `staff-rossi.jpg` · `staff-administracion.jpg` | Cuerpo técnico (vertical 3:4) |

Recomendado: JPG de 1600–2400 px de ancho y menos de 500 KB. Solo fotos de menores con autorización de sus familias.

## Ver en tu computadora
```bash
python3 -m http.server 5179
```
y abre http://localhost:5179
