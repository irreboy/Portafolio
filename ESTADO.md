# Portafolio — estado

Sitio estático sin build (HTML/CSS/JS + GSAP por CDN), paleta magenta/violeta. Español en el HTML (`data-i18n`), inglés en `i18n.js`.
Estructura multipágina (como el portafolio de bandioh): `index.html` (hero con retrato, áreas, casos destacados, contacto) · `desarrollo.html` (un capítulo por proyecto: intro, ficha, video, galería ampliable, 4 funciones; + herramientas internas) · `ia.html` · `infraestructura.html` (certificado + "Del commit al datacenter": 7 pasos con escena sticky de rack vCenter, enlaces animados y deploy.log) · `juegos.html` (placeholder) · `sobre.html` (bio + trayectoria como ruta horizontal fijada al scroll en `sobre.js`, vertical en móvil) · `caso-*.html` (Clandestina, Centro de Informes, Casa a Distancia). JS: `comun.js` inyecta cabecera/pie e idioma; `ia.js`, `infra.js`, `sobre.js` por página. Textos largos bilingües con clases `.es`/`.en`; el resto con `data-i18n` + `i18n.js`.
Datos de Juan: Santiago de Chile, +56 9 3505 4823 (el 7601 ya no se usa), jdpber@gmail.com, GitHub irreboy.
Medios anonimizados (marca ficticia NEXO, Cliente A–F); Casa a Distancia con fotos difuminadas (video + 5 pantallas en `media/casa/`, generadas con `casa_rooms.py` de la skill). Scripts de grabación en la skill `cv-y-portafolio-empleo`.
CV: PDFs en `cv/`, fuente HTML en `cv/fuente/` (regenerar con Chrome headless `--print-to-pdf`).

Foto: `media/foto.jpg` (si no existe, cae al avatar `media/irreboy.jpg`). Repos Clandestina/duo/EasyLinuxDesktop son privados: sin enlaces a GitHub hasta que se publiquen.

Pendiente: foto real de Juan (`media/foto.jpg`); agregar juegos y herramientas que están en el PC de casa; recuperar los cambios de Juegos del otro PC (no estaban en origin al sincronizar).
Vista previa: `python3 -m http.server 4310` desde esta carpeta.

Navbar: avatar irreboy con estado, rol rotativo, enlaces numerados con scramble y paleta de comandos Ctrl/⌘+K (en `comun.js`). Favicon = avatar irreboy (`favicon-64.png`).
Posicionamiento sticky (no pin de GSAP) en trayectoria y datacenter: el pin provocaba saltos de scroll.
Clandestina: maquetas inventadas de la app (`media/clandestina/app-*.jpg`, fuente en ~/.hermes/cache/scratch/clan-mock/app.html; marcadas como maqueta en el sitio).

Publicado en GitHub Pages: https://irreboy.github.io/Portafolio/ (repo público, rama main, raíz). Cada push a main redepliega en ~1 min.

HPE Sales Certified – Hybrid cloud solutions [2027] integrado en Infraestructura y ambos CV (comercial; distinto de VCAP técnico). Certificado renderizado sin márgenes en media/certificado-hpe.jpg; no se publica el PDF original.
