const fs = require("node:fs");
const path = require("node:path");
const dir = path.join(__dirname, "../apps/web/public/art");
fs.mkdirSync(dir, { recursive: true });
let seed = 1;
function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function n(a,b) { return +(a + (b-a)*rand()).toFixed(1); }
function art(kind) {
  seed = kind.charCodeAt(0) * 123;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500"><defs>
  <radialGradient id="plate"><stop stop-color="#fffdf0"/><stop offset=".72" stop-color="#eee4cd"/><stop offset=".84" stop-color="#fff9e8"/><stop offset="1" stop-color="#c9b895"/></radialGradient>
  <radialGradient id="meat" cx=".3" cy=".2"><stop stop-color="#ffbf52"/><stop offset=".45" stop-color="#e97522"/><stop offset="1" stop-color="#963819"/></radialGradient>
  <radialGradient id="leaf"><stop stop-color="#a8c659"/><stop offset="1" stop-color="#397236"/></radialGradient>
  <radialGradient id="tom"><stop stop-color="#ff9861"/><stop offset=".7" stop-color="#e54d28"/><stop offset="1" stop-color="#a82b1a"/></radialGradient>
  <radialGradient id="grain"><stop stop-color="#ffe8a5"/><stop offset="1" stop-color="#d5a760"/></radialGradient>
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter>
  <clipPath id="inside"><ellipse cx="300" cy="246" rx="171" ry="160"/></clipPath></defs>
  <ellipse cx="307" cy="270" rx="217" ry="192" fill="#502a1e" opacity=".25" filter="url(#shadow)"/>
  <ellipse cx="300" cy="247" rx="216" ry="201" fill="url(#plate)"/>
  <ellipse cx="300" cy="246" rx="184" ry="174" fill="#b5a17c" opacity=".45"/>
  <ellipse cx="300" cy="246" rx="174" ry="163" fill="url(#grain)"/><g clip-path="url(#inside)">`;
  for(let i=0;i<580;i++) {
    let x=n(125,475), y=n(85,410);
    s += `<ellipse cx="${x}" cy="${y}" rx="${n(3,7)}" ry="${n(1,2.5)}" transform="rotate(${n(0,180)} ${x} ${y})" fill="${["#ffe7a2","#fff1c5","#c58a3e","#eabd71","#f6d88c"][Math.floor(rand()*5)]}"/>`;
  }
  function leaves(cx,cy,rx,ry,count) {
    let t="";
    for(let i=0;i<count;i++) {
      let a=rand()*Math.PI*2,r=Math.sqrt(rand()),x=+(cx+Math.cos(a)*rx*r).toFixed(1),y=+(cy+Math.sin(a)*ry*r).toFixed(1);
      t+=`<g transform="translate(${x} ${y}) rotate(${n(-80,80)})"><path d="M-13 0 Q-4 -13 12 0 Q0 12 -13 0" fill="url(#leaf)" stroke="#46733b" stroke-width=".7"/><path d="M-10 0 L9 0" stroke="#c5d582" stroke-width=".8"/></g>`;
    } return t;
  }
  function tomato(x,y) { return `<g transform="translate(${x} ${y}) rotate(${n(0,90)})"><circle r="16" fill="url(#tom)"/><circle r="11" fill="none" stroke="#ff9b64" stroke-width="1.5"/><path d="M-9 -4 L8 5 M-4 10 L4 -10" stroke="#ffb17a" stroke-width="2"/><circle r="3" fill="#ffd18a"/></g>`; }
  if(kind==="grill") {
    s+=leaves(385,184,70,61,75);
    for(let i=0;i<10;i++) s+=tomato(n(345,440),n(135,235));
    for(let i=0;i<15;i++) s+=`<g transform="translate(${n(170,344)} ${n(175,330)}) rotate(${n(-45,45)})"><path d="M-26 -13 Q-15 -26 6 -22 L27 -10 Q33 5 19 18 L-9 23 Q-28 17 -30 3Z" fill="url(#meat)" stroke="#a64a20" stroke-width="1.5"/><path d="M-18 -12 L-7 14 M-4 -17 L7 12 M10 -13 L19 7" stroke="#702e1c" stroke-width="3.2" opacity=".65" stroke-linecap="round"/></g>`;
  } else if(kind==="bowl") {
    s+=leaves(240,195,90,75,110);
    for(let i=0;i<60;i++) s+=`<circle cx="${n(320,440)}" cy="${n(240,355)}" r="${n(4,8)}" fill="${rand()>.5?"#e9b563":"#d19a4c"}" stroke="#bd813d" stroke-width=".6"/>`;
    for(let i=0;i<15;i++) s+=tomato(n(190,330),n(260,370));
  } else if(kind==="rice") {
    s+=leaves(398,210,48,85,65);
    for(let i=0;i<20;i++) s+=tomato(n(175,265),n(175,315));
    for(let i=0;i<90;i++) s+=`<ellipse cx="${n(255,365)}" cy="${n(140,340)}" rx="${n(3,7)}" ry="2" fill="#a85426"/>`;
  } else {
    s+=leaves(380,190,55,55,55);
    for(let i=0;i<2;i++) s+=`<g transform="translate(${245+i*77} ${247+i*18}) rotate(-28)"><rect x="-40" y="-110" width="80" height="215" rx="30" fill="url(#grain)" stroke="#b68a52" stroke-width="2"/><ellipse cy="-93" rx="35" ry="20" fill="#ae6432"/><ellipse cy="-95" rx="27" ry="13" fill="#70913e"/><path d="M-22 -90 Q0 -110 20 -92" stroke="#d36529" stroke-width="7" fill="none"/></g>`;
  }
  return s+`</g><g transform="translate(405 328) rotate(28)"><path d="M-27 0 A27 27 0 0 1 27 0 L-27 0" fill="#f4c947" stroke="#d3a532" stroke-width="2"/><path d="M-21 -3 A21 21 0 0 1 21 -3 Z" fill="#ffdf72"/><path d="M0 -3 L-13 -17 M0 -3 L0 -23 M0 -3 L13 -17" stroke="#fff0a1" stroke-width="2"/></g></svg>`;
}
for(const kind of ["grill","bowl","rice","wrap"]) fs.writeFileSync(path.join(dir,kind+".svg"),art(kind));
