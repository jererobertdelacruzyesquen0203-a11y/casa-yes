"""
CASA YES · Generador de páginas interiores
Copia la cabecera y el pie de index.html a cada página para que todas
sean iguales, y corrige las rutas según la carpeta en la que esté la página.
Uso:  python herramientas/generar_paginas.py
"""
import re, pathlib

RAIZ = pathlib.Path(__file__).resolve().parent.parent
INICIO = (RAIZ / "index.html").read_text(encoding="utf-8")
BASE_URL = "https://jererobertdelacruzyesquen0203-a11y.github.io/casa-yes/"

# Trozos comunes sacados de index.html
CABECERA = INICIO[INICIO.index('  <a class="saltar"'):INICIO.index('  <main id="contenido">')]
PIE = INICIO[INICIO.index('  <!-- ===================== PIE DE PÁGINA'):INICIO.index('  <script src="assets/js/products.js')]
FUENTES = INICIO[INICIO.index('  <link rel="preconnect"'):INICIO.index('  <link rel="stylesheet"')]
VERSION = re.search(r"styles\.css\?v=(\d+)", INICIO).group(1)


def rutas(html, prefijo):
    """Pone ../ delante de los enlaces internos (las páginas están en subcarpetas)."""
    def cambiar(m):
        attr, url = m.group(1), m.group(2)
        if re.match(r"(https?:|mailto:|tel:|#|/|data:)", url):
            return m.group(0)
        if url == "./":
            url = ""
        return f'{attr}="{prefijo}{url}"' if (prefijo + url) else f'{attr}="./"'
    return re.sub(r'(href|src)="([^"]*)"', cambiar, html)


def pagina(carpeta, titulo, descripcion, cuerpo, seccion_menu=None, scripts=(), barra_movil=True, modulos=()):
    nivel = carpeta.count("/") + 1
    prefijo = "../" * nivel
    cab = CABECERA
    if seccion_menu:   # marca en el menú la página en la que estás (accesibilidad)
        cab = cab.replace(f'<a href="{seccion_menu}">', f'<a href="{seccion_menu}" aria-current="page">', 1)
    pie = PIE if barra_movil else PIE[:PIE.index('  <!-- Botón fijo en el móvil')]
    extra = "".join(f'  <script src="{s}?v={VERSION}"></script>\n' for s in scripts)
    if modulos:
        # importmap: le dice al navegador dónde está la librería 3D (copiada en la propia web)
        extra += ('  <script type="importmap">{"imports": {'
                  f'"three": "{prefijo}assets/js/vendor/three.module.min.js", '
                  f'"three/addons/": "{prefijo}assets/js/vendor/addons/"' '}}</script>\n')
        extra += "".join(f'  <script type="module" src="{m}?v={VERSION}"></script>\n' for m in modulos)
    html = f"""<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{titulo}</title>
  <meta name="description" content="{descripcion}">
  <link rel="canonical" href="{BASE_URL}{carpeta}/">
  <meta name="robots" content="noindex, nofollow">
  <meta property="og:title" content="{titulo}">
  <meta property="og:description" content="{descripcion}">
  <meta property="og:locale" content="es_ES">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
{FUENTES}  <link rel="stylesheet" href="assets/css/styles.css?v={VERSION}">
</head>
<body data-base="{prefijo}">
{cab}  <main id="contenido">
{cuerpo}
  </main>

{pie}  <script src="assets/js/products.js?v={VERSION}"></script>
  <script src="assets/js/main.js?v={VERSION}"></script>
{extra}</body>
</html>
"""
    html = rutas(html, prefijo)
    destino = RAIZ / carpeta / "index.html"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(html, encoding="utf-8")
    print("ok", carpeta)


def migas(*pasos):
    """Ruta de migas de pan: Inicio › Tienda › Anillo (ayuda a orientarse y al SEO)."""
    items = []
    for texto, url in pasos:
        items.append(f'<li><a href="{url}">{texto}</a></li>' if url else f'<li aria-current="page">{texto}</li>')
    return f'<nav class="migas" aria-label="Estás en"><ol>{"".join(items)}</ol></nav>'


