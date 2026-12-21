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


def pagina(carpeta, titulo, descripcion, cuerpo, seccion_menu=None, scripts=(), barra_movil=True):
    nivel = carpeta.count("/") + 1
    prefijo = "../" * nivel
    cab = CABECERA
    if seccion_menu:   # marca en el menú la página en la que estás (accesibilidad)
        cab = cab.replace(f'<a href="{seccion_menu}">', f'<a href="{seccion_menu}" aria-current="page">', 1)
    pie = PIE if barra_movil else PIE[:PIE.index('  <!-- Botón fijo en el móvil')]
    extra = "".join(f'  <script src="{s}?v={VERSION}"></script>\n' for s in scripts)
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
            <img class="ficha__foto" src="assets/img/fotos/anillo-para-siempre.webp?v={VERSION}" width="1000" height="1000"
                 alt="Anillo ancho de plata con una frase grabada, puesto en el pulgar">
          </div>

          <div class="ficha__info">
            <span class="etiqueta">El más vendido</span>
            <h1 class="ficha__titulo">Anillo «Para siempre»</h1>
            <p class="ficha__precio">45 € <small>IVA incluido · grabado gratis</small></p>
            <p>Anillo de plata de ley 925, de 4 mm de ancho, pulido a mano. Grabamos por dentro o por fuera el nombre, la fecha o la frase que tú elijas.</p>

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

              <button class="boton boton--principal boton--ancho" type="submit">Añadir al carrito · 45 €</button>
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
