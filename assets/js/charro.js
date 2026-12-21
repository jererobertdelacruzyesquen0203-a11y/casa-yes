/* CASA YES · Botón charro con inicial
   La inicial que escribe el cliente aparece sobre la foto y el precio cambia según el formato. */
const formCharro = document.getElementById("form-charro");
const campoInicial = document.getElementById("inicial");
const inicialVista = document.getElementById("inicial-vista");
const botonCharro = document.getElementById("boton-charro");
const precioCharro = document.getElementById("precio-charro");

function formatoElegido() { return formCharro.querySelector('input[name="formato"]:checked'); }

function actualizarCharro() {
  // Solo letras; se muestra en mayúscula
  campoInicial.value = campoInicial.value.replace(/[^a-zA-ZñÑáéíóúÁÉÍÓÚ]/g, "").toUpperCase();
  inicialVista.textContent = campoInicial.value || "?";
  const precio = Number(formatoElegido().dataset.precio);
  botonCharro.textContent = `Añadir al carrito · ${euros(precio)}`;
  precioCharro.firstChild.textContent = `${euros(precio)} `;
}

formCharro.addEventListener("input", actualizarCharro);
formCharro.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!campoInicial.value) { campoInicial.focus(); mostrarAviso("Escribe una inicial"); return; }
  const f = formatoElegido();
  anadirAlCarrito("boton-charro-inicial", { inicial: campoInicial.value, formato: f.value, precio: Number(f.dataset.precio) });
});
actualizarCharro();
