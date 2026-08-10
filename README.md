# Chapines Sin Fronteras — versión para GitHub Pages

Sitio 100% estático (HTML/CSS/JS), sin backend. Listo para subir directo.

## Cómo subirlo a GitHub Pages

1. Crea un repositorio nuevo en GitHub (o usa uno que ya tengas), por
   ejemplo `chapines-sin-fronteras`.
2. Sube estos 4 archivos a la raíz del repo (`index.html`, `style.css`,
   `script.js`, `logo.png`) — podés arrastrarlos desde la web de GitHub
   ("Add file" → "Upload files") o con git:
   ```
   git init
   git add .
   git commit -m "Sitio Chapines Sin Fronteras"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/chapines-sin-fronteras.git
   git push -u origin main
   ```
3. En el repo, ve a **Settings → Pages**.
4. En "Source" elegí la rama `main` y la carpeta `/ (root)`.
5. Guarda. Espera 1-2 minutos y tu sitio va a estar en:
   `https://TU-USUARIO.github.io/chapines-sin-fronteras/`

## Panel de administrador

- Botón ⚙ discreto, abajo a la izquierda del sitio.
- Contraseña inicial: `chapines123` — cámbiala apenas entres, en la
  sección "Seguridad" del panel.
- Desde ahí podés:
  - **Cambiar tamaño y color** del texto "Un puente solidario entre
    Guatemala y el mundo..." (sección nueva, arriba del todo en el panel).
  - Editar/agregar/eliminar necesidades (con imagen por URL o subida).
  - Configurar el número y mensaje del botón de WhatsApp.

## Importante sobre la seguridad de este panel

Este sitio no tiene servidor (así es GitHub Pages: solo sirve
archivos). Eso significa que el panel de admin **no puede estar
realmente escondido** del código — cualquiera puede verlo con
"Inspeccionar" (F12). Lo que hacemos es guardar un hash SHA-256 de la
contraseña en vez de guardarla en texto plano, lo cual detiene a
alguien curioso pero no a alguien que sepa editar el `localStorage`
del navegador directamente.

Los datos (necesidades, WhatsApp, estilo del texto, la contraseña)
se guardan en el `localStorage` del navegador de **cada visitante**
por separado — es decir, si editás algo desde tu compu, otra persona
que visite el sitio desde la suya NO va a ver tus cambios, porque
cada navegador tiene su propio `localStorage`. Esto es una limitación
real de los sitios estáticos: para que los cambios se vean igual para
todos los visitantes, se necesita un backend real (como la versión en
Docker que armamos antes).

## Estructura

```
github-pages-site/
├── index.html
├── style.css
├── script.js
└── logo.png
```
