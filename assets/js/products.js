/* =========================================================
   CASA YES · Catálogo de productos
   Todos los productos están en esta lista (un "array" de objetos).
   La tienda y las fichas leen los datos de aquí: si cambias
   un precio en este archivo, cambia en toda la web.
   Precios orientativos: empresa ficticia con fines educativos.
   ========================================================= */
const PRODUCTOS = [
  {
    id: "anillo-para-siempre",
    nombre: "Anillo «Para siempre»",
    tipo: "anillos",
    precio: 45,
    descripcion: "Anillo de plata 925 con fecha o nombre grabado por dentro. El detalle que solo vosotros conocéis.",
    imagen: "anillo-para-siempre.svg",
    alt: "Anillo de plata 925 con fecha grabada en el interior",
    url: "tienda/anillo-grabado-plata/",
    masVendido: true,
    etiqueta: "El más vendido"
  },
  {
    id: "collar-con-nombre",
    nombre: "Collar con nombre",
    tipo: "collares",
    precio: 39,
    descripcion: "Nombre recortado en plata, cadena de 45 cm. Un regalo que no se repite.",
    imagen: "collar-con-nombre.svg",
    alt: "Collar de plata con el nombre Lucía",
    url: "tienda/#collar-con-nombre",
    masVendido: true,
    etiqueta: ""
  },
  {
    id: "pulsera-nuestra-fecha",
    nombre: "Pulsera «Nuestra fecha»",
    tipo: "pulseras",
    precio: 35,
    descripcion: "Chapa de plata con fecha y coordenadas del lugar donde empezó todo.",
    imagen: "pulsera-nuestra-fecha.svg",
    alt: "Pulsera de plata con chapa grabada con fecha y coordenadas",
    url: "tienda/#pulsera-nuestra-fecha",
    masVendido: true,
    etiqueta: ""
  },
  {
    id: "boton-charro-inicial",
    nombre: "Botón charro con inicial",
    tipo: "boton-charro",
    precio: 49,
    descripcion: "Botón charro de plata, filigrana tradicional, con inicial grabada. En colgante o pendientes.",
    imagen: "boton-charro-inicial.svg",
    alt: "Botón charro de plata con inicial J grabada",
    url: "boton-charro-personalizado/",
    masVendido: true,
    etiqueta: "Solo en Salamanca"
  },
  {
    id: "alianzas-grabadas",
    nombre: "Alianzas grabadas (pareja)",
    tipo: "anillos",
    precio: 89,
    descripcion: "Dos alianzas de plata con vuestros nombres. Ideal para pedidas y aniversarios.",
    imagen: "alianzas-grabadas.svg",
    alt: "Dos alianzas de plata grabadas con los nombres de la pareja",
    url: "tienda/#alianzas-grabadas",
    masVendido: false,
    etiqueta: ""
  },
  {
    id: "gemelos-personalizados",
    nombre: "Gemelos personalizados",
    tipo: "gemelos",
    precio: 42,
    descripcion: "Gemelos de plata con iniciales. Para bodas y graduaciones.",
    imagen: "gemelos-personalizados.svg",
    alt: "Gemelos de plata con iniciales grabadas",
    url: "tienda/#gemelos-personalizados",
    masVendido: false,
    etiqueta: ""
  }
];
