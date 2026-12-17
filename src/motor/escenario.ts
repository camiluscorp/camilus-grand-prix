import { MOTOR } from "../constantes/motor";

export function dibujarEscenario(
  contexto: CanvasRenderingContext2D,
  ancho: number,
  alto: number,
  curvatura: number,
): void {

  const horizonte = alto * MOTOR.horizonte;

  dibujarCielo(
    contexto,
    ancho,
    horizonte,
  );

  dibujarMontanas(
    contexto,
    ancho,
    horizonte,
    curvatura,
  );

  dibujarTerreno(
    contexto,
    ancho,
    alto,
    horizonte,
  );
}

function dibujarCielo(
  contexto: CanvasRenderingContext2D,
  ancho: number,
  horizonte: number,
): void {

  const degradado =
    contexto.createLinearGradient(
      0,
      0,
      0,
      horizonte,
    );

  degradado.addColorStop(
    0,
    MOTOR.colores.cieloSuperior,
  );

  degradado.addColorStop(
    1,
    MOTOR.colores.cieloInferior,
  );

  contexto.fillStyle = degradado;

  contexto.fillRect(
    0,
    0,
    ancho,
    horizonte,
  );
}

function dibujarMontanas(
  contexto: CanvasRenderingContext2D,
  ancho: number,
  horizonte: number,
  curvatura: number,
): void {

  const desplazamiento =
    curvatura * ancho * 0.15;

  contexto.save();

  contexto.translate(
    desplazamiento,
    0,
  );

  // Montañas lejanas.

  contexto.fillStyle =
    MOTOR.colores.montanaLejana;

  contexto.beginPath();

  contexto.moveTo(-ancho, horizonte);

  contexto.lineTo(
    ancho * 0.05,
    horizonte * 0.55,
  );

  contexto.lineTo(
    ancho * 0.22,
    horizonte * 0.8,
  );

  contexto.lineTo(
    ancho * 0.48,
    horizonte * 0.18,
  );

  contexto.lineTo(
    ancho * 0.68,
    horizonte * 0.7,
  );

  contexto.lineTo(
    ancho * 0.88,
    horizonte * 0.38,
  );

  contexto.lineTo(
    ancho * 2,
    horizonte,
  );

  contexto.closePath();
  contexto.fill();

  // Nieve del Chimborazo.

  contexto.fillStyle =
    MOTOR.colores.nieve;

  contexto.beginPath();

  contexto.moveTo(
    ancho * 0.36,
    horizonte * 0.466,
  );

  contexto.lineTo(
    ancho * 0.48,
    horizonte * 0.18,
  );

  contexto.lineTo(
    ancho * 0.59,
    horizonte * 0.466,
  );

  contexto.lineTo(
    ancho * 0.51,
    horizonte * 0.39,
  );

  contexto.lineTo(
    ancho * 0.46,
    horizonte * 0.47,
  );

  contexto.lineTo(
    ancho * 0.42,
    horizonte * 0.39,
  );

  contexto.closePath();
  contexto.fill();

  // Montañas cercanas.

  contexto.fillStyle =
    MOTOR.colores.montanaCercana;

  contexto.beginPath();

  contexto.moveTo(-ancho, horizonte);

  contexto.lineTo(
    ancho * 0.12,
    horizonte * 0.78,
  );

  contexto.lineTo(
    ancho * 0.29,
    horizonte * 0.94,
  );

  contexto.lineTo(
    ancho * 0.43,
    horizonte * 0.74,
  );

  contexto.lineTo(
    ancho * 0.64,
    horizonte * 0.95,
  );

  contexto.lineTo(
    ancho * 0.85,
    horizonte * 0.72,
  );

  contexto.lineTo(
    ancho * 2,
    horizonte,
  );

  contexto.closePath();
  contexto.fill();

  contexto.restore();
}

function dibujarTerreno(
  contexto: CanvasRenderingContext2D,
  ancho: number,
  alto: number,
  horizonte: number,
): void {

  contexto.fillStyle =
    MOTOR.colores.cespedClaro;

  contexto.fillRect(
    0,
    horizonte,
    ancho,
    alto - horizonte,
  );
}