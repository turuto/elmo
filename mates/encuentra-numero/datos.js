// Niveles de «Encuentra el número»: el número que se busca va de 0 a `max`.
// Hasta 1000 o más se reparte en 10 grupos (miles, centenas); lo que queda de 100 números se reparte en 3 y,
// cuando un grupo tiene 34 números o menos, se ven todos los números (lo decide app.js).
window.NUM_NIVELES = [
  { id: "c100", nombre: "Hasta 100", icono: "🐣", max: 99, detalle: "del 0 al 99" },
  { id: "c1000", nombre: "Hasta 1000", icono: "🚲", max: 999, detalle: "del 0 al 999" },
  { id: "c10000", nombre: "Hasta 10 000", icono: "🚀", max: 9999, detalle: "del 0 al 9999" }
];
