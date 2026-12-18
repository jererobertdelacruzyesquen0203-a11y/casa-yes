"""Genera las ilustraciones SVG de las joyas de Casa Yes (assets/img/).
Son dibujos vectoriales propios: sustituyen a las fotos hasta tener fotos reales.
Uso:  python herramientas/generar_ilustraciones.py
"""
from pathlib import Path

DEST = Path(__file__).resolve().parent.parent / "assets" / "img"
DEST.mkdir(parents=True, exist_ok=True)

# Degradados de plata y fondo, comunes a todos los dibujos
DEFS = """
<defs>
  <linearGradient id="plata" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#FFFFFF"/>
    <stop offset=".35" stop-color="#D5D8DC"/>
    <stop offset=".55" stop-color="#9EA3AA"/>
    <stop offset=".75" stop-color="#E6E8EA"/>
    <stop offset="1" stop-color="#8A8F96"/>
  </linearGradient>
  <linearGradient id="plataInt" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#F4F5F6"/>
    <stop offset="1" stop-color="#A4A9B0"/>
  </linearGradient>
  <radialGradient id="esfera" cx=".35" cy=".3" r=".75">
    <stop offset="0" stop-color="#FFFFFF"/>
    <stop offset=".35" stop-color="#E3E5E8"/>
    <stop offset=".75" stop-color="#A3A8AF"/>
    <stop offset="1" stop-color="#6F747B"/>
  </radialGradient>
  <radialGradient id="fondo" cx=".5" cy=".42" r=".75">
    <stop offset="0" stop-color="#FFFFFF"/>
    <stop offset="1" stop-color="#EDEBE7"/>
  </radialGradient>
</defs>"""

SERIF = "font-family=\"Cormorant Garamond, Georgia, 'Times New Roman', serif\""


def svg(title, body, w=600, h=600, fondo=True):
    bg = f'<rect width="{w}" height="{h}" fill="url(#fondo)"/>' if fondo else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
            f'width="{w}" height="{h}" role="img"><title>{title}</title>{DEFS}{bg}{body}</svg>')


def sombra(cx, cy, rx, ry=18):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#000" opacity=".07"/>'


def anillo(cx, cy, rx, ry, grosor, texto="", tam=26, rot=0):
    """Anillo visto en perspectiva: el agujero está desplazado hacia arriba para que
    se vea el grosor de la banda delantera, y el grabado en la cara interior trasera."""
    rxi, ryi = rx - grosor * .55, ry - grosor * .75
    cyi = cy - grosor * .32
    pid = f"arco{cx}{cy}{rx}"
    arco = (f'<path id="{pid}" d="M {cx - rxi + 14} {cyi + 6} '
            f'A {rxi - 14} {ryi - 10} 0 0 1 {cx + rxi - 14} {cyi + 6}" fill="none"/>')
    grabado = (f'<text {SERIF} font-size="{tam}" font-style="italic" fill="#555A61" letter-spacing="2" '
               f'text-anchor="middle"><textPath href="#{pid}" startOffset="50%">{texto}</textPath></text>') if texto else ""
    return (f'<g transform="rotate({rot} {cx} {cy})">'
            # banda (exterior menos agujero)
            f'<path fill-rule="evenodd" fill="url(#plata)" stroke="#8A8F96" stroke-width="1.5" '
            f'd="M {cx - rx} {cy} a {rx} {ry} 0 1 0 {2 * rx} 0 a {rx} {ry} 0 1 0 {-2 * rx} 0 Z '
            f'M {cx - rxi} {cyi} a {rxi} {ryi} 0 1 0 {2 * rxi} 0 a {rxi} {ryi} 0 1 0 {-2 * rxi} 0 Z"/>'
            # cara interior (más clara) y canto
            f'<path d="M {cx - rxi} {cyi} A {rxi} {ryi} 0 0 1 {cx + rxi} {cyi}" fill="none" stroke="url(#plataInt)" stroke-width="{grosor * .45:.0f}" opacity=".9"/>'
            f'<ellipse cx="{cx}" cy="{cyi}" rx="{rxi}" ry="{ryi}" fill="none" stroke="#8A8F96" stroke-width="1.5"/>'
            f'{arco}{grabado}'
            # brillos
            f'<path d="M {cx - rx * .8} {cy + ry * .45} Q {cx - rx * .3} {cy + ry * .98} {cx + rx * .2} {cy + ry * .9}" '
            f'stroke="#fff" stroke-width="{max(4, grosor * .12):.0f}" fill="none" stroke-linecap="round" opacity=".8"/>'
            f'</g>')