# ------------------------------------------------------------------ TIENDA
pagina(
    "tienda",
    "Tienda de joyas de plata personalizadas | Casa Yes Salamanca",
    "Anillos, collares, pulseras, alianzas, gemelos y botón charro de plata 925 grabados con tu nombre o tu fecha. Hechos a mano en Salamanca.",
    f"""    <section class="seccion seccion--cabecera">
      <div class="contenedor">
        {migas(("Inicio", "./"), ("Tienda", None))}
        <p class="antetitulo">Plata 925 · grabado incluido</p>
        <h1>Tienda de joyas <span class="dorado">personalizadas</span></h1>
        <p class="intro">Elige tu joya y añade el texto que quieras grabar. Todas se fabrican a mano en 2-3 días laborables.</p>

        <div class="barra-tienda">
          <div class="filtros" role="group" aria-label="Filtrar por tipo de joya">
            <button class="filtro activo" type="button" data-filtro="todos" aria-pressed="true">Todas</button>
            <button class="filtro" type="button" data-filtro="anillos" aria-pressed="false">Anillos</button>
            <button class="filtro" type="button" data-filtro="collares" aria-pressed="false">Collares</button>
            <button class="filtro" type="button" data-filtro="pulseras" aria-pressed="false">Pulseras</button>
            <button class="filtro" type="button" data-filtro="boton-charro" aria-pressed="false">Botón charro</button>
            <button class="filtro" type="button" data-filtro="gemelos" aria-pressed="false">Gemelos</button>
          </div>
          <label class="ordenar">Ordenar
            <select id="ordenar">
              <option value="destacados">Destacados</option>
              <option value="precio-asc">Precio: de menor a mayor</option>
              <option value="precio-desc">Precio: de mayor a menor</option>
            </select>
          </label>
        </div>
        <p class="resultado" id="resultado" aria-live="polite"></p>
        <div class="rejilla-productos rejilla-tienda" id="rejilla-tienda"></div>
        <noscript><p>Activa JavaScript para ver el catálogo.</p></noscript>
      </div>
    </section>

    <section class="seccion">
      <div class="contenedor">
        <div class="cta-final">
          <h2>¿No encuentras lo que buscas?</h2>
          <p>Cuéntanos tu idea y te hacemos una joya única.</p>
          <div class="grupo-botones">
            <a class="boton boton--principal" href="personaliza-tu-joya/">Personaliza tu joya</a>
            <a class="boton boton--secundario" href="https://wa.me/?text=Hola%20Casa%20Yes%2C%20tengo%20una%20idea%20para%20una%20joya" target="_blank" rel="noopener">Escríbenos por WhatsApp</a>
          </div>
        </div>
      </div>
    </section>""",
    seccion_menu="tienda/",
    scripts=["assets/js/tienda.js"],
)

