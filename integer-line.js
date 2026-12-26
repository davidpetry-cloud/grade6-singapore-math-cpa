/* integerLine — Unit 10 (Integers & the Coordinate Plane), Days 1 to 6.
   One number line that runs both ways from zero, in five modes that follow
   the lessons: what a number means in a context, changes walked head to tail,
   ordering, distance from zero, and a tolerance band. A lesson picks its mode
   with "integerLine:moves" in UNIT.tools. Declare before curriculum-core.js. */
window.__EXTRA_TOOLS__=Object.assign(window.__EXTRA_TOOLS__||{},(function(){
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const T="var(--d-teal)", TD="var(--d-teal-text)", AD="var(--d-amber-text)", PD="var(--d-peri-text)", INK="var(--d-ink)", MUT="var(--d-muted)", EDGE="var(--d-amber-line)";
/* Drawn at the width the screen really gives (one unit = one pixel), so text
   stays 13px on a phone. Same helpers as curriculum-core.js. */
const room=(svg,max=700)=>Math.max(200,Math.min(max,Math.round(svg.getBoundingClientRect().width)||max));
const wide=(t,fs=13)=>String(t).length*fs*.6;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fold=(t,w,fs=13)=>{const o=[""];String(t).split(" ").forEach(x=>{const l=o[o.length-1];if(l&&wide(l+" "+x,fs)>w)o.push(x);else o[o.length-1]=l?l+" "+x:x;});return o;};
const para=(x,y,rows,fill,anchor="middle",fs=13)=>rows.map((r,i)=>`<text x="${x}" y="${y+i*(fs+5)}" font-family="Lexend" font-size="${fs}" fill="${fill}" text-anchor="${anchor}">${r}</text>`).join("");
const HALO='stroke="var(--d-ground)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"';
const halo=t=>t.replace(/<text/g,`<text ${HALO}`);
const fix=v=>+v.toFixed(6);
/* a true minus sign, the one the lessons print */
const n=v=>(v<0?"−":"")+Math.abs(fix(v)).toLocaleString("en-US",{maximumFractionDigits:6});
const signed=v=>(v<0?"−":"+")+n(Math.abs(v));

const CONTEXTS={
  plain:{name:"just a number",zero:"zero",say:(a,neg)=>`${n(a)} ${neg?"less":"more"} than zero`},
  temp:{name:"temperature",zero:"0°C, freezing",say:(a,neg)=>`${n(a)} degree${a===1?"":"s"} ${neg?"below":"above"} freezing`},
  sea:{name:"height and depth",zero:"sea level",say:(a,neg)=>`${n(a)} m ${neg?"below":"above"} sea level`},
  money:{name:"money",zero:"nothing owed, nothing saved",say:(a,neg)=>neg?`$${n(a)} owed`:`$${n(a)} saved`}
};

/* Ends, labelled steps and small steps for a line holding these values.
   Even spacing is the point, so every step is the same size. */
function axis(vals,len,label){
  const lo0=Math.min(...vals), hi0=Math.max(...vals)>lo0?Math.max(...vals):lo0+1;
  let st=1,a=lo0,b=hi0;
  const tries=[];for(let e=-3;e<=5;e++)[1,2,5].forEach(m=>tries.push(fix(m*Math.pow(10,e))));
  const whole=vals.every(v=>Number.isInteger(v));
  for(const t of tries){
    if(whole&&t<1)continue;
    st=t;a=fix(Math.floor(fix(lo0/t))*t);b=fix(Math.ceil(fix(hi0/t))*t);
    if((b-a)/t<=60&&len/((b-a)/t)>=label(a,b))break;
  }
  const small=[whole?1:0,st/10,st/5,st/2].filter(s=>s>0&&s<st&&(!whole||Number.isInteger(s))&&len*s/(b-a)>=7)[0]||st;
  const list=s=>{const o=[];for(let i=0;i<=Math.round((b-a)/s);i++)o.push(fix(a+i*s));return o;};
  return {a,b,big:list(st),small:small<st?list(small):[]};
}

function integerLine(host,start){
  const box=el("div","tool");
  box.innerHTML=`<h3>Number line, both sides of zero<span class="mins">tool</span></h3>
    <p class="sense">sight · position and direction</p>
    <p class="how">Walk it on the floor first, then type the same numbers here. Left of zero, or below it, is negative.</p>
    <div class="ctl">
      <label for="ilm">show</label>
      <select id="ilm">
        <option value="point">what a number means</option>
        <option value="moves">changes, one after another</option>
        <option value="order">numbers in order</option>
        <option value="abs">distance from zero</option>
        <option value="tol">inside a tolerance</option>
      </select>
    </div>
    <div class="ctl" data-for="point">
      <label for="ilc">about</label>
      <select id="ilc">${Object.keys(CONTEXTS).map(k=>`<option value="${k}">${CONTEXTS[k].name}</option>`).join("")}</select>
      <label for="iln">number</label><input id="iln" type="number" min="-2000" max="2000" step="1" value="-5" style="width:100px">
    </div>
    <div class="ctl" data-for="moves">
      <label for="ils">start</label><input id="ils" type="number" min="-999" max="999" step="1" value="-20" style="width:88px">
      <label for="il1">first change</label><input id="il1" type="number" min="-999" max="999" step="1" value="8" style="width:88px">
      <label for="il2">second change</label><input id="il2" type="number" min="-999" max="999" step="1" value="-15" style="width:88px">
    </div>
    <div class="ctl" data-for="order">
      <label for="ill">numbers</label><input id="ill" type="text" value="3, −7, 0, −2, 5, −10" autocomplete="off" aria-describedby="ilerr" style="flex:1 1 220px;max-width:360px">
    </div>
    <p class="numcheck" id="ilerr" role="status"></p>
    <div class="ctl" data-for="abs">
      <label for="ila">first number</label><input id="ila" type="number" min="-2000" max="2000" step="1" value="-5" style="width:100px">
      <label for="ilb">second number</label><input id="ilb" type="number" min="-2000" max="2000" step="1" value="5" style="width:100px">
    </div>
    <div class="ctl" data-for="tol">
      <label for="ilt">target</label><input id="ilt" type="number" min="0" max="9999" step="0.001" value="500" style="width:100px">
      <label for="ile">tolerance</label><input id="ile" type="number" min="0" max="999" step="0.001" value="5" style="width:100px">
      <label for="ilx">actual</label><input id="ilx" type="number" min="0" max="9999" step="0.001" value="496" style="width:100px">
    </div>
    <div class="stage-area"><svg role="img" style="width:100%;height:auto;display:block"></svg></div>
    <div class="out" id="ilout" aria-live="polite"></div>
    <p class="note" id="ilnote"></p>`;
  host.appendChild(box);
  const $=s=>box.querySelector(s), svg=$("svg"), out=$("#ilout"), $m=$("#ilm");
  if(start&&[...$m.options].some(o=>o.value===start))$m.value=start;
  const v=id=>+$(id).value, mute=t=>`<span style="color:${MUT}">${t}</span>`;
  let VW=700;
  const show=(h,body,label)=>{svg.setAttribute("viewBox",`0 0 ${VW} ${h}`);svg.innerHTML=body;svg.setAttribute("aria-label",label);};

  /* a level line, with a way to turn a value into a place along it */
  function level(vals,y){
    const lab=(a,b)=>Math.max(wide(n(a)),wide(n(b)),wide(n((a+b)/2)))+10;
    const pad=Math.max(...vals.map(x=>wide(n(x))))/2+14;
    const ax=axis(vals,VW-2*pad,lab), X=x=>pad+(x-ax.a)/(ax.b-ax.a)*(VW-2*pad);
    let s=`<line x1="6" y1="${y}" x2="${VW-6}" y2="${y}" stroke="${INK}" stroke-width="2"/>
      <path d="M12 ${y-5} L5 ${y} L12 ${y+5} M${VW-12} ${y-5} L${VW-5} ${y} L${VW-12} ${y+5}" fill="none" stroke="${INK}" stroke-width="2"/>`;
    ax.small.forEach(t=>{s+=`<line x1="${X(t)}" y1="${y-4}" x2="${X(t)}" y2="${y+4}" stroke="${MUT}" stroke-width="1"/>`;});
    ax.big.forEach(t=>{const z=t===0;s+=`<line x1="${X(t)}" y1="${y-(z?12:7)}" x2="${X(t)}" y2="${y+(z?12:7)}" stroke="${INK}" stroke-width="${z?3:2}"/>`+para(X(t),y+27,[n(t)],z?INK:MUT);});
    return {X,svg:s};
  }
  const spot=(x,y,c=T)=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="var(--d-card)" stroke-width="2"/>`;
  const at=(x,y,t,c,fs=13)=>halo(para(clamp(x,wide(t,fs)/2+2,VW-wide(t,fs)/2-2),y,[t],c,"middle",fs));
  /* a bracket with its name above it */
  const span=(x1,x2,y,t,c)=>`<path d="M${x1} ${y+8} L${x1} ${y} L${x2} ${y} L${x2} ${y+8}" fill="none" stroke="${c}" stroke-width="2"/>`+at((x1+x2)/2,y-7,t,c,14);

  function drawPoint(){
    const k=CONTEXTS[$("#ilc").value], x=v("#iln"), a=Math.abs(x), H=300, top=22, bot=H-22;
    const ax=axis(a?[-a,a]:[-10,10],bot-top,()=>24), Y=t=>bot-(t-ax.a)/(ax.b-ax.a)*(bot-top);
    const lx=Math.max(...ax.big.map(t=>wide(n(t))))+22, tx=lx+22, w=VW-tx-4;
    let s=`<line x1="${lx}" y1="6" x2="${lx}" y2="${H-6}" stroke="${INK}" stroke-width="2"/>
      <path d="M${lx-5} 12 L${lx} 5 L${lx+5} 12 M${lx-5} ${H-12} L${lx} ${H-5} L${lx+5} ${H-12}" fill="none" stroke="${INK}" stroke-width="2"/>
      <line x1="${lx}" y1="${Y(0)}" x2="${VW-4}" y2="${Y(0)}" stroke="${EDGE}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    ax.small.forEach(t=>{s+=`<line x1="${lx-4}" y1="${Y(t)}" x2="${lx+4}" y2="${Y(t)}" stroke="${MUT}" stroke-width="1"/>`;});
    ax.big.forEach(t=>{s+=`<line x1="${lx-7}" y1="${Y(t)}" x2="${lx+7}" y2="${Y(t)}" stroke="${INK}" stroke-width="2"/>`+para(lx-13,Y(t)+5,[n(t)],t===0?INK:MUT,"end");});
    const zero=fold(k.zero,w);s+=halo(para(tx,Y(0)-8-(zero.length-1)*18,zero,AD,"start"));
    const label=(val,t,c)=>{const r=fold(t,w,14);return halo(para(tx,clamp(Y(val)+5-(r.length-1)*9,16,H-6-(r.length-1)*19),r,c,"start",14));};
    if(x){
      s+=`<circle cx="${lx}" cy="${Y(-x)}" r="7" fill="var(--d-ground)" stroke="${PD}" stroke-width="2.5"/>`+label(-x,`${n(-x)} is the opposite`,PD);
      s+=label(x,`${n(x)}: ${k.say(a,x<0)}`,TD);
    }
    s+=spot(lx,Y(x));
    show(H,s,`An upright number line with zero marked as ${k.zero}. `+(x?`${n(x)} is marked ${x<0?"below":"above"} zero, and its opposite, ${n(-x)}, is the same distance ${x<0?"above":"below"}.`:"The point sits on zero itself."));
    out.innerHTML=x?`${n(x)} means <b>${k.say(a,x<0)}</b>.<br>The opposite of ${n(x)} is <b>${n(-x)}</b>. Both are ${n(a)} from zero, in opposite directions.<br>${mute(`Zero here means: ${k.zero}.`)}`
      :`0 means <b>${k.zero}</b>.<br>${mute("Zero is its own opposite.")}`;
    $("#ilnote").textContent="Change what the number is about and keep the number the same. The place on the line does not move, but what zero stands for does.";
  }

  function drawMoves(){
    const s0=v("#ils"), m=[v("#il1"),v("#il2")], p1=s0+m[0], p2=p1+m[1], Y=130;
    const L=level([0,s0,p1,p2],Y), X=L.X;
    let s=L.svg;
    [[s0,p1,m[0],92,TD],[p1,p2,m[1],44,PD]].forEach(([a,b,d,y,c])=>{
      const xa=X(a),xb=X(b),dir=d<0?-1:1,h=Math.min(9,Math.abs(xb-xa));
      s+=`<line x1="${xa}" y1="${y}" x2="${xa}" y2="${Y}" stroke="${c}" stroke-width="1" stroke-dasharray="3 4"/><line x1="${xb}" y1="${y}" x2="${xb}" y2="${Y}" stroke="${c}" stroke-width="1" stroke-dasharray="3 4"/>`;
      if(d)s+=`<line x1="${xa}" y1="${y}" x2="${xb-dir*h/2}" y2="${y}" stroke="${c}" stroke-width="3"/><polygon points="${xb},${y} ${xb-dir*h},${y-6} ${xb-dir*h},${y+6}" fill="${c}"/>`;
      s+=at((xa+xb)/2,y-10,d?signed(d):"no change",c,15);
    });
    s+=spot(X(s0),Y,EDGE)+spot(X(p2),Y)+at(X(s0),Y+50,`start ${n(s0)}`,AD,14)+at(X(p2),Y+70,`end ${n(p2)}`,TD,14);
    const way=d=>d>0?`${signed(d)} goes right`:d<0?`${signed(d)} goes left`:"0 stays put";
    show(Y+80,s,`A number line. Start at ${n(s0)}, change by ${signed(m[0])} to reach ${n(p1)}, then change by ${signed(m[1])} to finish at ${n(p2)}.`);
    out.innerHTML=`${n(s0)} ${m[0]<0?"−":"+"} ${n(Math.abs(m[0]))} ${m[1]<0?"−":"+"} ${n(Math.abs(m[1]))} = <b>${n(p2)}</b><br>${way(m[0])}, to ${n(p1)}. Then ${way(m[1])}, to ${n(p2)}.<br>${mute(p2===s0?"It finished where it started.":`${n(p2)} is ${p2<s0?"less":"greater"} than ${n(s0)}, because it is further ${p2<s0?"left":"right"}.`)}`;
    $("#ilnote").textContent="Each arrow starts where the last one stopped. A rise, a deposit or a warm-up is a positive change. A drop, a payment or a cool-down is a negative one.";
  }

  /* the list box takes either kind of minus sign, and says what it can't use */
  function readList(){
    const parts=$("#ill").value.replace(/[−–—]/g,"-").split(/[\s,;]+/).filter(Boolean);
    if(parts.length<2)return{why:"Type at least two whole numbers, with a comma between them."};
    const odd=parts.find(p=>!/^[-+]?\d+$/.test(p));
    if(odd)return{why:`“${odd.replace(/[<&>]/g,"").replace(/-/g,"−")}” is not a whole number. Try a list like 3, −7, 0.`};
    if(parts.length>10)return{why:`That is ${parts.length} numbers. The line has room for 10.`};
    const nums=parts.map(Number).map(x=>x||0);
    if(nums.some(x=>Math.abs(x)>2000))return{why:"Each number needs to be from −2,000 to 2,000."};
    return{nums};
  }
  let lastList=[3,-7,0,-2,5,-10];
  function drawOrder(typing){
    const r=readList(), quiet=typing&&/(^|[\s,;])[-−–—+]?$/.test($("#ill").value);
    const why=r.nums||quiet?"":`${r.why} The picture has not changed yet.`;
    if($("#ilerr").textContent!==why)$("#ilerr").textContent=why;
    if(why)$("#ill").setAttribute("aria-invalid","true");else $("#ill").removeAttribute("aria-invalid");
    if(r.nums)lastList=r.nums;
    const d=[...lastList].sort((a,b)=>a-b), least=d[0], most=d[d.length-1], one=[...new Set(d)];
    /* names that would touch go up a row, with a line down to their dot */
    const probe=level([0,...d],0), rows=[];
    const put=one.map(x=>{const t=n(x),w=wide(t,15)+8,c=clamp(probe.X(x),w/2,VW-w/2);let k=0;while(rows[k]!==undefined&&rows[k]>c-w/2)k++;rows[k]=c+w/2;return{x,t,k,c};});
    const Y=30+rows.length*22, L=level([0,...d],Y);
    let s="";
    put.forEach(p=>{s+=`<line x1="${L.X(p.x)}" y1="${Y-18-p.k*22}" x2="${L.X(p.x)}" y2="${Y}" stroke="${TD}" stroke-width="1"/>`;});
    s+=L.svg;
    put.forEach(p=>{s+=spot(L.X(p.x),Y)+halo(para(p.c,Y-16-p.k*22,[p.t],TD,"middle",15));});
    if(most>least)s+=span(L.X(least),L.X(most),Y+62,`gap of ${n(most-least)}`,AD);
    show(Y+(most>least?78:40),s,`A number line with ${one.map(n).join(", ")} marked, from least on the left to greatest on the right.`);
    const chain=d.map((x,i)=>i?`${x===d[i-1]?"=":"&lt;"} ${n(x)}`:n(x)).join(" ");
    out.innerHTML=`Least to greatest: <b>${chain}</b><br>Greatest to least: ${[...d].reverse().map(n).join(", ")}<br>`+
      (most===least?mute("Every number sits on the same place."):`From ${n(least)} to ${n(most)} is a gap of <b>${n(most-least)}</b>${least<0&&most>0?`: ${n(-least)} to reach zero, then ${n(most)} more`:""}.<br>${mute("Further right is always greater.")}`);
    $("#ilnote").textContent="Guess the order before you type the list. Then check: is the number with the biggest digits always the greatest?";
  }

  function drawAbs(){
    const a=v("#ila"), b=v("#ilb"), Y=116, L=level([0,a,b],Y), X=L.X;
    const aa=Math.abs(a), bb=Math.abs(b), name=x=>`|${n(x)}| = ${n(Math.abs(x))}`;
    const s=(a?span(X(0),X(a),76,name(a),TD):at(X(0),69,name(a),TD,14))+(b?span(X(0),X(b),30,name(b),PD):at(X(0),23,name(b),PD,14))+
      L.svg+spot(X(a),Y,TD)+spot(X(b),Y,PD);
    show(Y+38,s,`A number line. ${n(a)} is ${n(aa)} from zero and ${n(b)} is ${n(bb)} from zero.`);
    const far=aa>bb?a:b, near=aa>bb?b:a;
    out.innerHTML=`<b>${name(a)}</b> &nbsp;·&nbsp; <b>${name(b)}</b><br>`+(aa===bb
      ?(a===b?"It is the same number twice.":`${n(a)} and ${n(b)} are the same distance from zero, in opposite directions.`)
      :`${n(far)} is further from zero, so it has the greater absolute value.${far<near?`<br>${mute(`As numbers, ${n(far)} is less than ${n(near)}. As a debt or a depth, ${n(Math.abs(far))} is the bigger amount.`)}`:""}`);
    $("#ilnote").textContent="The bars ask one question: how far from zero? They never ask which way.";
  }

  function drawTol(){
    const t=v("#ilt"), e=v("#ile"), x=v("#ilx"), dev=fix(Math.abs(x-t)), ok=dev<=e, Y=128;
    const reach=Math.max(e*2,dev*1.25,t||e||dev?0:1)||1;
    const L=level([fix(t-reach),fix(t+reach),t],Y), X=L.X, c=ok?TD:"var(--d-rose-text)";
    const lo=n(t-e), hi=n(t+e), xl=X(fix(t-e)), xr=X(fix(t+e));
    let s=`<rect x="${xl}" y="${Y-30}" width="${Math.max(2,xr-xl)}" height="30" fill="${T}" fill-opacity=".28" stroke="${TD}" stroke-width="1.5"/>`;
    if(e)s+=halo(para(Math.max(xl-5,wide(lo)),Y-14,[lo],TD,"end")+para(Math.min(xr+5,VW-wide(hi)),Y-14,[hi],TD,"start"));
    s+=`<line x1="${X(t)}" y1="${Y-46}" x2="${X(t)}" y2="${Y}" stroke="${INK}" stroke-width="2"/>`+at(X(t),Y-52,`target ${n(t)}`,INK);
    if(dev)s+=span(Math.min(X(t),X(x)),Math.max(X(t),X(x)),34,`|${n(x)} − ${n(t)}| = ${n(dev)}`,c);
    s+=L.svg+spot(X(x),Y,c)+at(X(x),Y+48,`actual ${n(x)}`,c,14);
    show(Y+58,s,`A number line with a shaded band from ${lo} to ${hi} around a target of ${n(t)}. The actual value, ${n(x)}, is ${ok?"inside":"outside"} the band.`);
    out.innerHTML=`|${n(x)} − ${n(t)}| = <b>${n(dev)}</b><br>${n(dev)} ${ok?"≤":"&gt;"} ${n(e)}, so it <b style="color:${c}">${ok?"passes":"fails"}</b>.<br>`+
      mute(dev===e&&e?"It sits right on the edge. “At most” includes the edge, so it still passes.":x<t?`${n(x)} − ${n(t)} is ${n(x-t)}. The bars drop the sign, because too little and too much count the same.`:dev?"Too much and too little count the same. Only the distance from the target matters.":"It is exactly on target.");
    $("#ilnote").textContent="The rule works for every case: it passes if |actual − target| ≤ tolerance. Use the same unit in all three boxes.";
  }

  const MODES={point:drawPoint,moves:drawMoves,order:drawOrder,abs:drawAbs,tol:drawTol};
  function draw(typing){
    VW=room(svg);
    box.querySelectorAll("[data-for]").forEach(r=>{r.hidden=r.dataset.for!==$m.value;});
    if($m.value!=="order")$("#ilerr").textContent="";
    MODES[$m.value](typing);
  }
  box.addEventListener("input",e=>{if(e.target!==$m)draw(true);});
  box.addEventListener("change",()=>draw(false));
  svg.addEventListener("fit",()=>draw(true));
  draw(false);
}
return {integerLine};
})());
window.__EXTRA_NAMES__=Object.assign(window.__EXTRA_NAMES__||{},{integerLine:"Number line, both sides of zero"});
