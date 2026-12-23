// Niveles de «Aproxima el número»: el número que se aproxima va de `min` a `max` y se redondea a múltiplos de `paso`.
window.APR_NIVELES = [
  { id: "dec", nombre: "A la decena", plural: "decenas", singular: "decena", paso: 10, min: 12, max: 999, icono: "🔟", detalle: "de 10 en 10" },
  { id: "cen", nombre: "A la centena", plural: "centenas", singular: "centena", paso: 100, min: 120, max: 9999, icono: "💯", detalle: "de 100 en 100" },
  { id: "mil", nombre: "A la unidad de millar", plural: "unidades de millar", singular: "unidad de millar", paso: 1000, min: 1200, max: 99999, icono: "🏔️", detalle: "de 1000 en 1000" }
];
