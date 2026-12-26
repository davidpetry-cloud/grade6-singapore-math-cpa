/* Tool drawings follow the theme: no fixed colours, and every colour they name
   has a light and a dark value that can be read. Run: node tool-colours.test.js */
const fs=require("fs");
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log("  FAIL "+m);}else console.log("  ok   "+m);};
const css=fs.readFileSync("curriculum.css","utf8");
const tools=["curriculum-core.js","integer-line.js","coord-plane.js","dist-builder.js","balance-scale.js","angle-chase.js","circle-tools.js","net-fold.js"];
const pages=fs.readdirSync(".").filter(f=>/^unit-\d\d-.*\.html$/.test(f));
console.log("\nno fixed colours in the drawings");
const used=new Set();
[...tools,...pages].forEach(f=>{const s=fs.readFileSync(f,"utf8");
  const bad=s.match(/#[0-9a-f]{6}\b|["':]#fff\b/gi)||[];ok(!bad.length,f+(bad.length?" :: "+bad.join(" "):""));
  (s.match(/--(?:d|bar)-[a-z0-9-]+/g)||[]).forEach(n=>used.add(n));});
const block=(from,to)=>{const i=css.indexOf(from);return i<0?"":css.slice(i,css.indexOf(to,i));};
const read=b=>Object.fromEntries([...b.matchAll(/(--(?:d-[a-z0-9-]+|on-ink|bar-\d)):\s*([^;}]+)/g)].map(m=>[m[1],m[2].trim()]));
const light={...read(block(":root{\n  /* Budapest","\n}")),...read(block(":root{\n  --on-ink","\n}"))};
const dark={...read(block(':root[data-theme="dark"]{\n  /* Night',"\n}")),...read(block('@media screen{:root[data-theme="dark"]{',"\n}}"))};
console.log("\nevery colour has both values");
const lost=[...used].filter(n=>!light[n]||!dark[n]);ok(used.size>15&&!lost.length,used.size+" names in use, all defined twice"+(lost.length?" :: "+lost:""));
/* the four surface names point at the page's own colours in the dark */
const page={"var(--paper)":"#0F151C","var(--card)":"#181F27","var(--amber-pale)":"#3A2C1C"};
const hex=c=>{c=page[c]||c;if(c.length===4)c="#"+[...c.slice(1)].map(x=>x+x).join("");return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);};
const lum=c=>{const v=hex(c).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2];};
const ratio=(a,b)=>{a=lum(a);b=lum(b);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
console.log("\ncontrast");
[["light",light],["dark",dark]].forEach(([k,t])=>{
  const worst=(fs_,bs)=>Math.min(...fs_.flatMap(f=>bs.map(b=>ratio(t[f],t[b]))));
  const a=worst(["--d-ink","--d-muted","--d-teal-text","--d-amber-text","--d-peri-text","--d-rose-text"],["--d-ground","--d-card"]);ok(a>=4.5,`${k}: labels on the background, ${a.toFixed(1)}:1 or better`);
  const b=worst(["--d-on"],["--d-teal-text","--d-peri-text","--d-press","--d-rose","--d-rose-2","--bar-2","--bar-3","--bar-4"]);ok(b>=4.5,`${k}: labels on filled shapes, ${b.toFixed(1)}:1 or better`);
  const c=worst(["--d-ink","--d-axis","--d-grid","--d-edge","--d-amber-line","--d-rose"],["--d-ground"]);ok(c>=3,`${k}: lines to follow, ${c.toFixed(1)}:1 or better`);});
console.log(fail?`\n${fail} FAILURES`:"\nall passed");process.exit(fail?1:0);
