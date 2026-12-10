# Portafolio v2 — rediseño «Sala de control» (en curso)

**Trabajo en copia** (`~/Escritorio/portafolio-v2`). El repo publicado es `~/Escritorio/portafolio`; sincronizar solo después de verificar cambios y excluir `_dev/`, `demos/` y dependencias de desarrollo.

## Demos externas (irreboy.github.io/webs) — fotografía, vídeo y 3D
- Rehechas con fotografía real (Pexels, licencia Pexels; créditos en `img/CREDITOS.md` de cada demo): `tienda` (hero editorial, fichas con foto, sección de origen), `vitrina` (hero, catálogo en columnas, taller, cotización por WhatsApp), `landing` Kintsu (reserva interactiva, secciones por función, testimonios), `panel` (torre de control con cámaras, mapa de carga, drawer de pedido) y `sindicato` (duotono rojo; fotos ilustrativas, no representan socios).
- Tienda usa vídeo real en el hero y las etapas del tueste; Panel usa cuatro bucles como cámaras. MP4 locales, silenciosos y comprimidos; fuente Mixkit documentada en `vid/CREDITOS.md`.
- 3D Meshy integrado y optimizado para web: Tienda tiene bolsa rotatoria (`1,7 MB`), Vitrina selector interactivo silla/lámpara/taburete (`0,7–2,2 MB`) y Kintsu teléfono rotatorio (`0,9 MB`) con tarjeta UI superpuesta. Runtime compartido `vendor/model-stage.js` + Three local; arrastre horizontal, auto-rotación, iluminación de entorno, pausa fuera de viewport y respeto de reduced-motion. Los originales de 19–52 MB están en `~/Descargas`; publicados solo los GLB simplificados (4 % de geometría, texturas WebP 1024).
- Fuente del repo: `~/Escritorio/webs` (servidor local sin caché: `python3 ~/.hermes/profiles/webdesign/cache/scratch/nocache_webs.py` → :8781). Las copias en `portafolio-v2/demos/` NO se actualizaron y no se publican.
- Las capturas de `media/web/{tienda,landing,vitrina,panel,sindicato}.jpg` se regeneran desde esas demos (inyectar `.vback{display:none}`).
- Pendiente: pasada ligera a Tazas y Año Redondo (3D, sin cambios por ahora).

## Revisión actual — conceptos del hero de Diseño web
- Diez páginas visuales ficticias en `conceptos/{brasa,forge,habita,marin,sonora,lumen,pulse,atelier,vita,nomade}/`, cada una con dirección específica y adaptación móvil de portada. Las cartas del hero son capturas reales de esas páginas en `media/web/m/*.jpg` (1440×900). No confundirlas con las ocho demos del recorrido inferior.
- Fotografías locales en `media/web/conceptos/`; créditos, autores y licencias en `creditos.html` y `creditos.json`. Fuente/generador local: `_dev/build-conceptos.py` + `_dev/mocks.html`; regenerar las capturas si se cambia un concepto. Etiqueta visible «CONCEPTO VISUAL · MARCA FICTICIA».
- Mazo: la inclinación solo recibe eventos dentro de `.deck` (`pointer-events:auto`); el barajado se mantiene. En móvil, chips de proyectos con desplazamiento horizontal para revelar el mazo en el primer viewport.
- Pendiente: aprobación visual de Juan y modelos Meshy (`media/3d/laptop.glb`, `robot.glb`, `chip.glb` opcional). No afirmar que estas páginas representan clientes reales.

## Revisión 5
- Página **Diseño web** (`diseno-web.html`, `web.js`): recorrido sticky de ocho demos/proyectos con pruebas integradas y enlaces públicos. Demos de trabajo en `demos/`; publicaciones separadas en `https://irreboy.github.io/webs/`. Capturas en `media/web/`. Los diez conceptos ficticios del hero se documentan arriba.
- Sobre mí reescrito (tono ambicioso) + sección ERP (control de datos, ingreso de integrantes, sesión de los miércoles). IA aplicada con textos más concretos. Inicio con 4 bahías.
- Pendiente: confirmar con Juan que el ERP se puede describir así de público, y que puede mostrar el rediseño del sindicato (es propuesta sobre su sitio vendido).

## Revisión 4
- Paleta apagada: magenta #c26fd4, violeta #7d6bc9, cian #5fc4b0, ámbar #d4a762 (antes neón saturado). Misma paleta en CSS, JS y 3D.
- Certificados: solo en Infraestructura; Sobre mí tiene una fila de credenciales que enlaza allí.
- IA aplicada: constelación de agentes en el hero, marquee de herramientas y una visualización por cada paso del proceso (ventana de contexto, decisión A/B, carriles paralelos, checklist, grafo git). Bahías de inicio (IA e Infra) con ilustración propia.
- Pendiente: mejora de textos (propuesta enviada a Juan, esperando visto bueno).

## Revisión 3
- Rack del hero: ahora los cables bajan a un switch y un tronco sube a una esfera «usuarios · producción»; los pulsos recorren todo el camino y la esfera reacciona al llegar.
- Casos de estudio: 3 tarjetas visibles a la vez (antes apiladas con sticky).
- Transiciones: cortina más corta (.38s salida, .55s entrada), prefetch al pasar el cursor, el 3D se construye después de revelar la página.
- Sobre mí: sección de certificaciones (imágenes completas, sin recorte) y trayectoria como mapa de metro con líneas DEV · IA · INFRA.
- IA: proceso de 5 pasos con scroll (sticky), sin la sesión simulada lenta.

## Estado del rediseño
- **Completo (tandas 1 y 2):** las 9 páginas (`index`, `desarrollo`, `ia`, `infraestructura`, `sobre`, `juegos`, `caso-*`) usan el mismo sistema. `legacy/` ya no existe.
- Concepto: sala de control oscura (magenta/violeta/cian/ámbar como LEDs), marco HUD con esquinas, regla de scroll, reloj de Santiago, retícula como cursor, cortina entre páginas. Archivo (eje de ancho) + JetBrains Mono, locales en `fonts/`.
- 3D (three.js + bloom, procedural): `rack.js` — rack de 8 unidades = proyectos (inicio) y datacenter con cámara por pasos (infraestructura). Sin modelos externos.
- Librerías en `vendor/` (GSAP 3.15: ScrollTrigger, SplitText, Scramble, Draggable, Inertia, MotionPath; Lenis; three + postprocesado). Sin CDN.
- JS: `core.js` (chrome, idioma, paleta ⌘K, Lenis, lightbox, contacto) + `pagina.js` (comportamiento común de páginas interiores) + módulos `inicio.js`, `desarrollo.js`, `infra.js`, `ia.js`, `sobre.js`. `i18n.js` se mantiene.
- `desarrollo.html` e `infraestructura.html` se generan con `_dev/build-*.mjs` desde `../portafolio/`; el resto conserva el HTML original con cabecera/scripts migrados.
- Para publicar: copiar la carpeta sobre el repo (sin `_dev/` si no se quiere) y hacer commit; GitHub Pages redepliega solo.
- Pendiente: probar rendimiento en móvil real (bloom se desactiva ≤900px), foto real de Juan en el hero (hoy lo ocupa el rack), revisar textos EN de claves nuevas, y Juegos sigue siendo placeholder como en el original.

---
## Estado del sitio original (referencia)
# Portafolio — estado

Sitio estático sin build. Español en el HTML (`data-i18n`), inglés en `i18n.js`.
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
