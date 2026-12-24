import type {Piloto} from '../../constantes/equipos';

/** Galería de perfiles que se presenta en el diálogo de la parrilla. */
export default function ParrillaPilotos({pilotos}:{pilotos:readonly Piloto[]}) {
  return <div className="perfiles-contenido">
      <p className="perfiles-nota">Identidades ficticias de Camilus GP. Cada piloto de IA tiene un ritmo y un estilo de conducción propios.</p>
      <div className="perfiles-grid">
        {pilotos.map(p=><article key={p.id} className={'perfil-tarjeta '+(p.perfil.tipo==='jugador'?'perfil-tuyo':'')} style={{'--perfil-color':p.color} as React.CSSProperties}>
          <div className="perfil-superior"><span className="perfil-dorsal">#{p.id}</span>{p.perfil.tipo==='ia'?<span className="perfil-pais">{p.perfil.bandera} {p.perfil.nacionalidad}</span>:<span className="perfil-usuario">TÚ</span>}</div>
          <h4 className="perfil-nombre">{p.perfil.nombre}</h4>
          <p className="perfil-equipo"><i aria-hidden="true"/>{p.nombre}</p>
          {p.perfil.tipo==='ia'?<>
            <p className="perfil-detalles">{p.perfil.ciudad} · {p.perfil.edad} años</p>
            <span className="perfil-estilo">{p.perfil.estilo}</span>
            <p className="perfil-descripcion">{p.perfil.descripcion}</p>
          </>:<>
            <span className="perfil-estilo">Piloto personalizado</span>
            <p className="perfil-descripcion">Tú decides el estilo de conducción de tu monoplaza.</p>
          </>}
        </article>)}
      </div>
    </div>;
}