# ------------------------------------------------------------------ FICHA DEL ANILLO
pagina(
    "tienda/anillo-grabado-plata",
    "Anillo de plata grabado «Para siempre» | Casa Yes Salamanca",
    "Anillo de plata 925 con tu nombre, fecha o frase grabada. Ve cómo queda el grabado antes de pedirlo. 45 €, envío 24-72 h o recogida en Salamanca.",
    f"""    <section class="seccion seccion--cabecera">
      <div class="contenedor">
        {migas(("Inicio", "./"), ("Tienda", "tienda/"), ("Anillo «Para siempre»", None))}
        <div class="ficha">
          <div class="ficha__galeria">
            <!-- CONFIGURADOR 3D: el anillo se dibuja aquí con three.js -->
            <div class="visor-3d" id="visor3d">
              <img class="ficha__foto visor-3d__foto" src="assets/img/fotos/anillo-para-siempre.webp?v={VERSION}" width="1000" height="1000"
                   alt="Anillo ancho de plata con una frase grabada, puesto en el pulgar">
              <span class="visor-3d__chip" aria-hidden="true">3D · arrastra para girar</span>
              <div class="visor-3d__botones">
                <button class="visor-3d__boton" type="button" id="vista-reset">Girar</button>
                <button class="visor-3d__boton" type="button" id="vista-foto">Guardar foto</button>
                <button class="visor-3d__boton" type="button" id="ver-foto" aria-pressed="false">Ver foto real</button>
              </div>
            </div>
            <p class="visor-3d__nota">Diseño 3D orientativo. La foto real es ilustrativa.</p>
          </div>

          <div class="ficha__info">
            <span class="etiqueta">El más vendido</span>
            <h1 class="ficha__titulo">Anillo «Para siempre»</h1>
            <p class="ficha__precio"><span id="precio-anillo">45 €</span> <small>IVA incluido · grabado gratis</small></p>
            <p>Anillo de plata de ley 925, de 3, 4 o 6 mm de ancho, pulido a mano. Grabamos por dentro o por fuera el nombre, la fecha o la frase que tú elijas.</p>

            <form class="configurador" id="configurador" novalidate>
              <!-- VISTA PREVIA DEL GRABADO: se actualiza mientras escribes -->
              <div class="vista-previa" aria-live="polite">
                <p class="vista-previa__titulo">Vista previa del grabado</p>
                <svg class="vista-previa__svg" viewBox="0 0 400 220" role="img" aria-labelledby="vp-desc">
                  <title id="vp-desc">Dibujo del anillo con el texto que has escrito</title>
                  <defs>
                    <linearGradient id="plataAro" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#D9DCE1"/>
                      <stop offset=".6" stop-color="#A9AEB6"/><stop offset=".85" stop-color="#E9EBEE"/><stop offset="1" stop-color="#BFC3C9"/>
                    </linearGradient>
                    <linearGradient id="plataInterior" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stop-color="#9DA2AA"/><stop offset=".5" stop-color="#E7E9EC"/><stop offset="1" stop-color="#B5BAC1"/>
                    </linearGradient>
                    <path id="curvaGrabado" d="M 70 122 Q 200 190 330 122"/>
                  </defs>
                  <ellipse cx="200" cy="200" rx="140" ry="10" fill="#000" opacity=".07"/>
                  <ellipse cx="200" cy="110" rx="150" ry="78" fill="url(#plataAro)" stroke="#9EA3AA" stroke-width="1"/>
                  <ellipse cx="200" cy="100" rx="128" ry="58" fill="url(#plataInterior)" stroke="#8F949C" stroke-width="1"/>
                  <ellipse cx="200" cy="94" rx="122" ry="50" fill="#FBFAF7"/>
                  <text class="vista-previa__texto" id="textoGrabado" font-size="22" fill="#4B4F56" text-anchor="middle">
                    <textPath href="#curvaGrabado" startOffset="50%">Lucía · 14.02.2025</textPath>
                  </text>
                </svg>
                <p class="vista-previa__nota" id="notaLado">Grabado por dentro: solo lo veréis vosotros.</p>
              </div>

              <div class="campo">
                <label for="grabado">Texto a grabar <span class="opcional">(máx. 20 caracteres)</span></label>
                <input id="grabado" name="grabado" type="text" maxlength="20" value="Lucía · 14.02.2025" autocomplete="off" aria-describedby="cuenta">
                <p class="ayuda" id="cuenta">18 / 20 caracteres</p>
              </div>

              <fieldset class="campo opciones">
                <legend>Tipo de letra</legend>
                <label><input type="radio" name="letra" value="clasica" checked> Clásica</label>
                <label><input type="radio" name="letra" value="manuscrita"> Manuscrita</label>
                <label><input type="radio" name="letra" value="moderna"> Moderna</label>
              </fieldset>

              <fieldset class="campo opciones">
                <legend>Dónde lo grabamos</legend>
                <label><input type="radio" name="lado" value="dentro" checked> Por dentro</label>
                <label><input type="radio" name="lado" value="fuera"> Por fuera</label>
              </fieldset>

              <fieldset class="campo opciones">
                <legend>Ancho del anillo</legend>
                <label><input type="radio" name="ancho" value="3" data-extra="0"> 3 mm</label>
                <label><input type="radio" name="ancho" value="4" data-extra="0" checked> 4 mm</label>
                <label><input type="radio" name="ancho" value="6" data-extra="6"> 6 mm · +6 €</label>
              </fieldset>

              <fieldset class="campo opciones">
                <legend>Metal</legend>
                <label><input type="radio" name="metal" value="plata" data-extra="0" checked> Plata 925</label>
                <label><input type="radio" name="metal" value="oro" data-extra="10"> Baño de oro 18 k · +10 €</label>
                <label><input type="radio" name="metal" value="oroRosa" data-extra="10"> Baño de oro rosa · +10 €</label>
              </fieldset>

              <fieldset class="campo opciones">
                <legend>Acabado <span class="opcional">(diamantado: facetas talladas que destellan)</span></legend>
                <label><input type="radio" name="acabado" value="pulido" data-extra="0" checked> Pulido (brillo)</label>
                <label><input type="radio" name="acabado" value="mate" data-extra="0"> Mate (satinado)</label>
                <label><input type="radio" name="acabado" value="diamantado" data-extra="8"> Diamantado · +8 €</label>
              </fieldset>

              <div class="campo">
                <label for="talla">Talla</label>
                <select id="talla" name="talla">
                  <option value="">Elige tu talla</option>
                  <option>10</option><option>11</option><option>12</option><option>13</option><option>14</option>
                  <option>15</option><option>16</option><option>17</option><option>18</option><option>19</option>
                  <option>20</option><option>21</option><option>22</option>
                </select>
                <p class="ayuda">¿No sabes tu talla? Ven a la tienda o mide un anillo que ya uses. Cambio de talla gratis.</p>
                <p class="error" id="errorTalla" hidden>Elige una talla para continuar.</p>
              </div>

              <button class="boton boton--principal boton--ancho" type="submit" id="boton-anillo">Añadir al carrito · 45 €</button>
              <a class="boton boton--secundario boton--ancho" id="whatsappFicha" href="https://wa.me/?text=Hola%20Casa%20Yes" target="_blank" rel="noopener">Consultar por WhatsApp</a>
            </form>

            <ul class="garantias">
              <li>Plata de ley 925 con certificado</li>
              <li>Fabricado en 2-3 días laborables · envío 24-72 h</li>
              <li>Recogida gratis en nuestra tienda de Salamanca</li>
              <li>Devolución en 14 días (las piezas grabadas, solo si llegan defectuosas)</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="seccion seccion--plata">
      <div class="contenedor">
        <h2>También te puede gustar</h2>
        <div class="rejilla-productos" id="relacionados"></div>
      </div>
    </section>

    <script type="application/ld+json">
    {{
      "@context": "https://schema.org",
      "@type": "Product",
      "name": "Anillo de plata grabado «Para siempre»",
      "image": "{BASE_URL}assets/img/fotos/anillo-para-siempre.webp",
      "description": "Anillo de plata 925 con nombre, fecha o frase grabada. Empresa ficticia con fines educativos.",
      "brand": {{ "@type": "Brand", "name": "Casa Yes" }},
      "material": "Plata 925",
      "offers": {{
        "@type": "Offer",
        "price": "45.00",
        "priceCurrency": "EUR",
        "availability": "https://schema.org/InStock",
        "url": "{BASE_URL}tienda/anillo-grabado-plata/"
      }}
    }}
    </script>""",
    seccion_menu="tienda/",
    scripts=["assets/js/ficha.js"],
    modulos=["assets/js/anillo3d.js"],
    barra_movil=False,
)

