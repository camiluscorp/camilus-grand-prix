import { APLICACION } from "../../constantes/aplicacion";

export default function PiePagina() {
  return (
    <footer className="border-t border-slate-800 py-5 text-center">
      <p className="text-xs text-slate-500">
        Desarrollado por{" "}
        <span className="font-medium text-slate-300">
          {APLICACION.desarrollador}
        </span>
        {" "}© {APLICACION.anio}
      </p>
      <a
        href={import.meta.env.BASE_URL + "imagenes/circuitos/riobamba/CREDITOS.md"}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-block text-xs text-slate-400 underline hover:text-white"
      >
        Créditos fotográficos de Riobamba
      </a>
    </footer>
  );
}