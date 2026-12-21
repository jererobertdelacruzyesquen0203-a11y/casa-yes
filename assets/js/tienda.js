/* =========================================================
   CASA YES · Tienda
   Pinta las tarjetas a partir de PRODUCTOS (products.js)
   y permite filtrar por tipo de joya y ordenar por precio.
   ========================================================= */
const rejilla = document.getElementById("rejilla-tienda");
const resultado = document.getElementById("resultado");
const selectOrden = document.getElementById("ordenar");
const botonesFiltro = document.querySelectorAll(".filtro");
let filtroActual = "todos";

function pintarTienda() {
  let lista = PRODUCTOS.filter((p) => filtroActual === "todos" || p.tipo === filtroActual);

  if (selectOrden.value === "precio-asc") lista = [...lista].sort((a, b) => a.precio - b.precio);
  if (selectOrden.value === "precio-desc") lista = [...lista].sort((a, b) => b.precio - a.precio);

  rejilla.innerHTML = lista.map(crearTarjeta).join("");
  resultado.textContent = `${lista.length} joya${lista.length === 1 ? "" : "s"}`;
}

botonesFiltro.forEach((boton) => {
  boton.addEventListener("click", () => {
    filtroActual = boton.dataset.filtro;
    botonesFiltro.forEach((b) => {
      const activo = b === boton;
      b.classList.toggle("activo", activo);
      b.setAttribute("aria-pressed", activo);   // el lector de pantalla sabe cuál está elegido
    });
    pintarTienda();
  });
});

selectOrden.addEventListener("change", pintarTienda);

pintarTienda();

// Si se llega desde el inicio con tienda/#collar-con-nombre, bajamos hasta ese producto
if (location.hash) {
  const destino = document.querySelector(location.hash);
  if (destino) {
    destino.classList.add("resaltado");
    destino.scrollIntoView({ block: "center" });
  }
}