# ------------------------------------------------------------------ CARRITO
pagina(
    "carrito",
    "Tu carrito | Casa Yes Joyería Salamanca",
    "Revisa tu pedido de joyas de plata personalizadas: grabado, envío o recogida en Salamanca.",
    f"""    <section class="seccion seccion--cabecera">
      <div class="contenedor">
        {migas(("Inicio", "./"), ("Carrito", None))}
        <h1>Tu carrito</h1>
        <p class="aviso-simulado">Tienda de prueba: no se cobra nada ni se envían datos. El pedido es una simulación para el proyecto de clase.</p>

        <div class="carrito" id="carrito">
          <div class="carrito__lista" id="lista-carrito" aria-live="polite"></div>

          <aside class="resumen" id="resumen" aria-labelledby="titulo-resumen">
            <h2 id="titulo-resumen">Resumen</h2>
            <fieldset class="campo opciones opciones--columna">
              <legend>Entrega</legend>
              <label><input type="radio" name="entrega" value="recogida" checked> <span>Recogida en tienda (Salamanca) · <strong>Gratis</strong></span></label>
              <label><input type="radio" name="entrega" value="envio"> <span>Envío a domicilio 24-72 h · <strong>4,95&nbsp;€</strong> <small>(gratis desde 60&nbsp;€)</small></span></label>
            </fieldset>
            <dl class="resumen__lineas">
              <div><dt>Subtotal</dt><dd id="subtotal">0 €</dd></div>
              <div><dt>Entrega</dt><dd id="coste-entrega">Gratis</dd></div>
              <div class="resumen__total"><dt>Total</dt><dd id="total">0 €</dd></div>
            </dl>
            <p class="ayuda">IVA incluido. Grabado gratis.</p>
            <button class="boton boton--principal boton--ancho" type="button" id="finalizar">Finalizar pedido</button>
            <a class="boton boton--secundario boton--ancho" id="pedido-whatsapp" href="#" target="_blank" rel="noopener">Pedir por WhatsApp</a>
            <ul class="garantias garantias--pequenas">
              <li>Pago seguro (en la tienda real: tarjeta y Bizum)</li>
              <li>Fabricado a mano en 2-3 días laborables</li>
            </ul>
          </aside>
        </div>

        <div class="carrito-vacio" id="carrito-vacio" hidden>
          <p>Tu carrito está vacío.</p>
          <a class="boton boton--principal" href="tienda/">Ir a la tienda</a>
        </div>

        <!-- Ventana de confirmación del pedido de prueba -->
        <dialog class="dialogo" id="confirmacion" aria-labelledby="titulo-confirmacion">
          <h2 id="titulo-confirmacion">¡Pedido de prueba recibido!</h2>
          <p>Número de pedido: <strong id="numero-pedido"></strong></p>
          <p>En una tienda real, ahora recibirías un correo de confirmación y te avisaríamos por WhatsApp cuando tu joya esté grabada.</p>
          <p class="ayuda">Es una simulación: no se ha cobrado nada.</p>
          <div class="grupo-botones">
            <a class="boton boton--principal" href="./">Volver al inicio</a>
            <button class="boton boton--secundario" type="button" id="cerrar-confirmacion">Cerrar</button>
          </div>
        </dialog>
      </div>
    </section>""",
    scripts=["assets/js/carrito.js"],
    barra_movil=False,
)


