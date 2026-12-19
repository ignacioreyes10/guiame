export const ASPECTO_BOTONES_PREDETERMINADO = {
  tamano: "normal",
  forma: "actual",
} as const;

export const TAMANOS_BOTONES = [
  { valor: "normal", etiqueta: "Normal" },
  { valor: "grande", etiqueta: "Grande" },
  { valor: "gigante", etiqueta: "Gigante" },
] as const;

export const FORMAS_BOTONES = [
  { valor: "actual", etiqueta: "Habitual" },
  { valor: "redondeada", etiqueta: "Redondeados" },
] as const;
