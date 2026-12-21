/* =========================================================
   CASA YES · Ficha del anillo con VISTA PREVIA DEL GRABADO
   Mientras el cliente escribe, el texto aparece dibujado
   sobre el anillo (un SVG con el texto siguiendo una curva).
   ========================================================= */
const ID_PRODUCTO = "anillo-para-siempre";
const formulario = document.getElementById("configurador");
const campoTexto = document.getElementById("grabado");
const cuenta = document.getElementById("cuenta");
const textoSVG = document.querySelector("#textoGrabado textPath");
const textoGrupo = document.getElementById("textoGrabado");
const notaLado = document.getElementById("notaLado");
const talla = document.getElementById("talla");
const errorTalla = document.getElementById("errorTalla");
const enlaceWhatsapp = document.getElementById("whatsappFicha");
const precioTexto = document.getElementById("precio-anillo");
const botonAnillo = document.getElementById("boton-anillo");
const PRECIO_BASE = 45;
const NOMBRE_METAL = { plata: "plata 925", oro: "baño de oro 18 k", oroRosa: "baño de oro rosa" };

/* Precio = base + extras (6 mm: +6 €, baño de oro u oro rosa: +10 €, diamantado: +8 €) */
function precioActual() {
  const extra = (n) => Number(formulario.querySelector(`input[name="${n}"]:checked`)?.dataset.extra || 0);
  return PRECIO_BASE + extra("ancho") + extra("metal") + extra("acabado");
}

// Tipos de letra disponibles para el grabado
const LETRAS = {
  clasica: "'Cormorant Garamond', Georgia, serif",
  manuscrita: "'Segoe Script', 'Brush Script MT', cursive",
  moderna: "Inter, system-ui, sans-serif"
};

function valor(nombre) {
  return formulario.querySelector(`input[name="${nombre}"]:checked`).value;
}

function actualizarVistaPrevia() {
  const texto = campoTexto.value.trim();
  const lado = valor("lado");

  textoSVG.textContent = texto || "Tu texto aquí";
  textoGrupo.style.fontFamily = LETRAS[valor("letra")];
  // Por dentro: gris oscuro (grabado en el interior). Por fuera: algo más claro, con brillo.
  textoGrupo.setAttribute("fill", lado === "dentro" ? "#4B4F56" : "#6B7079");
  textoGrupo.setAttribute("opacity", texto ? "1" : ".45");
  // Textos largos se dibujan un poco más pequeños para que quepan en el aro
  textoGrupo.setAttribute("font-size", texto.length > 16 ? "19" : "22");

  notaLado.textContent = lado === "dentro"
    ? "Grabado por dentro: solo lo veréis vosotros."
    : "Grabado por fuera: se ve al llevarlo puesto.";
  cuenta.textContent = `${campoTexto.value.length} / 20 caracteres`;

  const precio = precioActual();
  precioTexto.textContent = euros(precio);
  botonAnillo.textContent = `Añadir al carrito · ${euros(precio)}`;

  const mensaje = `Hola Casa Yes, me interesa el Anillo «Para siempre» con el grabado "${texto}" (${valor("letra")}, ${lado}), ` +
    `${valor("ancho")} mm, ${NOMBRE_METAL[valor("metal")]}, acabado ${valor("acabado")}${talla.value ? `, talla ${talla.value}` : ""}. Precio: ${euros(precio)}.`;
  enlaceWhatsapp.href = "https://wa.me/?text=" + encodeURIComponent(mensaje);
}

formulario.addEventListener("input", actualizarVistaPrevia);
formulario.addEventListener("change", actualizarVistaPrevia);

formulario.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!talla.value) {             // validación: sin talla no se puede fabricar el anillo
    errorTalla.hidden = false;
    talla.setAttribute("aria-invalid", "true");
    talla.focus();
    return;
  }
  errorTalla.hidden = true;
  talla.removeAttribute("aria-invalid");
  anadirAlCarrito(ID_PRODUCTO, {
    grabado: campoTexto.value.trim(),
    letra: valor("letra"),
    lado: valor("lado"),
    talla: talla.value,
    ancho: valor("ancho"),
    metal: valor("metal"),
    acabado: valor("acabado"),
    precio: precioActual()
  });
});

talla.addEventListener("change", () => { if (talla.value) errorTalla.hidden = true; });

// "También te puede gustar": otros 3 productos
document.getElementById("relacionados").innerHTML =
  PRODUCTOS.filter((p) => p.id !== ID_PRODUCTO).slice(0, 4).map(crearTarjeta).join("");

actualizarVistaPrevia();

/* Botón "Ver foto real": cambia entre el diseño 3D y la foto */
const botonFoto = document.getElementById("ver-foto");
if (botonFoto) {
  botonFoto.addEventListener("click", () => {
    const visor = document.getElementById("visor3d");
    const foto = visor.classList.toggle("ver-foto");
    botonFoto.setAttribute("aria-pressed", foto);
    botonFoto.textContent = foto ? "Ver en 3D" : "Ver foto real";
  });
}
