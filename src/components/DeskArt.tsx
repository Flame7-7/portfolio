import React from 'react';

export function DeskArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 128 90" shapeRendering="crispEdges"
      className="w-full max-w-[390px] mx-auto [background:radial-gradient(ellipse,rgba(var(--accent-rgb),.11),transparent_70%)]">
      <defs>
        <path id="spark" d="M0 -3h1v3h3v1H1v3H0V1h-3V0h3z"/>
      </defs>
      <g fill="var(--accent)">
        <use href="#spark" x="13" y="33"/>
        <use href="#spark" x="54" y="15"/>
        <use href="#spark" x="111" y="26"/>
        <path d="M27 19h2v2h-2zM99 11h1v1h-1zM118 44h2v2h-2zM4 55h1v1H4z"/>
      </g>
      {/* Desk and shelf */}
      <path fill="#484451" d="M4 75h119v2H4zM13 77h100v2H13zM20 81h23v1H20zM82 81h18v1H82z"/>
      <path fill="#96868b" d="M7 73h113v2H7z"/>
      {/* Potted fern */}
      <path fill="#448877" d="M109 63V48h2v9h3v-4h5v4h-3v3h-5v3zM109 58h-5v-3h-3v-5h4v3h4z"/>
      <path fill="var(--accent)" d="M109 52v-7h2v-3h4v6h-2v4zM101 50h4v2h-4zM116 53v-2h5v2z"/>
      <path fill="#bd7460" d="M103 62h14v4h-2v7h-10v-7h-2z"/>
      <path fill="#ffbc88" d="M103 62h11v3h-11zM105 67h7v5h-7z"/>
      {/* Vintage terminal */}
      <path fill="#837888" d="M61 26h35v2h3v3h2v30h-3v3h-9v5h6v4H62v-4h7v-5h-8z"/>
      <path fill="#b6a9a3" d="M86 28h10v3h2v29h-9zM69 66h17v3H69zM62 69h28v3H62z"/>
      <path fill="#eee1c9" d="M56 26h34v2h2v34h-2v2H56v-2h-2V28h2z"/>
      <path fill="#fff9e6" d="M56 26h34v2H56zM54 28h2v32h-2z"/>
      <path fill="#8c8485" d="M59 30h28v2h2v23h-2v2H59v-2h-2V32h2zM95 35h1v12h-1zM58 59h8v2h-8z"/>
      <path fill="#122827" d="M61 32h24v2h2v19h-2v2H61v-2h-2V34h2z"/>
      <path fill="var(--accent)" d="M64 38h2v2h2v2h2v3h-2v2h-2v2h-2v-3h2v-2h2v-1h-2v-2h-2zM84 59h4v2h-4z"/>
      <path className="motion-safe:animate-pulse" fill="var(--accent)" d="M73 47h8v2h-8z"/>
      {/* Ginger tabby */}
      <path fill="#be7058" d="M20 70H10v-3H7V56h2v-3h4v3h-1v8h8z"/>
      <path fill="#ffbd7b" d="M7 59v-5h2v-2h4v4h-2v3zM7 62h5v3H7z"/>
      <path fill="#f4a466" d="M17 73V61h2v-5h3v-5h-2V33h4v2h3v3h4v2h10v-2h3v-3h3v-2h3v20h-2v3h-4v6h3v5h5v6z"/>
      <path fill="#ffc68a" d="M22 45h26v8h-3v3H25v-2h-3zM21 60h11v12H19v-8h2z"/>
      <path fill="#bb684e" d="M22 37h2v2h3v3h-5zM45 39h2v-2h1v5h-3zM30 40h3v5h-3zM36 40h3v4h-3zM19 60h7v3h-7zM17 66h6v3h-6z"/>
      <path fill="#fff0cb" d="M34 51h10v5h-2v7h3v5h6v5H34v-3h3v-5h-3v-6h-3v-4h3z"/>
      <path fill="#28232e" d="M30 46h3v5h-3zM44 46h3v5h-3zM37 51h3v2h-3zM28 70h2v3h-2zM40 69h2v4h-2z"/>
      <path fill="#ff8275" d="M26 51h5v2h-5zM45 51h4v2h-4z"/>
      <path fill="#8f8792" d="M49 70h16v3H49z"/>
      <path fill="#f5e4cb" d="M50 68h4v2h-4zM55 68h4v2h-4zM60 68h4v2h-4z"/>
    </svg>
  );
}
