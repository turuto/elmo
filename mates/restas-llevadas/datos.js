// Restas de «Restas con llevadas», escritas a mano: [minuendo, sustraendo].
// una: se pide una exactamente una vez · varias: dos o más veces · ceros: hay que pedir a través de un cero del minuendo.
window.RES_NIVELES = [
  { id: "una", nombre: "Una llevada", icono: "1️⃣", detalle: "pedir una sola vez" },
  { id: "varias", nombre: "Varias llevadas", icono: "🔁", detalle: "pedir varias veces" },
  { id: "ceros", nombre: "Con ceros", icono: "0️⃣", detalle: "pedir a través de un cero" }
];
window.RES_RESTAS = {
  una: [[52, 38], [73, 47], [81, 26], [94, 59], [65, 28], [35, 18], [91, 45], [76, 39], [48, 29], [62, 17], [467, 238], [853, 319], [945, 372], [628, 451], [3456, 1237], [5278, 2149], [8473, 2651]],
  varias: [[726, 189], [634, 159], [845, 267], [632, 478], [6384, 2597], [9215, 4362], [4562, 1389], [7143, 3825], [8152, 3769], [5372, 1896], [4251, 1764], [8615, 2748], [51234, 28756]],
  ceros: [[1000, 468], [5003, 1745], [4002, 1567], [6000, 2354], [3007, 1829], [8004, 3659], [2005, 1378], [9000, 4721], [7050, 2864], [10000, 3524], [600, 257], [403, 158], [800, 365], [502, 237], [705, 468], [1005, 687]]
};
