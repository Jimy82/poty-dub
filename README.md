# Poty Dub — portfolio estático

Portfolio musical independiente. HTML, CSS y JavaScript, sin frameworks, base de datos, servicios de pago, dependencias externas ni compilación.

## Abrirlo ahora

1. Descomprime el ZIP.
2. Abre `index.html` directamente en Chrome, Firefox o Edge.
3. Para modificar los contenidos sin tocar código, abre `tools/editor.html`.

## Publicarlo gratis en GitHub Pages

En una cuenta gratuita de GitHub, crea un repositorio **público** llamado, por ejemplo, `poty-dub`. Sube los archivos y carpetas que están dentro de este proyecto (el archivo `index.html` debe quedar en la raíz).

En GitHub:

1. Accede a **Settings → Pages**.
2. En **Build and deployment**, elige **Deploy from a branch**.
3. Selecciona la rama `main` y la carpeta `/(root)`.
4. Guarda. GitHub mostrará la dirección pública cuando termine.

La URL será del tipo `https://TU-USUARIO.github.io/poty-dub/`. Si el repositorio se llama exactamente `TU-USUARIO.github.io`, será `https://TU-USUARIO.github.io/`. El nombre del repositorio y el usuario los eliges tú.

Documentación oficial:
https://docs.github.com/en/pages/quickstart
https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

Con Git también puedes subirlo desde la carpeta que contiene index.html:

```bash
git init
git add .
git commit -m "Initial Poty Dub portfolio"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/poty-dub.git
git push -u origin main
```

Antes crea el repositorio vacío en GitHub. Si ya tiene historial, clónalo y copia el proyecto dentro en lugar de reiniciarlo.

## Actualizar música y contenido

El archivo `portfolio-data.js` contiene todo lo que cambia con el tiempo: artista, biografía en dos idiomas, imagen, redes, lanzamientos, canciones, prensa y galería.

Opción sin editar código:

1. Abre `tools/editor.html`.
2. Modifica un elemento, usa Añadir o Eliminar y ordena los elementos con Subir y Bajar.
3. Pulsa **Descargar portfolio-data.js**. El navegador descargará un fichero.
4. Sustituye con él el fichero `portfolio-data.js` situado en la raíz.
5. Abre de nuevo `index.html` para comprobar el resultado, y sube los cambios a GitHub.

El editor **no** publica cambios por sí mismo: no necesita credenciales y no tiene acceso de escritura al repositorio. Incluso si alguien abre el editor publicado, únicamente puede descargar su propia copia de los datos.

También puedes modificar los objetos directamente en `portfolio-data.js`. Mantén las comas y las comillas. Los títulos, géneros y enlaces de temas son independientes.

## Añadir fotografías y portadas

Pon los archivos autorizados de Ignacio en `assets/photos/` (preferiblemente JPEG o WebP optimizados). En el editor, introduce la ruta relativa, por ejemplo:

- Imagen principal: `assets/photos/ignacio-hero.jpg`.
- Galería: `assets/photos/concierto-01.jpg`, con texto alternativo y pie de foto en ambos idiomas.
- Portada de un lanzamiento: `assets/photos/pirate-ship-cover.jpg`, si cuenta con permiso para usarla.

Si no hay elementos en la galería, la sección y su enlace de navegación se ocultan automáticamente. Si no hay portada de un lanzamiento, se muestra su título como diseño editorial, no una portada oficial.

No se han incluido fotos ficticias de Ignacio ni carátulas discográficas no facilitadas. La fotografía de sound system es una imagen editorial generada originalmente para el portfolio y puede sustituirse en cualquier momento.

## Ficha de prensa

`press.html` utiliza la misma información de `portfolio-data.js`. Elige ES o EN y usa el botón Imprimir / Guardar PDF del navegador para obtener la ficha. Las fotografías añadidas a la galería pueden aparecer en el documento.

## Estructura

```
index.html             Web
style.css              Diseño y adaptación móvil
portfolio-data.js      Datos editables
app.js                 Catálogo, filtros y bilingüismo
press.html             Ficha de prensa
press.css / press.js   Diseño y datos de la ficha
assets/                Imagen editorial, favicon, futuras fotos
tools/editor.html      Editor de datos local (sin backend)
tools/editor.js        Lógica del editor
.nojekyll              Sirve los archivos directamente en Pages
```

## Información contrastada (27/12/2026)

- SoundCloud: https://soundcloud.com/potydubs
- Catálogo público de 18 temas: https://soundcloud.com/potydubs/tracks
- Lanzamiento: Pirate Ship, Compilation #01 – Liberté (Nomadub Records, 08/12/2026, 3:25), enlace facilitado por Jaime: https://open.spotify.com/track/7zDMnyAjZWziV4otnnEmrB
- Bandcamp y correo de contacto: publicados por el artista en su perfil de SoundCloud. Bandcamp enlazado desde allí: https://potydubs.bandcamp.com/track/tortoise
- Pigpen Radio: el listado consultado en diciembre de 2026 incluía Pirate Ship. Es una página dinámica, por lo que su historial reciente puede variar: https://onlineradiobox.com/uk/pigpen/playlist/4

El texto biográfico es una síntesis de la descripción y el catálogo públicos, no una biografía detallada proporcionada por Ignacio. Conviene que la revise y apruebe, junto con el correo, las imágenes y el listado de canciones, antes de publicar la web en abierto.

## Comprobación opcional

Si tienes Node.js 18 o posterior, ejecuta `node tools/validate.mjs` desde la carpeta del proyecto para verificar los datos, los enlaces, los recursos locales y la sintaxis de JavaScript. No es un requisito para abrir ni publicar la web.

## Identidad visual Poty Dub (segunda versión)

- El logotipo original facilitado por Ignacio está en `assets/poty-logo.webp`, sin reconstrucción ni rediseño.
- La textura industrial original de esta web está en `assets/print-grain.webp`.
- Las tipografías Barlow Condensed, DM Mono y Space Grotesk están alojadas localmente junto a sus licencias SIL Open Font License en `assets/fonts/`.
- Los datos editables de la web siguen en `portfolio-data.js`; un cambio de diseño no obliga a modificar el catálogo.