# ================================================================== PARTE 2
WA = "https://wa.me/?text="

# ------------------------------------------------------------------ PERSONALIZA TU JOYA
pagina(
    "personaliza-tu-joya",
    "Personaliza tu joya de plata | Casa Yes Salamanca",
    "Diseña tu joya de plata: elige la pieza, el texto y la ocasión y te enviamos la propuesta por WhatsApp. Grabado gratis, hecho a mano en Salamanca.",
    f"""    <section class="seccion seccion--cabecera">
      <div class="contenedor">
        {migas(("Inicio", "./"), ("Personaliza tu joya", None))}
        <div class="dos-columnas">
          <div>
            <p class="antetitulo">Hecho a tu medida</p>
            <h1>Personaliza <span class="dorado">tu joya</span></h1>
            <p class="intro">Cuéntanos qué quieres regalar y te respondemos en menos de 24 horas con una propuesta y el precio final. Sin compromiso.</p>
            <form class="configurador tarjeta-form" id="form-personaliza" novalidate>
              <div class="campo">
                <label for="joya">¿Qué joya quieres?</label>
                <select id="joya" name="joya" required>
                  <option value="">Elige una joya</option>
                  <option>Anillo</option><option>Collar con nombre</option><option>Pulsera con chapa</option>
                  <option>Botón charro</option><option>Alianzas</option><option>Gemelos</option><option>Otra idea</option>
                </select>
              </div>
              <div class="campo">
                <label for="texto">Texto a grabar <span class="opcional">(nombre, fecha, frase…)</span></label>
                <input id="texto" name="texto" type="text" maxlength="30" placeholder="Ej.: Lucía · 14.02.2025">
              </div>
              <fieldset class="campo opciones">
                <legend>¿Para qué ocasión?</legend>
                <label><input type="radio" name="ocasion" value="Aniversario" checked> Aniversario</label>
                <label><input type="radio" name="ocasion" value="Cumpleaños"> Cumpleaños</label>
                <label><input type="radio" name="ocasion" value="Boda"> Boda</label>
                <label><input type="radio" name="ocasion" value="Nacimiento"> Nacimiento</label>
                <label><input type="radio" name="ocasion" value="Para mí"> Para mí</label>
              </fieldset>
              <div class="campo">
                <label for="fecha">¿Para cuándo la necesitas?</label>
                <input id="fecha" name="fecha" type="date">
                <p class="ayuda">Necesitamos 2-3 días laborables para fabricarla.</p>
              </div>
              <div class="campo">
                <label for="nombre">Tu nombre</label>
                <input id="nombre" name="nombre" type="text" autocomplete="given-name" required>
              </div>
              <p class="error" id="error-personaliza" hidden>Elige una joya y escribe tu nombre para continuar.</p>
              <button class="boton boton--principal boton--ancho" type="submit">Enviar mi idea por WhatsApp</button>
              <p class="ayuda">Se abrirá WhatsApp con tu mensaje ya escrito. No guardamos tus datos.</p>
            </form>
          </div>
          <div class="foto-marco">
            <img src="assets/img/fotos/taller-joyero.webp?v={VERSION}" width="1200" height="900" loading="lazy" alt="Manos de un joyero dando forma a un anillo de plata en la mesa del taller">
          </div>
        </div>
      </div>
    </section>

    <!-- RECORRIDO DEL CLIENTE: del vídeo a tu puerta -->
    <section class="seccion seccion--plata" aria-labelledby="titulo-recorrido">
      <div class="contenedor">
        <div class="centrado">
          <p class="antetitulo">Cómo trabajamos</p>
          <h2 id="titulo-recorrido">Del vídeo a tu puerta</h2>
          <p class="intro">Así llega una joya de Casa Yes desde que la descubres hasta que la tienes en la mano.</p>
        </div>
        <ol class="pasos pasos--cinco">
          <li class="paso"><h3>Nos descubres</h3><p>Ves un vídeo nuestro grabando una joya en TikTok, Instagram o Facebook.</p></li>
          <li class="paso"><h3>Entras en la web</h3><p>El enlace del perfil te trae directo a la tienda o a esta página.</p></li>
          <li class="paso"><h3>Te asesoramos</h3><p>Eliges tú solo o nos escribes por WhatsApp y te ayudamos a decidir.</p></li>
          <li class="paso"><h3>Pedido automático</h3><p>El pedido se registra solo y recibes confirmación y aviso de cada paso.</p></li>
          <li class="paso"><h3>La recibes</h3><p>La grabamos en 2-3 días y te llega en 24-72 h, o la recoges en Salamanca.</p></li>
        </ol>
      </div>
    </section>""",
    seccion_menu="personaliza-tu-joya/",
    scripts=["assets/js/personaliza.js"],
)

