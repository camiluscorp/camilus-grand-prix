export const MOTOR = {
  ancho: 1280,
  alto: 720,

  horizonte: 0.42,

  velocidadDemostracion: 180,

  longitudSegmento: 200,
  distanciaDibujo: 300,

  colores: {
    cieloSuperior: "#69A9DF",
    cieloInferior: "#D9ECF7",

    montanaLejana: "#8FA9B8",
    montanaCercana: "#657F8D",
    nieve: "#F1F5F9",

    cespedClaro: "#739B50",
    cespedOscuro: "#638B43",

    carreteraClara: "#565B63",
    carreteraOscura: "#50555D",

    bordilloRojo: "#DC4545",
    bordilloBlanco: "#F1F5F9",

    lineaCarril: "#E2E8F0",
  },
} as const;