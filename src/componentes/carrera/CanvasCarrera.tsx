import type { RefObject } from "react";

import { MOTOR } from "../../constantes/motor";

interface CanvasCarreraProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
}

export default function CanvasCarrera({
  canvasRef,
}: CanvasCarreraProps) {

  return (
    <canvas
      ref={canvasRef}
      width={MOTOR.ancho}
      height={MOTOR.alto}
      className="block aspect-video h-auto w-full"
      aria-label="Escenario de carrera Camilus Grand Prix"
    />
  );
}