export const paths = {
 today:'M3 11 12 3l9 8v8q0 2-2 2H5q-2 0-2-2z M9 16h6',
 week:'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3M7 3v4m10-4v4M3 10h18M8 14h1m5 0h1m-7 3h1',
 progress:'M4 20v-6m7 6V9m7 11V4',
 more:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 dots:'M4 12h.6m7 0h.6m7 0h.6', plus:'M12 4v16M4 12h16', close:'M5 5l14 14M5 19 19 5',
 right:'m9 5 7 7-7 7', left:'m15 5-7 7 7 7', down:'m6 9 6 6 6-6',
 check:'m4 12 5 5L20 6', undo:'M5 9h10a6 6 0 0 1 0 12h-4M9 4 4 9l5 5',
 bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20q2 2 4 0M12 3v-1',
 filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 sun:'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 morning:'M2 17h20M6 21h12M6 14a6 6 0 0 1 12 0M12 2v3M3 6l2 2m14 0 2-2M1 13h2m18 0h2',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12ZM17 3v6m-3-3h6',
 anytime:'M12 12C0-5-3 29 12 12S24 29 12 12Z',
 leaf:'M4 18Q1 5 21 3Q22 21 7 19M3 22l12-12',
 clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 6v6l4 2',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 list:'M9 6h12M9 12h12M9 18h12M3 6l1 1 2-3M3 12l1 1 2-3M3 18l1 1 2-3',
 points:'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z',
 heart:'M12 21C-8 8 7-1 12 7 17-1 32 8 12 21Z',
 share:'M3 21q1-7 8-7t8 7M7 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M20 7v6m-3-3h6',
 edit:'M3 21l2-6L17 3l4 4L9 19zM14 6l4 4',
 export:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
 settings:'M12 3a9 9 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 timer:'M4 14a8 8 0 1 0 16 0 8 8 0 1 0-16 0M9 2h6m-3 0v4m0 8 3-3m3-4 2-2',
 archive:'M4 8v12h16V8M3 4h18v4H3zM10 12h4',
 focus:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
}
export const icon=(key,w=21)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="${key==='dots'?3:key==='progress'?3:1.85}"><path d="${paths[key]||paths.check}"/></svg>`
export const art={
 walk:['#fae8ca','#8a421e','<path fill="#e8904a" d="M4 21l4-12 5 4 6-1q4 6 11 8t4 8H6z"/><path fill="#fffaf0" d="M5 22q6-1 11 1h18v5H5z"/><path d="m17 15 3-3m1 5 2-2m1 4 2-2M6 17q3 0 6 5"/>'],
 plant:['#dceedd','#265940','<path fill="#72ad70" d="M17 17Q3 18 4 7q12 0 13 10ZM18 15Q17 3 30 3q1 12-12 12"/><path d="M17 22q0-11 7-13m-7 9-7-6"/><path fill="#e39862" d="M9 20h17l-2 11H11z"/><path d="M9 23h17"/>'],
 read:['#e5e4f8','#514683','<path fill="#a39dd6" d="M3 9q9-2 15 3 7-5 15-3v19q-10-2-15 2-7-4-15-2z"/><path fill="#fffdf6" d="M6 5q8 0 12 4 5-4 12-4v18q-8 0-12 4-5-4-12-4z"/><path d="M18 9v17M10 11l4 1m-4 4 4 1m8-5 4-1m-4 6 4-1"/>'],
 box:['#f6e6d6','#7b4a2c','<path fill="#efb675" d="M4 11 18 4l14 7v15l-14 6-14-6z"/><path d="m4 11 14 6 14-6M18 17v15M11 8l14 6v6"/>'],
 cup:['#f9e3d9','#84462f','<path fill="#fff9f1" d="M6 12h20q0 17-10 17T6 12Z"/><path d="M26 14q12-1 0 9M4 30h25M12 8q-3-3 0-5m6 5q-3-3 0-5"/>'],
 write:['#ddecf8','#315c7b','<rect x="6" y="5" width="21" height="26" rx="3" fill="#9ec8e3"/><path d="M11 6v24M4 12h4m-4 6h4m-4 6h4"/><path fill="#ffda85" d="m17 26 1-6L30 8l3 3-12 13z"/>'],
}
export const badge=key=>{
 const [bg,color,shape]=art[key]||art.plant
 return `<span class="badge" style="background:${bg}"><svg aria-hidden="true" width="32" height="32" viewBox="0 0 36 36" fill="none" stroke="${color}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${shape}</svg></span>`
}
export const face=n=>`<svg aria-hidden="true" viewBox="0 0 36 36" width="34" height="34" fill="none" stroke="#354632" stroke-width="1.65" stroke-linecap="round"><circle cx="18" cy="18" r="15" fill="${['#cfdef1','#fce28e','#c5e4a2'][n]}"/>${n===0?'<path d="M9 16q2 2 5 0m8 0q2 2 5 0m-12 7h6"/>':n===1?'<path d="M12 14v2m12-2v2m-11 5q5 5 10 0"/>':'<path d="M10 16q2-5 5 0m6 0q2-5 5 0M12 21q6 10 12 0z" fill="#354632"/>'}</svg>`
export const tree=count=>`<svg aria-hidden="true" viewBox="0 0 160 150" width="155" height="145">
<ellipse cx="80" cy="139" rx="48" ry="6" fill="#aec88f" opacity=".6"/>
<path d="M80 99Q69 50 81 22" fill="none" stroke="#386748" stroke-width="3"/>
${Array.from({length:Math.min(9,count)},(_,i)=>`<g transform="translate(${i<4?76:78} ${94-i*8}) scale(${i%2?-1:1} 1) rotate(${i*4-18})"><path d="M0 0Q-5-30-49-36Q-44 1 0 0" fill="${['#327553','#78a54d','#42885b','#9abb54'][i%4]}"/><path d="M0 0-35-25" stroke="#204a31" stroke-width="1.5" fill="none"/></g>`).join('')}
<path d="M48 98h64l-9 36q-23 9-46 0z" fill="#ce6941"/><path d="M48 98h49l-9 39-31-3z" fill="#eb905d"/><rect x="44" y="92" width="72" height="13" fill="#ef9e64" rx="4"/><path d="M65 117q10 10 20 0" fill="none" stroke="#883d27" stroke-width="2" stroke-linecap="round"/></svg>`
