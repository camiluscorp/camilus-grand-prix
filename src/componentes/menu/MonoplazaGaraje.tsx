export default function MonoplazaGaraje({color, nombre, secundario='#f8fafc', dorsal}: {color:string; nombre:string; secundario?:string; dorsal?:number}) {
 return <svg viewBox="0 0 320 160" role="img" aria-label={`Monoplaza ${nombre}`} className="w-full">
 <ellipse cx="160" cy="136" rx="136" ry="13" fill="#020617" opacity=".8"/>
 <g transform="translate(15 12)">
 <path d="M18 91 L60 79 93 72 148 73 185 78 240 86 274 98 270 112 18 112Z" fill="#10151e"/>
 <g fill="#0b0e14" stroke="#475569" strokeWidth="2"><rect x="44" y="43" width="47" height="49" rx="12"/><rect x="204" y="44" width="50" height="51" rx="12"/><rect x="45" y="92" width="48" height="42" rx="12"/><rect x="205" y="92" width="51" height="42" rx="12"/></g>
 <path d="M16 94 L67 83 100 61 129 50 159 55 184 72 238 88 272 91 280 104 237 110 180 104 141 119 100 109 66 101 16 105Z" fill={color} stroke="#e2e8f0" strokeOpacity=".45"/>
 <path d="M82 92 L118 72 128 70 99 94Z" fill={secundario}/><path d="M68 84 L111 67 137 59 155 65 178 78 145 77 104 89Z" fill="#ffffff" opacity=".22"/>
 <ellipse cx="149" cy="78" rx="25" ry="13" fill="#111827"/><ellipse cx="149" cy="74" rx="9" ry="10" fill="#f1f5f9"/><path d="M126 76 Q149 47 172 76" fill="none" stroke="#111827" strokeWidth="5"/>
 <path d="M9 73 L30 70 30 115 9 119Z M259 50 L280 48 280 111 259 113Z" fill={color} stroke="#94a3b8"/>
 <path d="M30 91 L61 69 M30 97 L61 110 M240 86 L221 66 M240 99 L221 111" stroke="#94a3b8" strokeWidth="3"/>
 <circle cx="69" cy="113" r="12" fill="#64748b" stroke="#111827" strokeWidth="4"/><circle cx="230" cy="113" r="13" fill="#64748b" stroke="#111827" strokeWidth="4"/>
 <text x="104" y="101" fontSize="13" fill="#fff" stroke="#17212e" strokeWidth=".9" paintOrder="stroke" fontWeight="bold">{dorsal ?? "GP"}</text></g></svg>;
}