# ------------------------------------------------------------------ BOTÓN CHARRO
pagina(
    "boton-charro-personalizado",
    "Botón charro de plata personalizado con inicial | Casa Yes Salamanca",
    "El botón charro, símbolo de Salamanca, en filigrana de plata 925 con tu inicial grabada. En colgante, pendientes o gemelos. Desde 49 €.",
    f"""    <section class="seccion seccion--cabecera">
      <div class="contenedor">
        {migas(("Inicio", "./"), ("Botón charro", None))}
        <div class="ficha">
          <div class="ficha__galeria charro-vista">
            <img class="ficha__foto" src="assets/img/fotos/boton-charro-inicial.webp?v={VERSION}" width="1000" height="1000"
                 alt="Botón charro de filigrana de plata: bola central, cordoncillos y corona de bolas (recreación 3D)">
            <span class="charro-vista__inicial" id="inicial-vista" aria-hidden="true">J</span>
          </div>
          <div class="ficha__info">
            <span class="etiqueta">Solo en Salamanca</span>
            <h1 class="ficha__titulo">Botón charro con tu inicial</h1>
            <p class="ficha__precio" id="precio-charro">49 € <small>IVA incluido · inicial grabada gratis</small></p>
            <p>El botón charro es el adorno más típico del traje charro de Salamanca: una pieza de <strong>filigrana</strong> (hilos y bolitas de plata soldados a mano) con forma de flor. Nosotros le grabamos tu inicial en la parte de atrás para que sea solo tuyo.</p>
            <form class="configurador" id="form-charro" novalidate>
              <div class="campo">
                <label for="inicial">Tu inicial</label>
                <input id="inicial" name="inicial" type="text" maxlength="1" value="J" autocomplete="off" aria-describedby="ayuda-inicial">
                <p class="ayuda" id="ayuda-inicial">Una letra. La vista previa de la foto se actualiza al escribir.</p>
              </div>
              <fieldset class="campo opciones">
                <legend>Formato</legend>
                <label><input type="radio" name="formato" value="colgante" data-precio="49" checked> Colgante · 49 €</label>
                <label><input type="radio" name="formato" value="pendientes" data-precio="59"> Pendientes · 59 €</label>
                <label><input type="radio" name="formato" value="gemelos" data-precio="65"> Gemelos · 65 €</label>
              </fieldset>
              <button class="boton boton--principal boton--ancho" type="submit" id="boton-charro">Añadir al carrito · 49 €</button>
            </form>
            <ul class="garantias">
              <li>Plata de ley 925 con certificado</li>
              <li>Hecho a mano en 2-3 días laborables</li>
              <li>Recogida gratis en Salamanca</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="seccion seccion--plata">
      <div class="contenedor dos-columnas">
        <div>
          <h2>Un símbolo de Salamanca</h2>
          <p>Lo verás en los trajes charros, en los escaparates de la Rúa Mayor y hasta en las puertas de algunos portales de la ciudad. Es el recuerdo más salmantino que existe.</p>
        </div>
        <div>
          <h2>Filigrana: de Perú a Salamanca</h2>
          <p>La filigrana también es una tradición de la joyería peruana. En nuestro taller familiar se trabajaba a mano la plata, y hoy unimos ese oficio con la pieza más querida de Salamanca.</p>
        </div>
      </div>
    </section>""",
    seccion_menu="boton-charro-personalizado/",
    scripts=["assets/js/charro.js"],
    barra_movil=False,
)

