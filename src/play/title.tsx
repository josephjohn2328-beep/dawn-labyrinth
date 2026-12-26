export function TitleArt() {
  return <svg viewBox="0 0 320 260" role="img" aria-label="">
    <defs>
      <radialGradient id="lantern" r="60%"><stop offset="0" stopColor="#ffd98a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
      <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3e6c6" /><stop offset="1" stopColor="#d9c394" /></linearGradient>
      <linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fff2b8" stopOpacity=".9" /><stop offset="1" stopColor="#fff2b8" stopOpacity="0" /></linearGradient>
    </defs>
    <g transform="rotate(-3 160 130)">
      <rect x="22" y="36" width="276" height="196" rx="8" fill="#000" opacity=".3" transform="translate(5 7)" />
      <rect x="22" y="36" width="276" height="196" rx="8" fill="url(#paper)" stroke="#8a6a3a" strokeWidth="3" />
      <g fill="#2f6b4a" opacity=".85"><rect x="44" y="58" width="52" height="30" rx="6" /><rect x="214" y="62" width="64" height="26" rx="6" /><rect x="44" y="176" width="70" height="34" rx="6" /></g>
      <g fill="#34476e"><rect x="120" y="58" width="68" height="30" rx="3" /><rect x="214" y="176" width="64" height="34" rx="3" /><rect x="132" y="108" width="40" height="46" rx="3" /></g>
      <path d="M52 132H110V104H192V150H246V196" fill="none" stroke="#fff6dc" strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M52 132H110V104H192V150H246V196" fill="none" stroke="var(--signal)" strokeWidth="4" strokeDasharray="2 9" strokeLinecap="round" />
      <circle cx="52" cy="132" r="9" fill="#1f2a4a" /><circle cx="52" cy="132" r="4" fill="#ffd98a" />
      <g transform="translate(246 196)"><path d="M-12 0V-44M12 0V-44" stroke="#4a3320" strokeWidth="6" /><path d="M-18-44h36" stroke="#4a3320" strokeWidth="6" strokeLinecap="round" />
        <path d="M-14 -44L-34 -150H34L14 -44z" fill="url(#beam)" opacity=".9" /><text y="-52" textAnchor="middle" fontSize="16" fontWeight="900" fill="#8a4a10">G</text></g>
    </g>
    {[[36, 36], [292, 214]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="34" fill="url(#lantern)" /><circle cx={x} cy={y} r="6" fill="#ffd98a" stroke="#6b4a1a" strokeWidth="2" /></g>)}
  </svg>;
}
