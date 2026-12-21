/* CASA YES · Personaliza tu joya
   Con lo que rellena el cliente se escribe un mensaje de WhatsApp listo para enviar. */
const formPersonaliza = document.getElementById("form-personaliza");
const errorPersonaliza = document.getElementById("error-personaliza");

// No se puede pedir para una fecha pasada
document.getElementById("fecha").min = new Date().toISOString().slice(0, 10);

formPersonaliza.addEventListener("submit", (e) => {
  e.preventDefault();
  const datos = new FormData(formPersonaliza);
  if (!datos.get("joya") || !datos.get("nombre").trim()) {
    errorPersonaliza.hidden = false;
    (datos.get("joya") ? formPersonaliza.nombre : formPersonaliza.joya).focus();
    return;
  }
  errorPersonaliza.hidden = true;
  const fecha = datos.get("fecha") ? new Date(datos.get("fecha")).toLocaleDateString("es-ES") : "sin fecha fija";
  const mensaje = `Hola Casa Yes, soy ${datos.get("nombre").trim()}. Quiero personalizar: ${datos.get("joya")}.\n` +
    `Texto: ${datos.get("texto").trim() || "(aún no lo sé)"}\nOcasión: ${datos.get("ocasion")}\nLa necesito para: ${fecha}`;
  window.open("https://wa.me/?text=" + encodeURIComponent(mensaje), "_blank", "noopener");
  mostrarAviso("Abriendo WhatsApp con tu idea…");
});