# ------------------------------------------------------------------ NOSOTROS
pagina(
    "nosotros",
    "Quiénes somos: del taller familiar en Perú a Salamanca | Casa Yes",
    "Casa Yes nace de un taller familiar de joyería en Perú. Hoy hacemos joyas de plata personalizadas a mano en Salamanca.",
    f"""    <section class="seccion seccion--cabecera">
      <div class="contenedor">
        {migas(("Inicio", "./"), ("Nosotros", None))}
        <div class="dos-columnas">
          <div>
            <p class="antetitulo">Nuestra historia</p>
            <h1>Del taller familiar en Perú <span class="dorado">a Salamanca</span></h1>
            <p>Casa Yes nace de un <strong>taller familiar de joyería en Perú</strong>. Allí, durante años, mi padre trabajó a mano el oro y la plata e hizo muchísimos trabajos por encargo.</p>
            <p>Cuando llegué a Salamanca descubrí el botón charro y vi que la ciudad tenía su propia joya con historia.</p>
            <p>Así nació Casa Yes: <strong>joyas de plata hechas a mano y grabadas con la historia de cada cliente</strong>. El nombre une el apellido de la familia, Yesquén, con un "sí": el que se dice al regalar algo especial.</p>
            <blockquote class="historia__cita">«Llevamos la plata en la sangre y la trabajamos a mano para que cada pieza cuente una historia: la tuya.»</blockquote>
          </div>
          <div class="foto-marco">
            <img src="assets/img/fotos/taller-joyero.webp?v={VERSION}" width="1200" height="900" loading="lazy" alt="Manos de un joyero dando forma a un anillo de plata en la mesa del taller">
          </div>
        </div>
      </div>
    </section>

    <section class="seccion seccion--plata">
      <div class="contenedor">
        <h2 class="centrado">Lo que nos importa</h2>
        <div class="beneficios">
          <div class="beneficio"><div><h3>Hecho a mano</h3><p>Cada pieza se trabaja una a una. Ninguna sale de una fábrica.</p></div></div>
          <div class="beneficio"><div><h3>Plata de verdad</h3><p>Solo plata de ley 925, con certificado en cada joya.</p></div></div>
          <div class="beneficio"><div><h3>Cerca de ti</h3><p>Tienda en Salamanca: vienes, la ves, la tocas y te asesoramos.</p></div></div>
        </div>
        <p class="centrado" style="margin-top:2rem"><a class="boton boton--principal" href="tienda/">Ver nuestras joyas</a></p>
      </div>
    </section>""",
    seccion_menu="nosotros/",
)

# ------------------------------------------------------------------ CONTACTO
pagina(
    "contacto",
    "Contacto y cómo llegar | Casa Yes Joyería en Salamanca",
    "Visita Casa Yes en el centro de Salamanca o escríbenos por WhatsApp. Horario, mapa y formulario de contacto.",
    f"""    <section class="seccion seccion--cabecera">
      <div class="contenedor">
        {migas(("Inicio", "./"), ("Contacto", None))}
        <p class="antetitulo">Estamos aquí</p>
        <h1>Contacto</h1>
        <div class="dos-columnas">
          <div>
            <ul class="datos-contacto">
              <li><strong>Dirección:</strong> Calle Ejemplo, 12 · 37001 Salamanca <small>(ficticia)</small></li>
              <li><strong>Horario:</strong> L-V 10:00-14:00 y 17:00-20:30 · S 10:00-14:00</li>
              <li><strong>Teléfono:</strong> 900 000 000 <small>(de ejemplo)</small></li>
              <li><strong>Correo:</strong> hola@casayes.example</li>
            </ul>
            <p><a class="boton boton--principal" href="{WA}Hola%20Casa%20Yes%2C%20tengo%20una%20pregunta" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></p>
            <div class="mapa">
              <iframe title="Mapa del centro de Salamanca" loading="lazy"
                src="https://www.openstreetmap.org/export/embed.html?bbox=-5.6700%2C40.9600%2C-5.6580%2C40.9680&amp;layer=mapnik&amp;marker=40.9649%2C-5.6640"></iframe>
            </div>
            <p class="ayuda">Mapa de OpenStreetMap con el centro de Salamanca (la dirección es ficticia).</p>
          </div>
          <form class="configurador tarjeta-form" id="form-contacto" novalidate>
            <h2>Escríbenos</h2>
            <div class="campo"><label for="c-nombre">Nombre</label><input id="c-nombre" type="text" autocomplete="name" required></div>
            <div class="campo"><label for="c-correo">Correo electrónico</label><input id="c-correo" type="email" autocomplete="email" required></div>
            <div class="campo"><label for="c-mensaje">Mensaje</label><textarea id="c-mensaje" rows="5" required></textarea></div>
            <label class="casilla"><input type="checkbox" id="c-privacidad" required> He leído la <a href="aviso-legal-y-privacidad/">política de privacidad</a></label>
            <p class="error" id="error-contacto" hidden>Rellena todos los campos y acepta la política de privacidad.</p>
            <button class="boton boton--principal boton--ancho" type="submit">Enviar mensaje</button>
            <p class="ayuda">Formulario de prueba: no se envía ningún dato.</p>
          </form>
        </div>
      </div>
    </section>""",
    seccion_menu="contacto/",
    scripts=["assets/js/contacto.js"],
)

