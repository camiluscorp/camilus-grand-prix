import { Flag } from "lucide-react";

import { APLICACION } from "../../constantes/aplicacion";

export default function Encabezado() {
  return (
    <header className="border-b border-slate-700 bg-slate-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-red-500/10 p-3">
            <Flag
              size={28}
              className="text-red-500"
            />
          </div>

          <div>
            <h1 className="text-xl font-bold italic tracking-wide sm:text-2xl">
              CAMILUS{" "}
              <span className="text-red-500">
                GP
              </span>
            </h1>

            <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
              {APLICACION.descripcion}
            </p>
          </div>

        </div>

        <span className="rounded-md border border-slate-700 px-3 py-1 text-xs text-slate-400">
          v{APLICACION.version}
        </span>

      </div>
    </header>
  );
}