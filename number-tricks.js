/* number-tricks.js — "Number Tricks, and Why They Work" (number-tricks.html).
   Each trick follows the CPA order: build it, draw it, write it, then why.
   To add one, add an entry to TRICKS: `boxes` states each number's limits,
   `work` returns the written lines, `draw` returns the picture. Pictures use
   the page's color variables, so they follow light and dark by themselves. */
(function(){
const c=n=>n.toLocaleString("en-US");
const room=el=>Math.max(240,Math.min(780,Math.round(el.getBoundingClientRect().width)||780));
const wide=(t,s=15)=>String(t).length*s*.6;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ---- drawing: one unit is one screen pixel, so text keeps its real size ---- */
const text=(x,y,t,o={})=>`<text x="${x}" y="${y}" font-family="${o.f||"Lexend"}" font-size="${o.s||15}" font-weight="${o.w||400}" fill="var(--${o.c||"text"})" text-anchor="${o.a||"middle"}">${t}</text>`;
const rect=(x,y,w,h,k="teal",o="")=>`<rect x="${x}" y="${y}" width="${Math.max(.5,w)}" height="${Math.max(.5,h)}" fill="var(--${k}-pale)" stroke="var(--${k})" stroke-width="1.5" ${o}/>`;
const HATCH=`<defs><pattern id="nt-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8" stroke="var(--rose)" stroke-width="3"/></pattern></defs>`;
const gone=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${Math.max(.5,w)}" height="${Math.max(.5,h)}" fill="url(#nt-hatch)" stroke="var(--rose)" stroke-width="1.5"/>`;
const inside=(x,t,VW,s=15)=>clamp(x,wide(t,s)/2+1,VW-wide(t,s)/2-1);
const tile=(x,y,w,t,k)=>rect(x,y,w,40,k,'rx="6"')+text(x+w/2,y+27,t,{s:19,w:600});
const digits=n=>String(n).split("").map(Number);
const flip=n=>+String(n).padStart(3,"0").split("").reverse().join("");

const TRICKS=[
/* ================= FAST, USING TENS ================= */
{id:"split",group:0,tab:"Split into tens",title:"Split into tens and ones",blurb:"23 × 7 is 20 × 7 and 3 × 7",
 rule:"Break the bigger number into tens and ones. Multiply each part. Add.",
 build:["Lay out 7 rows of 23 with place-value discs.","Slide the tens to one side and the ones to the other.","Count each side. The two counts together are the answer."],
 boxes:[["number","a",11,99,1,23],["times","b",2,9,1,7]],
 work:({a,b})=>{const t=a-a%10,o=a%10;return o?[`${a} × ${b}`,`= ${t} × ${b} + ${o} × ${b}`,`= ${t*b} + ${o*b}`,`= <b>${a*b}</b>`]:[`${a} × ${b}`,`${a} is all tens, so there is nothing to split.`,`= <b>${a*b}</b>`];},
 draw(VW,{a,b}){const t=a-a%10,o=a%10,W=VW-2,h=96,w=W*t/a,big=`${t} × ${b} = ${t*b}`,small=`${o} × ${b} = ${o*b}`,fits=wide(small)+10<W-w;
  let s=rect(1,28,w,h)+text(w/2,18,t,{w:600})+text(1+w/2,28+h/2+5,big);
  if(o)s+=rect(1+w,28,W-w,h,"amber")+text(inside(1+w+(W-w)/2,o,VW),18,o,{w:600})+text(inside(1+w+(W-w)/2,small,VW),fits?28+h/2+5:28+h+22,small);
  return{h:28+h+(o&&!fits?32:6),s,say:`A rectangle ${a} wide and ${b} tall`+(o?`, cut into ${t} and ${o}. The parts hold ${t*b} and ${o*b}.`:`, holding ${a*b}.`)};},
 why:"A rectangle that is 23 wide and 7 tall does not change size when you cut it. The two pieces still make the whole. Tens are the easy piece, because 20 × 7 is just 2 × 7 tens.",
 more:"This is called the distributive property. You meet it again in Unit 5, Day 8, with letters in place of numbers.",
 turn:[["34 × 6","180 + 24 = 204"],["52 × 8","400 + 16 = 416"],["78 × 4","280 + 32 = 312"]]},

{id:"nearly",group:0,tab:"Nearly ten",title:"Nearly ten: go over, then step back",blurb:"7 × 9 is 7 × 10, take away 7",
 rule:"To multiply by 9, multiply by 10. Then take away one group.",
 build:["Fill 7 ten-frames, one for each group of ten.","Take one counter out of every frame.","Each frame now holds 9. You took away 7 counters in all."],
 boxes:[["number","n",2,99,1,7]],choice:["times","m",[["9","9"],["19","19"],["99","99"]]],
 work:({n,m})=>[`${n} × ${m}`,`= ${n} × ${m+1} − ${n}`,`= ${c(n*(m+1))} − ${n}`,`= <b>${c(n*m)}</b>`],
 draw(VW,{n,m}){const W=VW-2,T=m+1,p=Math.max(W/T,12),keep=W-p,lab=`${m} groups of ${n} = ${c(n*m)}`,off=`take away 1 group of ${n}`;
  let s=HATCH+text(VW/2,16,`${T} groups of ${n} = ${c(n*T)}`,{w:600})+`<path d="M1 34V26H${VW-1}V34" fill="none" stroke="var(--muted)" stroke-width="1.5"/>`+rect(1,40,keep,56)+gone(1+keep,40,p,56);
  if(T<=20)for(let i=1;i<T-1;i++)s+=`<path d="M${1+i*W/T} 40v56" stroke="var(--teal)" stroke-width="1"/>`;
  s+=text(1+keep/2,118,lab)+text(VW-1,140,off,{a:"end",c:"rose-text"});
  return{h:148,s,say:`A bar of ${T} groups of ${n}. The last group is crossed out, leaving ${m} groups, which is ${c(n*m)}.`};},
 why:"Nine groups is one group fewer than ten groups. Ten groups is easy, so do that first and give one back. It works just as well next to 20 or 100.",
 more:"It works with prices too. Three things at $1.99 cost $6.00, take away 3 cents.",
 turn:[["8 × 9","80 − 8 = 72"],["36 × 9","360 − 36 = 324"],["14 × 99","1,400 − 14 = 1,386"]]},

{id:"half",group:0,tab:"Half of ten",title:"Five is half of ten",blurb:"48 × 5 is half of 480",
 rule:"To multiply by 5, multiply by 10. Then halve it.",
 build:["Put 10 cubes in a stick. Make one stick for each group.","Snap every stick in half.","Each half is a five. Half the cubes is the answer."],
 boxes:[["number","n",2,999,1,48]],choice:["times","m",[["5","5"],["50","50"],["25","25"]]],
 work:({n,m})=>{const T=m===5?10:100,k=T/m;return[`${n} × ${m}`,`= ${n} × ${T} ÷ ${k}`,`= ${c(n*T)} ÷ ${k}`,`= <b>${c(n*m)}</b>`];},
 draw(VW,{n,m}){const T=m===5?10:100,k=T/m,W=VW-2,w=W/k,ans=c(n*m);
  let s=text(VW/2,16,`${n} × ${T} = ${c(n*T)}`,{w:600})+`<path d="M1 34V26H${VW-1}V34" fill="none" stroke="var(--muted)" stroke-width="1.5"/>`;
  for(let i=0;i<k;i++)s+=rect(1+i*w,40,w,56,i?"amber":"teal")+text(1+i*w+w/2,73,ans,{w:i?400:600});
  s+=text(1,118,`one ${k===2?"half":"quarter"} = ${n} × ${m}`,{a:"start",c:"teal-text"});
  return{h:126,s,say:`A bar worth ${c(n*T)}, cut into ${k} equal parts of ${ans}.`};},
 why:"5 is half of 10, 50 is half of 100, and 25 is a quarter of 100. So do the easy one, then cut the answer into 2 or 4 equal parts.",
 more:"With an even number you can halve first: half of 48 is 24, and 24 tens is 240.",
 turn:[["64 × 5","640 ÷ 2 = 320"],["18 × 50","1,800 ÷ 2 = 900"],["12 × 25","1,200 ÷ 4 = 300"]]},

{id:"double",group:0,tab:"Double and halve",title:"Double one, halve the other",blurb:"16 × 35 is the same as 8 × 70",
 rule:"Halve one number and double the other. The answer stays the same.",
 build:["Make a rectangle of tiles, 6 rows of 5.","Cut it in half across the middle.","Put the halves side by side: 3 rows of 10. No tile was added or lost."],
 boxes:[["even number","a",4,24,2,16],["times","b",5,50,1,35]],
 work:({a,b})=>[`${a} × ${b}`,`= ${a/2} × ${b*2} <span class="small">(half of ${a}, double ${b})</span>`,`= <b>${a*b}</b>`,...(a/2%2===0&&a>4?[`<span class="small">You can go again: ${a/4} × ${b*4} = ${a*b}</span>`]:[])],
 draw(VW,{a,b}){const k=Math.min((VW-2)/(2*b),110/a),w=b*k,h=a*k/2,y2=h*2+62;
  let s=text(1,16,`${a} rows of ${b}`,{a:"start",w:600})+rect(1,26,w,h)+rect(1,26+h,w,h,"amber")+
   text(1,y2-8,`${a/2} rows of ${b*2}`,{a:"start",w:600})+rect(1,y2+2,w,h)+rect(1+w,y2+2,w,h,"amber");
  return{h:y2+h+6,s,say:`A rectangle of ${a} rows of ${b}, cut in half. The halves sit side by side as ${a/2} rows of ${b*2}. The area is the same.`};},
 why:"Cutting a rectangle and moving a piece never changes how much there is. You are looking for a cut that makes a ten.",
 more:"It is most useful when one number ends in 5, because doubling a 5 makes a ten.",
 turn:[["14 × 15","7 × 30 = 210"],["18 × 25","9 × 50 = 450"],["12 × 45","6 × 90 = 540"]]},

{id:"eleven",group:0,tab:"The 11 trick",title:"The 11 trick: add the neighbors",blurb:"52 × 11: put 5 + 2 in the middle",
 rule:"Pull the digits apart. Put their sum in the middle.",
 build:["Use discs to build 52 as 5 tens and 2 ones.","Build it again ten times bigger: 5 hundreds and 2 tens.","Push both together. The tens column holds the 2 and the 5."],
 boxes:[["number","n",10,999,1,52]],
 work({n}){const d=digits(n),L=[`${n} × 11`,`= ${n} × 10 + ${n}`,`= ${c(n*10)} + ${n}`,`= <b>${c(n*11)}</b>`];
  if(d.length===2){const m=d[0]+d[1];L.push(m<10?`<span class="small">The quick way: ${d[0]}, then ${d[0]} + ${d[1]} = ${m}, then ${d[1]}.</span>`:`<span class="small">The quick way: ${d[0]} + ${d[1]} = ${m}. That is too big for one place, so keep the ${m%10} and carry 1 to the ${d[0]}.</span>`);}
  else L.push(`<span class="small">The quick way: ${d[0]}, then ${d[0]} + ${d[1]}, then ${d[1]} + ${d[2]}, then ${d[2]}. Carry when a sum passes 9.</span>`);
  return L;},
 draw(VW,{n}){const d=digits(n),k=d.length+1,w=Math.min(74,(VW-74)/k-6),x=i=>72+i*(w+6);
  let s=text(0,36,"× 10",{a:"start",c:"muted"})+text(0,86,"× 1",{a:"start",c:"muted"})+text(0,150,"add",{a:"start",c:"muted"});
  [...d,0].forEach((v,i)=>{s+=tile(x(i),10,w,v,"teal");});
  d.forEach((v,i)=>{s+=tile(x(i+1),60,w,v,"amber");});
  s+=`<path d="M66 112H${x(k-1)+w}" stroke="var(--ink-3)" stroke-width="2"/>`;
  const sums=[...d,0].map((v,i)=>v+(i?d[i-1]:0));
  sums.forEach((v,i)=>{s+=tile(x(i),124,w,v,"peri");});
  const carry=sums.some(v=>v>9);
  if(carry)s+=text(0,188,"A column over 9 carries 1 left.",{a:"start",c:"rose-text"});
  return{h:carry?198:172,s,say:`${n} times 10 written above ${n}, lined up by place. The columns add to ${sums.join(", ")}`+(carry?`. After carrying, that is ${c(n*11)}.`:`, which reads ${c(n*11)}.`)};},
 why:"11 is 10 + 1. So 52 × 11 is 520 + 52. Line them up and the 5 and the 2 land in the same column. The “sum in the middle” is just that column.",
 more:"The 11 trick is loved all over the world, not only in Singapore. The Singapore part is asking why it works.",
 turn:[["36 × 11","396"],["45 × 11","495"],["78 × 11","7 + 8 = 15, so 858"]]},

/* ================= SURPRISING NUMBERS ================= */
{id:"fingers",group:1,tab:"Nines on hands",title:"Your hands know the nine times table",blurb:"Fold one finger, read the answer",
 rule:"Hold up ten fingers. For 4 × 9, fold down finger 4. Read the tens on the left and the ones on the right.",
 build:["Hold up both hands with the backs facing you.","Count from the left. Fold down the finger you land on.","Fingers before the fold are tens. Fingers after it are ones."],
 boxes:[["finger to fold","n",1,10,1,4]],
 work:({n})=>[`${n} × 9`,`= ${n-1} ten${n===2?"":"s"} and ${10-n} one${n===9?"":"s"}`,`= <b>${n*9}</b>`,`<span class="small">${n-1} + ${10-n} = 9, every time.</span>`],
 draw(VW,{n}){const gap=6,mid=VW<420?10:28,w=Math.min(44,(VW-mid-gap*8)/10),W=w*10+gap*8+mid,x0=(VW-W)/2,tall=[74,96,104,94,58,58,94,104,96,74];let s="";
  for(let i=0;i<10;i++){const x=x0+i*(w+gap)+(i>4?mid-gap:0),on=i+1!==n,h=on?tall[i]:20;
   s+=`<rect x="${x}" y="${116-h}" width="${w}" height="${h}" rx="${Math.min(w/2,h/2)}" fill="var(--${on?(i+1<n?"teal":"amber"):"rose"}-pale)" stroke="var(--${on?(i+1<n?"teal":"amber"):"rose"})" stroke-width="2"/>`+text(x+w/2,136,i+1,{s:14,c:on?"muted":"rose-text",w:on?400:700});}
  const L=`${n-1} ten${n===2?"":"s"}`,R=`${10-n} one${n===9?"":"s"}`;
  s+=text(x0,164,L,{a:"start",w:600,c:"teal-text"})+text(x0+W,164,R,{a:"end",w:600,c:"amber-dk"});
  return{h:174,s,say:`Ten fingers with finger ${n} folded. ${n-1} stand before it and ${10-n} after it, which reads ${n*9}.`};},
 why:"Each time you add 9, you add a ten and take away a one. So the tens go up by 1 and the ones go down by 1. That is the fold moving one finger along.",
 more:"The digits of any number in the nine times table add up to 9, or to a number that 9 goes into. Try 9 × 58 = 522: 5 + 2 + 2 = 9.",
 turn:[["Fold finger 7. What is 7 × 9?","6 tens and 3 ones: 63"],["Is 738 in the nine times table?","7 + 3 + 8 = 18, so yes"],["Is 415 in the nine times table?","4 + 1 + 5 = 10, so no"]]},

{id:"fives",group:1,tab:"Ends in 5",title:"Square a number that ends in 5",blurb:"35 × 35 in one breath",
 rule:"Take the tens digit. Multiply it by the next number up. Write 25 after it.",
 build:["Cut a square 35 by 35 from grid paper.","Cut a strip off the bottom, 5 wide and 30 long.","Turn it and stand it at the side. Only a 5 by 5 square is left over."],
 boxes:[["tens digit","t",1,12,1,3]],
 work:({t})=>{const n=10*t+5;return[`${n} × ${n}`,`${t} × ${t+1} = ${t*(t+1)} <span class="small">(${t}, and the next number up)</span>`,`Write 25 after it: <b>${c(n*n)}</b>`];},
 draw(VW,{t}){const n=10*t+5,side=VW<560,k=Math.min(150/n,(side?VW-4:(VW-60)/2)/(n+5)),T=10*t*k,F=5*k,gx=side?1:n*k+60,gy=side?n*k+66:26;
  let s=text(1,16,`${n} by ${n}`,{a:"start",w:600})+rect(1,26,T,T)+rect(1+T,26,F,T,"amber")+rect(1,26+T,T,F,"amber")+rect(1+T,26+T,F,F,"peri");
  s+=text(gx,gy-10,`${10*t} by ${10*(t+1)}, and 25`,{a:"start",w:600})+rect(gx,gy,T,T)+rect(gx+T,gy,F,T,"amber")+rect(gx+T+F,gy,F,T,"amber")+rect(gx,gy+T+8,F,F,"peri")+text(gx+F+8,gy+T+8+F/2+5,"5 × 5 = 25",{a:"start"});
  return{h:gy+T+8+Math.max(F,16)+8,s,say:`A square ${n} by ${n}. One strip moves to the other side, making a rectangle ${10*t} by ${10*(t+1)}, with a 5 by 5 square left over.`};},
 why:"Moving the strip turns the square into a rectangle that is 30 by 40, with 25 left over. 30 × 40 is 12 hundreds, which is why 3 × 4 = 12 goes in front of the 25.",
 more:"",
 turn:[["25 × 25","2 × 3 = 6, so 625"],["65 × 65","6 × 7 = 42, so 4,225"],["95 × 95","9 × 10 = 90, so 9,025"]]},

{id:"middle",group:1,tab:"Meet in the middle",title:"Two numbers around a middle",blurb:"19 × 21 is one less than 400",
 rule:"Find the number halfway between. Square it. Take away the square of the gap.",
 build:["Make a square of counters, 5 rows of 5.","Take off the top row. Lay it down the side.","It is one counter too long. You have 4 rows of 6, and 1 left over."],
 boxes:[["middle","m",10,40,1,20],["gap","d",1,9,1,1]],
 work:({m,d})=>[`${m-d} × ${m+d}`,`= ${m} × ${m} − ${d} × ${d}`,`= ${m*m} − ${d*d}`,`= <b>${m*m-d*d}</b>`],
 draw(VW,{m,d}){const side=VW<560,k=Math.min(150/m,(side?VW-4:(VW-60)/2)/(m+d)),M=m*k,D=d*k,gx=side?1:M+60,gy=side?M+66:26;
  let s=HATCH+text(1,16,`${m} by ${m}`,{a:"start",w:600})+rect(1,26,M-D,D,"amber")+gone(1+M-D,26,D,D)+rect(1,26+D,M,M-D);
  s+=text(gx,gy-10,`${m-d} by ${m+d}`,{a:"start",w:600})+rect(gx,gy,M,M-D)+rect(gx+M,gy,D,M-D,"amber")+text(gx,gy+M-D+22,`${d*d} left over`,{a:"start",c:"rose-text"});
  return{h:Math.max(gy+M-D+30,26+M+6),s,say:`A square ${m} by ${m}. Its top strip turns and joins the side, making ${m-d} by ${m+d}. A corner of ${d*d} is left over.`};},
 why:"Start with the square. Cut a strip off the top and stand it at the side. It fits, except for a small corner. That corner is the bit you take away.",
 more:"So 19 × 21, 18 × 22 and 17 × 23 are 1, 4 and 9 less than 400. The square numbers show up again.",
 turn:[["29 × 31","900 − 1 = 899"],["18 × 22","400 − 4 = 396"],["47 × 53","2,500 − 9 = 2,491"]]},

{id:"odd",group:1,tab:"Odd numbers",title:"Odd numbers build squares",blurb:"1 + 3 + 5 + 7 = 16",
 rule:"Add the odd numbers in order, starting from 1. You always get a square number.",
 build:["Put down 1 counter.","Wrap 3 more around it in an L shape. You have a 2 by 2 square.","Wrap 5 more, then 7. It is a square every time."],
 boxes:[["how many odd numbers","n",1,10,1,4]],
 work:({n})=>[Array.from({length:n},(_,i)=>2*i+1).join(" + "),`= ${n} × ${n}`,`= <b>${n*n}</b>`],
 draw(VW,{n}){const g=Math.min(30,(Math.min(VW,320)-4)/n),K=["teal","amber","peri"];let s="";
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.max(x,y);s+=`<circle cx="${2+g*(x+.5)}" cy="${2+g*(y+.5)}" r="${g*.4}" fill="var(--${K[r%3]}-pale)" stroke="var(--${K[r%3]})" stroke-width="2"/>`;}
  return{h:g*n+6,s,say:`A ${n} by ${n} square of counters, built from L shapes of ${Array.from({length:n},(_,i)=>2*i+1).join(", ")}.`};},
 why:"Each new L goes along two sides of the square and around one corner. The next side is one longer, so each L needs 2 more counters than the last. That gives 1, 3, 5, 7 and so on.",
 more:"The ancient Greeks laid out pebbles in this pattern more than 2,000 years ago.",
 turn:[["1 + 3 + 5 + 7 + 9","5 odd numbers: 25"],["The first 10 odd numbers added up","10 × 10 = 100"],["How many odd numbers make 144?","12, because 12 × 12 = 144"]]},

{id:"sum",group:1,tab:"1 to 100",title:"Add 1 to 100 in ten seconds",blurb:"The answer is 5,050",
 rule:"Multiply the last number by the next number up. Then halve it.",
 build:["Build a staircase from cubes: 1, 2, 3, 4, 5.","Build a second one the same.","Turn it over and fit them together. They make a rectangle, 5 by 6."],
 boxes:[["add from 1 to","n",2,100,1,100]],
 work:({n})=>[n>4?`1 + 2 + 3 + … + ${n}`:Array.from({length:n},(_,i)=>i+1).join(" + "),`= ${n} × ${n+1} ÷ 2`,`= ${c(n*(n+1))} ÷ 2`,`= <b>${c(n*(n+1)/2)}</b>`],
 draw(VW,{n}){const k=Math.min(200/(n+1),(VW-90)/n),W=n*k,H=(n+1)*k,X=54,Y=26;
  const up=[`${X},${Y+H}`],dn=[`${X},${Y}`];
  for(let i=1;i<=n;i++){up.push(`${X+(i-1)*k},${Y+H-i*k}`,`${X+i*k},${Y+H-i*k}`);dn.push(`${X+(i-1)*k},${Y+H-i*k}`,`${X+i*k},${Y+H-i*k}`);}
  up.push(`${X+W},${Y+H}`);dn.push(`${X+W},${Y}`);
  const poly=(p,q)=>`<polygon points="${p.join(" ")}" fill="var(--${q}-pale)" stroke="var(--${q})" stroke-width="${k<4?1:1.5}"/>`;
  return{h:Y+H+8,s:poly(up,"teal")+poly(dn,"amber")+text(X+W/2,16,n,{w:600})+text(X-8,Y+H/2+5,n+1,{a:"end",w:600}),say:`Two matching staircases, each going from 1 to ${n}, fitted together into a rectangle ${n} by ${n+1}.`};},
 why:"One staircase holds the sum you want. Two of them fit together into a rectangle, and a rectangle is just one multiplication. Half of it is one staircase.",
 more:"A famous story says Carl Friedrich Gauss did this as a schoolboy, when his teacher hoped the sum would keep the class busy. Nobody is sure it happened quite that way.",
 turn:[["1 to 10","10 × 11 ÷ 2 = 55"],["1 to 20","20 × 21 ÷ 2 = 210"],["1 to 50","50 × 51 ÷ 2 = 1,275"]]},

{id:"wheel",group:1,tab:"142857",title:"142857, the number that goes in circles",blurb:"Multiply it and the digits just turn",
 rule:"Multiply 142857 by 2, 3, 4, 5 or 6. You get the same digits in the same order, starting in a new place.",
 build:["Write 1, 4, 2, 8, 5, 7 on six cards. Set them in a circle.","Work out 142857 × 3 on paper.","Find where your answer starts on the circle, then read round."],
 boxes:[["times","k",1,7,1,3]],
 work:({k})=>[`142857 × ${k}`,`= <b>${142857*k}</b>`,k===7?`<span class="small">At 7 the wheel stops, and you get all nines.</span>`:`<span class="small">Start at ${digits(142857*k)[0]} and read around the circle.</span>`],
 draw(VW,{k}){const D=[1,4,2,8,5,7],R=78,cx=VW/2,cy=112,st=k===7?-1:D.indexOf(digits(142857*k)[0]);let s=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--line)" stroke-width="2"/>`;
  D.forEach((d,i)=>{const a=Math.PI*(i/3-.5),x=cx+R*Math.cos(a),y=cy+R*Math.sin(a),on=i===st||st<0;
   s+=`<circle cx="${x}" cy="${y}" r="24" fill="var(--${on?"amber":"teal"}-pale)" stroke="var(--${on?"amber-dk":"teal"})" stroke-width="${on?4:2}"/>`+text(x,y+8,st<0?9:d,{s:22,w:600});});
  s+=text(cx,cy-4,st<0?"all nines":"start at",{c:"muted"})+(st<0?"":text(cx,cy+22,D[st],{s:22,w:600}));
  return{h:226,s,say:st<0?"The wheel has stopped: all six digits are nines.":`The digits 1, 4, 2, 8, 5, 7 in a circle. ${142857*k} starts at the ${D[st]} and reads round.`};},
 why:"Divide 1 by 7 and you get 0.142857142857…, repeating for ever. Long division by 7 leaves the remainders 1, 3, 2, 6, 4, 5 in turn, then starts again. 3 ÷ 7 joins the same loop at a different place, so its digits are the same loop too.",
 more:"142 + 857 = 999, and 14 + 28 + 57 = 99.",
 turn:[["Without multiplying: 142857 × 2 starts with 2. What is it?","285714"],["142857 × 5 starts with 7. What is it?","714285"],["142857 × 7","999999"]]},

{id:"magic",group:1,tab:"Always 1089",title:"The answer is always 1089",blurb:"A mind-reading trick with three digits",
 rule:"Pick three digits. Reverse them and subtract. Reverse that and add. It is always 1089.",
 build:["Write 1089 on a slip of paper. Fold it and give it to a friend.","Ask them to pick a three-digit number. Its first and last digits must be different.","Read out the steps. Then let them open the paper."],
 boxes:[["three-digit number","n",100,999,1,732]],
 check:({n})=>Math.floor(n/100)===n%10?"The first and last digits need to be different. The picture has not changed yet.":"",
 work:({n})=>{const r=flip(n),hi=Math.max(n,r),lo=Math.min(n,r),d=hi-lo,p=x=>String(x).padStart(3,"0");return[`${p(hi)} − ${p(lo)} = ${p(d)}`+(d<100?` <span class="small">(keep the 0 in front)</span>`:""),`${p(d)} + ${p(flip(d))} = <b>${d+flip(d)}</b>`];},
 draw(VW,{n}){const r=flip(n),hi=Math.max(n,r),lo=Math.min(n,r),d=hi-lo,f=flip(d),w=Math.min(46,(VW-98)/3-6),x0=Math.max(96,VW/2-90),row=(v,y,k,l)=>text(0,y+26,l,{a:"start",c:"muted"})+String(v).padStart(3,"0").split("").map((q,i)=>tile(x0+i*(w+6),y,w,q,k)).join("");
  return{h:206,s:row(hi,4,"teal","bigger")+row(lo,50,"teal","subtract")+row(d,110,"amber","leaves")+row(f,156,"amber","reverse, add")+`<path d="M${x0-6} 100H${x0+3*w+18}" stroke="var(--ink-3)" stroke-width="2"/>`,say:`${hi} minus ${lo} leaves ${String(d).padStart(3,"0")}. Reversed, that is ${String(f).padStart(3,"0")}. Together they make 1089.`};},
 why:"After the first step the middle digit is always 9, and the outside digits always add up to 9. So when you flip and add, you get 9 hundreds, two groups of 9 tens, and 9 ones: 900 + 180 + 9 = 1089.",
 more:"1089 is 33 × 33. And 1089 × 9 is 9801, which is 1089 backwards.",
 turn:[["Start with 581","581 − 185 = 396, and 396 + 693 = 1089"],["Start with 201","201 − 102 = 099, and 099 + 990 = 1089"],["Why must the first and last digits differ?","If they match, reversing and subtracting leaves 0"]]},

{id:"ones",group:1,tab:"All ones",title:"All ones make a mountain",blurb:"1111 × 1111 = 1234321",
 rule:"Multiply a row of ones by itself. The digits climb up, then come back down.",
 build:["Write 1111 on graph paper, one digit in each square.","Write it again below, moved one square left. Do this 4 times.","Count the ones in each column: 1, 2, 3, 4, 3, 2, 1."],
 boxes:[["how many ones","k",2,9,1,4]],
 work:({k})=>{const n="1".repeat(k);return[`${n} × ${n}`,`= <b>${(BigInt(n)*BigInt(n)).toString()}</b>`];},
 draw(VW,{k}){const N=2*k-1,g=Math.min(34,(VW-4)/N),fs=clamp(g*.62,13,19),x0=(VW-g*N)/2,rh=24;let s="";
  for(let r=0;r<k;r++)for(let i=0;i<k;i++)s+=text(x0+g*(k-1-r+i+.5),18+r*rh,1,{s:fs,c:["teal-text","amber-dk","peri-text"][r%3]});
  const y=18+k*rh;s+=`<path d="M${x0} ${y-14}H${x0+g*N}" stroke="var(--ink-3)" stroke-width="2"/>`;
  for(let i=0;i<N;i++)s+=text(x0+g*(i+.5),y+8,Math.min(i+1,N-i),{s:fs+2,w:700});
  return{h:y+18,s,say:`${k} rows of ${k} ones, each row moved one place left. The columns add to ${Array.from({length:N},(_,i)=>Math.min(i+1,N-i)).join(", ")}.`};},
 why:"It is the 11 trick again, with more rows. Each row is the same ones, moved one place. The middle column has the most rows over it, so it is the tallest.",
 more:"It works up to nine ones. With ten, the middle column makes 10, so it has to carry and the pattern breaks.",
 turn:[["11 × 11","121"],["111 × 111","12321"],["11111 × 11111","123454321"]]}
];

const GROUPS=["Fast, using tens","Surprising numbers"];
const nav=document.getElementById("daynav"),content=document.getElementById("content"),prev=document.getElementById("prev"),next=document.getElementById("next");
const calm=()=>!!window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const PAGES=[{id:"start",tab:"Start here"},...TRICKS];

let last=-1;
PAGES.forEach((p,i)=>{
  if(i&&p.group!==last){last=p.group;if(p.group){const t=document.createElement("span");t.className="turn";nav.appendChild(t);}const g=document.createElement("span");g.className="group";g.textContent=GROUPS[p.group];nav.appendChild(g);}
  const b=document.createElement("button");b.type="button";b.textContent=p.tab;b.dataset.id=p.id;
  b.addEventListener("click",()=>go(i));nav.appendChild(b);
});

function startPage(){
  const list=g=>`<ul class="pick ${g?"b":""}">${TRICKS.filter(t=>t.group===g).map(t=>`<li><a href="#${t.id}"><b>${t.tab}</b><span>${t.blurb}</span></a></li>`).join("")}</ul>`;
  return `<div class="hd"><p class="eyebrow">Start here</p><h2 tabindex="-1">Fast, because it makes sense</h2>
    <div class="obj"><p>In Singapore math, speed comes last. Students build a problem, draw it, and only then write it. Once you can see why a shortcut works, you can use it fast and trust the answer.</p></div></div>
  <div class="block"><h3>The big idea: make tens</h3>
    <p>Tens are the easiest numbers to multiply. So look for a ten hiding in the problem. Split a number to find one, or go to the nearest one and fix it after.</p>
    <p class="know">Splitting a number into parts is called making a <b>number bond</b>. 23 splits into 20 and 3.</p></div>
  <div class="block c"><h3>${GROUPS[0]}</h3>${list(0)}</div>
  <div class="block a"><h3>${GROUPS[1]}</h3>${list(1)}</div>`;
}

function trickPage(t){
  const box=([label,id,min,max,step,val])=>`<span class="pair"><label for="nt-${id}">${label}</label><input id="nt-${id}" data-k="${id}" type="number" min="${min}" max="${max}" step="${step}" value="${val}" aria-describedby="nt-msg" style="width:92px"></span>`;
  const pick=t.choice?`<span class="pair"><label for="nt-${t.choice[1]}">${t.choice[0]}</label><select id="nt-${t.choice[1]}" data-k="${t.choice[1]}">${t.choice[2].map(([v,l])=>`<option value="${v}">${l}</option>`).join("")}</select></span>`:"";
  return `<div class="hd"><p class="eyebrow">${GROUPS[t.group]}</p><h2 tabindex="-1">${t.title}</h2><div class="obj"><p>${t.rule}</p></div></div>
  <div class="block c"><h3>Build it</h3><p class="sense">touch · with your hands first</p><ol class="probs">${t.build.map(x=>`<li>${x}</li>`).join("")}</ol></div>
  <div class="block p"><h3>Draw it, write it</h3><p class="sense">sight · change the numbers and watch</p>
    <div class="ctl">${t.boxes.map(box).join("")}${pick}<button type="button" class="btn" id="nt-new">Try another</button></div>
    <p class="numcheck" id="nt-msg" role="status"></p>
    <div class="pic"><svg role="img"></svg></div>
    <ul class="work" aria-live="polite"></ul></div>
  <div class="block a"><h3>Why it works</h3><p class="sense">say your own reason first</p>
    <details><summary>Show the reason</summary><p>${t.why}</p>${t.more?`<p class="know">${t.more}</p>`:""}</details></div>
  <div class="block w"><h3>Your turn</h3><p class="sense">in your head, then check</p>
    <ol class="probs">${t.turn.map(([q])=>`<li>${q}</li>`).join("")}</ol>
    <details><summary>Show the answers</summary><ol class="probs" style="margin-top:14px">${t.turn.map(([,a])=>`<li>${a}</li>`).join("")}</ol></details></div>`;
}

/* A number that does not fit is explained, never swapped for another one */
function problem(t,typing){
  for(const [label,id,min,max,step] of t.boxes){
    const i=document.getElementById("nt-"+id),raw=i.value.trim(),n=Number(raw);
    if(raw===""&&typing===i)return{i,m:""};
    if(raw===""||!Number.isInteger(n)||n<min||n>max||(n-min)%step)return{i,m:`Check “${label}”: it needs ${step===2?"an even":"a whole"} number from ${min} to ${max}. The picture has not changed yet.`};
  }
  const m=t.check?t.check(read()):"";
  return m?{i:document.getElementById("nt-"+t.boxes[0][1]),m}:null;
}
const read=()=>{const v={};content.querySelectorAll("[data-k]").forEach(e=>{v[e.dataset.k]=+e.value;});return v;};

let good=null,shown=null;
function paint(){
  if(!shown||!good)return;
  const svg=content.querySelector(".pic svg");if(!svg)return;
  const VW=room(svg.parentElement),d=shown.draw(VW,good);
  svg.setAttribute("viewBox",`0 0 ${VW} ${Math.ceil(d.h)}`);svg.innerHTML=d.s;svg.setAttribute("aria-label",d.say);
}
function update(typing){
  const p=problem(shown,typing),msg=document.getElementById("nt-msg"),m=p?p.m:"";
  if(msg.textContent!==m)msg.textContent=m;
  content.querySelectorAll("input[data-k]").forEach(i=>{if(p&&p.m&&p.i===i)i.setAttribute("aria-invalid","true");else i.removeAttribute("aria-invalid");});
  if(p)return;
  good=read();content.querySelector(".work").innerHTML=shown.work(good).map(l=>`<li>${l}</li>`).join("");paint();
}
function another(){
  const pickOne=([,id,min,max,step])=>{document.getElementById("nt-"+id).value=min+step*Math.floor(Math.random()*((max-min)/step+1));};
  const before=JSON.stringify(good);let n=0;
  do{shown.boxes.forEach(pickOne);n++;}while(n<50&&(problem(shown)||JSON.stringify(read())===before));
  update();
}

let cur=-1;
function show(i,moved){
  cur=i;const t=PAGES[i];good=null;shown=i?t:null;
  content.innerHTML=i?trickPage(t):startPage();
  document.title=(i?t.title+" | ":"")+"Number Tricks, and Why They Work | Grade 6 CPA";
  nav.querySelectorAll("button").forEach((b,j)=>{b.setAttribute("aria-current",j===i?"true":"false");
    if(j===i&&nav.scrollTo)nav.scrollTo({left:b.offsetLeft-nav.offsetLeft-(nav.clientWidth-b.offsetWidth)/2,behavior:calm()?"auto":"smooth"});});
  prev.disabled=i===0;next.disabled=i===PAGES.length-1;
  if(i){
    content.querySelectorAll("[data-k]").forEach(e=>{e.addEventListener("input",()=>update(e));e.addEventListener("change",()=>update());});
    document.getElementById("nt-new").addEventListener("click",another);
    update();
  }
  /* a new trick starts at its heading, for eyes and for screen readers */
  if(moved){const h=content.querySelector("h2");h.focus({preventScroll:true});content.scrollIntoView({behavior:calm()?"auto":"smooth",block:"start"});}
}
const at=()=>{const i=PAGES.findIndex(p=>"#"+p.id===location.hash);return i;};
function go(i){location.hash=PAGES[i].id;}
document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();const h=content.querySelector("h2");h.focus({preventScroll:true});h.scrollIntoView({block:"start"});});
prev.addEventListener("click",()=>{if(cur>0)go(cur-1);});
next.addEventListener("click",()=>{if(cur<PAGES.length-1)go(cur+1);});
window.addEventListener("hashchange",()=>{const i=at();if(i>-1&&i!==cur)show(i,true);});
let was=0;
if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>{const w=room(content);if(Math.abs(w-was)>3){was=w;paint();}}).observe(content);
window.NumberTricks={TRICKS,PAGES};
show(Math.max(0,at()),false);
})();