# ------------------------------------------------------------------ ENVÍOS Y DEVOLUCIONES
pagina(
    "envios-y-devoluciones",
    "Envíos y devoluciones | Casa Yes Joyería Salamanca",
    "Plazos de fabricación y envío, recogida gratis en Salamanca y condiciones de devolución de las joyas personalizadas.",
    f"""    <section class="seccion seccion--cabecera">
      <div class="contenedor texto-legal">
        {migas(("Inicio", "./"), ("Envíos y devoluciones", None))}
        <h1>Envíos y devoluciones</h1>
        <h2>Plazos</h2>
        <ul>
          <li><strong>Fabricación:</strong> 2-3 días laborables (cada joya se graba a mano).</li>
          <li><strong>Envío a domicilio:</strong> 24-72 h en península · 4,95 € · gratis a partir de 60 €.</li>
          <li><strong>Recogida en tienda:</strong> gratis en nuestra tienda de Salamanca; te avisamos por WhatsApp cuando esté lista.</li>
        </ul>
        <h2>Devoluciones</h2>
        <p>Tienes <strong>14 días naturales</strong> para devolver las joyas sin grabar. Las joyas <strong>personalizadas</strong> (con grabado) están hechas a tu medida y, según la ley de consumidores, no admiten devolución salvo que lleguen con un defecto; en ese caso te la cambiamos o te devolvemos el dinero.</p>
        <h2>Garantía</h2>
        <p>Todas las piezas tienen <strong>3 años de garantía</strong> y se entregan con su certificado de plata 925. El cambio de talla de los anillos es gratis.</p>
        <p class="ayuda">Condiciones de ejemplo: Casa Yes es una empresa ficticia.</p>
      </div>
    </section>""",
)

# ------------------------------------------------------------------ AVISO LEGAL Y PRIVACIDAD
pagina(
    "aviso-legal-y-privacidad",
    "Aviso legal, privacidad y cookies | Casa Yes",
    "Aviso legal, política de privacidad y política de cookies de Casa Yes, empresa ficticia creada para un proyecto educativo.",
    f"""    <section class="seccion seccion--cabecera">
      <div class="contenedor texto-legal">
        {migas(("Inicio", "./"), ("Aviso legal y privacidad", None))}
        <h1>Aviso legal y privacidad</h1>
        <p class="aviso-simulado">Casa Yes es una <strong>empresa ficticia</strong> creada para el proyecto final de Marketing Digital (CFGS Gestión de Ventas y Espacios Comerciales, IES Venancio Blanco, Salamanca). No vende productos reales.</p>
        <h2>Aviso legal</h2>
        <p>Titular de ejemplo: Casa Yes · Joyería De la Cruz Yesquén. Domicilio: Calle Ejemplo, 12, 37001 Salamanca (ficticio). Correo: hola@casayes.example.</p>
        <h2>Privacidad</h2>
        <p>Esta web <strong>no recoge ni guarda datos personales</strong>. Los formularios son de prueba y no envían nada. Si eliges "WhatsApp", tu mensaje se abre en tu propia aplicación y tú decides si lo envías. En una tienda real se cumpliría el Reglamento General de Protección de Datos (RGPD).</p>
        <h2 id="cookies">Cookies</h2>
        <p>No usamos cookies de seguimiento ni publicidad. El carrito se guarda solo en tu navegador (almacenamiento local) para que no pierdas tus joyas al cambiar de página; puedes borrarlo vaciando el carrito.</p>
        <h2>Créditos de las imágenes</h2>
        <ul>
          <li>Fotografías de joyas y del taller: <a href="https://www.pexels.com/es-es/license/" target="_blank" rel="noopener">Pexels</a> (licencia libre).</li>
          <li>Fotografías de modelos y alianzas: <a href="https://unsplash.com/license" target="_blank" rel="noopener">Unsplash</a> (licencia libre).</li>
          <li>Botón charro: recreación 3D propia hecha con three.js a partir del diseño tradicional salmantino (herramienta <code>herramientas/render-boton-charro.html</code> del repositorio).</li>
          <li>Son imágenes ilustrativas: no son productos de Casa Yes.</li>
        </ul>
      </div>
    </section>""",
)