def cadena(d, ancho=5):
    return (f'<path d="{d}" fill="none" stroke="#9EA3AA" stroke-width="{ancho}" stroke-linecap="round" '
            f'stroke-dasharray="7 5"/>'
            f'<path d="{d}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" '
            f'stroke-dasharray="7 5" opacity=".8"/>')


def filigrana(cx, cy, r, inicial="", grande=False):
    """Botón charro como el tradicional: disco de filigrana (hilos finos en espiral),
    corona de bolas grandes de plata, segunda corona de bolas pequeñas y cúpula central."""
    import math
    p = [f'<circle cx="{cx}" cy="{cy}" r="{r * .86:.1f}" fill="url(#plataInt)" stroke="#8A8F96" stroke-width="1.2"/>']
    # hilos de filigrana: anillos de puntitos muy finos
    for rad in [r * .80, r * .70, r * .60, r * .40, r * .32]:
        n = int(rad * .42)
        for i in range(n):
            a = 2 * math.pi * i / n
            p.append(f'<circle cx="{cx + rad * math.cos(a):.1f}" cy="{cy + rad * math.sin(a):.1f}" r="{r * .012:.1f}" fill="#7E838A"/>')
        p.append(f'<circle cx="{cx}" cy="{cy}" r="{rad:.1f}" fill="none" stroke="#9EA3AA" stroke-width="{r * .008:.1f}" stroke-dasharray="{r * .02:.1f} {r * .015:.1f}"/>')
    # pequeñas volutas (espirales) entre coronas
    for i in range(12):
        a = 2 * math.pi * (i + .5) / 12
        x, y = cx + r * .65 * math.cos(a), cy + r * .65 * math.sin(a)
        p.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * .05:.1f}" fill="none" stroke="#8A8F96" stroke-width="{r * .01:.1f}"/>'
                 f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * .025:.1f}" fill="none" stroke="#8A8F96" stroke-width="{r * .008:.1f}"/>')
    # corona exterior de 12 bolas grandes
    for i in range(12):
        a = 2 * math.pi * i / 12
        x, y = cx + r * .83 * math.cos(a), cy + r * .83 * math.sin(a)
        p.append(f'<circle cx="{x + r * .015:.1f}" cy="{y + r * .02:.1f}" r="{r * .15:.1f}" fill="#000" opacity=".12"/>'
                 f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * .145:.1f}" fill="url(#esfera)" stroke="#7E838A" stroke-width="1"/>')
    # corona interior de 8 bolas medianas
    for i in range(8):
        a = 2 * math.pi * (i + .5) / 8
        x, y = cx + r * .49 * math.cos(a), cy + r * .49 * math.sin(a)
        p.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * .085:.1f}" fill="url(#esfera)" stroke="#7E838A" stroke-width="1"/>')
    # cúpula central
    p.append(f'<circle cx="{cx + r * .02:.1f}" cy="{cy + r * .03:.1f}" r="{r * .25:.1f}" fill="#000" opacity=".12"/>'
             f'<circle cx="{cx}" cy="{cy}" r="{r * .24:.1f}" fill="url(#esfera)" stroke="#7E838A" stroke-width="1.2"/>')
    if inicial:
        p.append(f'<text x="{cx}" y="{cy + r * .09:.1f}" {SERIF} font-size="{r * .26:.0f}" font-weight="700" '
                 f'fill="#4A4F56" opacity=".85" text-anchor="middle">{inicial}</text>')
    return "".join(p)


ilustraciones = {
    # Productos (600 × 600)
    "anillo-para-siempre.svg": svg("Anillo de plata 925 con fecha grabada en el interior",
        sombra(300, 425, 190) + anillo(300, 300, 205, 140, 70, "Para siempre · 14·02·21", 25)),

    "collar-con-nombre.svg": svg("Collar de plata con el nombre Lucía",
        sombra(300, 470, 150, 14) +
        cadena("M 60 60 C 90 330, 200 360, 228 362") + cadena("M 540 60 C 510 330, 400 360, 372 362") +
        f'<text x="300" y="400" {SERIF} font-size="120" font-style="italic" font-weight="700" fill="url(#plata)" '
        f'stroke="#7E838A" stroke-width="2" text-anchor="middle">Lucía</text>'),

    "pulsera-nuestra-fecha.svg": svg("Pulsera de plata con chapa grabada con fecha y coordenadas",
        sombra(300, 470, 210, 16) +
        cadena("M 40 250 C 80 400, 150 330, 172 310") + cadena("M 560 250 C 520 400, 450 330, 428 310") +
        '<rect x="170" y="250" width="260" height="120" rx="20" fill="url(#plata)" stroke="#8A8F96" stroke-width="2"/>'
        '<rect x="182" y="262" width="236" height="96" rx="14" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>'
        f'<text x="300" y="312" {SERIF} font-size="44" font-weight="700" fill="#555A61" text-anchor="middle">14·02·21</text>'
        f'<text x="300" y="345" {SERIF} font-size="20" fill="#5E636A" text-anchor="middle" letter-spacing="1">40.96° N · 5.66° O</text>'),

    "boton-charro-inicial.svg": svg("Botón charro de plata con inicial J grabada",
        sombra(300, 500, 170, 16) +
        '<circle cx="300" cy="92" r="22" fill="none" stroke="url(#plata)" stroke-width="9"/>' +
        filigrana(300, 300, 190, "J")),

    "alianzas-grabadas.svg": svg("Dos alianzas de plata grabadas con los nombres de la pareja",
        sombra(300, 450, 230) +
        anillo(225, 295, 150, 102, 50, "Ana &amp; Pablo", 20, -8) +
        anillo(385, 320, 150, 102, 50, "Pablo &amp; Ana", 20, 10)),

    "gemelos-personalizados.svg": svg("Gemelos de plata con iniciales grabadas",
        sombra(300, 470, 210, 16) +
        ''.join(
            f'<g transform="rotate({r} {x} 290)">'
            f'<rect x="{x - 90}" y="200" width="180" height="180" rx="34" fill="url(#plata)" stroke="#8A8F96" stroke-width="2"/>'
            f'<rect x="{x - 74}" y="216" width="148" height="148" rx="24" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>'
            f'<text x="{x}" y="318" {SERIF} font-size="86" font-weight="700" fill="#555A61" text-anchor="middle">{t}</text>'
            f'<rect x="{x - 16}" y="380" width="32" height="46" rx="8" fill="url(#plataInt)" stroke="#8A8F96"/></g>'
            for x, t, r in [(190, "A", -6), (410, "L", 6)])),

    # Héroe (rectangular) y bloque botón charro
    "heroe-anillo-grabado.svg": svg("Anillo de plata con la frase Di sí a tu historia grabada en el interior",
        sombra(400, 470, 250, 22) + anillo(400, 320, 275, 185, 90, "Di sí a tu historia", 34) +
        ''.join(f'<path d="M {x} {y - 14} L {x + 4} {y - 4} L {x + 14} {y} L {x + 4} {y + 4} L {x} {y + 14} '
                f'L {x - 4} {y + 4} L {x - 14} {y} L {x - 4} {y - 4} Z" fill="#A07C45" opacity=".75"/>'
                for x, y in [(150, 120), (670, 150), (690, 470)]), w=800, h=600),

    "boton-charro-salamanca.svg": svg("Botón charro de plata, símbolo de Salamanca, con filigrana tradicional",
        sombra(300, 520, 180, 16) + filigrana(300, 300, 215, "")),
}

# Favicon: la "Y" de Casa Yes dentro de un círculo
ilustraciones["../../favicon.svg"] = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    '<circle cx="32" cy="32" r="30" fill="#111111"/>'
    f'<text x="32" y="44" {SERIF} font-size="36" font-weight="700" fill="#FAF9F6" text-anchor="middle">Y</text>'
    '<circle cx="32" cy="32" r="26" fill="none" stroke="#A07C45" stroke-width="1.5"/></svg>')

for nombre, contenido in ilustraciones.items():
    (DEST / nombre).resolve().write_text(contenido, encoding="utf-8")
    print("ok", nombre)
