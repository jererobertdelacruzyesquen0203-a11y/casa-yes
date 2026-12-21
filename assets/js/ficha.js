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

  const mensaje = `Hola Casa Yes, me interesa el Anillo «Para siempre» con el grabado "${texto}" (${valor("letra")}, ${lado})${talla.value ? `, talla ${talla.value}` : ""}.`;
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
    talla: talla.value
  });
});

talla.addEventListener("change", () => { if (talla.value) errorTalla.hidden = true; });

// "También te puede gustar": otros 3 productos
document.getElementById("relacionados").innerHTML =
  PRODUCTOS.filter((p) => p.id !== ID_PRODUCTO).slice(0, 4).map(crearTarjeta).join("");

actualizarVistaPrevia();
