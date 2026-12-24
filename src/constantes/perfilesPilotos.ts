/** Identidades ficticias creadas para Camilus GP; no son biografías reales. */
export type EstiloPiloto = 'Atacante' | 'Técnico' | 'Calculador' | 'Constante' | 'Velocista';
export interface PerfilRival {
  readonly tipo:'ia';
  readonly id:string;
  readonly nombre:string;
  readonly nacionalidad:string;
  readonly bandera:string;
  readonly ciudad:string;
  readonly edad:number;
  readonly estilo:EstiloPiloto;
  readonly descripcion:string;
  readonly ritmo:number;
  readonly agresividad:number;
}
export interface PerfilJugador {readonly tipo:'jugador';readonly id:'jugador';readonly nombre:string}
export type PerfilPiloto = PerfilRival | PerfilJugador;

const piloto=(id:string,nombre:string,nacionalidad:string,bandera:string,ciudad:string,edad:number,estilo:EstiloPiloto,descripcion:string,ritmo:number,agresividad:number):PerfilRival=>({tipo:'ia',id,nombre,nacionalidad,bandera,ciudad,edad,estilo,descripcion,ritmo,agresividad});

/** Los 19 perfiles se ordenan por dorsal habitual (2–20). */
export const PERFILES_RIVALES: readonly PerfilRival[] = [
  piloto('cardenas','Mateo Cárdenas','Ecuador','🇪🇨','Quito',27,'Técnico','Preciso en las frenadas y especialista en enlazar curvas.',1.009,.96),
  piloto('vinueza','Emilia Vinueza','Ecuador','🇪🇨','Riobamba',25,'Atacante','Busca huecos en las primeras vueltas y no renuncia a un adelantamiento.',1.006,1.10),
  piloto('ledesma','Tomás Ledesma','Argentina','🇦🇷','Córdoba',31,'Calculador','Lee el tráfico con paciencia y espera el momento adecuado para atacar.',.997,.92),
  piloto('mera','Nicolás Mera','Ecuador','🇪🇨','Guayaquil',26,'Velocista','Prefiere las rectas largas, las salidas limpias y los duelos de velocidad.',1.003,1.03),
  piloto('paredes','Valentina Paredes','Ecuador','🇪🇨','Cuenca',24,'Técnico','Dibuja trazadas limpias en circuitos urbanos y sectores estrechos.',1.005,.97),
  piloto('laurent','Sven Laurent','Francia','🇫🇷','Lyon',29,'Constante','Mantiene un ritmo competitivo sin cambios bruscos de trayectoria.',1.008,.96),
  piloto('salvatierra','Diego Amaru Salvatierra','Perú','🇵🇪','Cusco',28,'Atacante','Se siente cómodo en desniveles y aprovecha cada oportunidad de rebase.',1.004,1.08),
  piloto('penaherrera','Martín Peñaherrera','Ecuador','🇪🇨','Ibarra',32,'Calculador','Protege su ritmo en el tráfico y prefiere los adelantamientos seguros.',.995,.90),
  piloto('torres','Camila Torres','Colombia','🇨🇴','Medellín',23,'Atacante','Rápida de reflejos y decidida cuando aparece un carril libre.',1.001,1.12),
  piloto('quishpe','Rafael Quishpe','Ecuador','🇪🇨','Ambato',30,'Velocista','Se desenvuelve especialmente bien en óvalos y curvas rápidas.',1.007,1.04),
  piloto('andrade','Elisa Andrade','Ecuador','🇪🇨','Latacunga',26,'Técnico','Le gusta ganar tiempo con frenadas progresivas y buena salida de curva.',1.003,.97),
  piloto('becerra','Joaquín Becerra','Chile','🇨🇱','Valparaíso',22,'Atacante','Joven promesa que intenta recuperar posiciones desde el inicio.',.994,1.09),
  piloto('guaranda','Paula Guaranda','Ecuador','🇪🇨','Loja',24,'Constante','Administra su velocidad y evita maniobras precipitadas.',.989,.94),
  piloto('costa','Leonardo Costa','Brasil','🇧🇷','Curitiba',31,'Velocista','Disfruta los tramos abiertos y las aceleraciones prolongadas.',1.002,1.03),
  piloto('morales','Inés Morales','España','🇪🇸','Valencia',28,'Calculador','Conoce el valor de mantener distancia antes de cambiar de carril.',.999,.91),
  piloto('solis','Thiago Solís','Ecuador','🇪🇨','Manta',25,'Atacante','Combativo en los duelos rueda a rueda, siempre busca una línea alternativa.',.996,1.10),
  piloto('zambrano','Lía Zambrano','Ecuador','🇪🇨','Portoviejo',22,'Constante','Construye su carrera vuelta a vuelta y se adapta al tráfico.',.988,.95),
  piloto('moreau','Gabriel Moreau','Canadá','🇨🇦','Montreal',30,'Técnico','Combina frenadas firmes y una conducción precisa en sectores complejos.',1.012,.98),
  piloto('rios','Samuel Ríos','Ecuador','🇪🇨','Tena',27,'Velocista','Aprovecha la aceleración y destaca en carreteras de curvas abiertas.',1.007,1.05),
];

/** Abreviatura útil en vistas de poco espacio; conserva el apellido. */
export function nombreCortoPerfil(nombre:string):string {
  const partes=nombre.split(' ').filter(Boolean);
  return partes.length>1?partes[0]!.charAt(0)+'. '+partes.at(-1):nombre;
}
