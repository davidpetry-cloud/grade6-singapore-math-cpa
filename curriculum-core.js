/* curriculum-core.js — shared renderer + interactive manipulatives.
   Each unit file supplies window.UNIT and window.LESSONS, then loads this.
   To add a unit-specific tool, define window.__EXTRA_TOOLS__ and
   window.__EXTRA_NAMES__ BEFORE this script, then list its id in UNIT.tools. */

/* ===== manipulatives ===== */
(function(){
const PLACES=[["millions","1,000,000"],["hundred<br>thousands","100,000"],["ten<br>thousands","10,000"],["thousands","1,000"],["hundreds","100"],["tens","10"],["ones","1"]];
const PV=[1000000,100000,10000,1000,100,10,1];
const SHORT=["1M","100K","10K","1K","100","10","1"];
const rm=()=>(!!window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const words=n=>{
  if(n===0)return"zero";
  const o=["","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
  const t=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
  const u3=x=>{let s=[];if(x>=100){s.push(o[Math.floor(x/100)]+" hundred");x%=100;}
    if(x>=20){s.push(t[Math.floor(x/10)]+(x%10?"-"+o[x%10]:""));}else if(x>0){s.push(o[x]);}return s.join(" ");};
  const g=["","thousand","million","billion"];let p=[],i=0;
  while(n>0){const c=n%1000;if(c)p.unshift(u3(c)+(g[i]?" "+g[i]:""));n=Math.floor(n/1000);i++;}
  return p.join(", ");
};
const cm=n=>n.toLocaleString("en-US");
/* Drawings are laid out at the width they really get: one drawing unit is one
   screen pixel, so 13px text is 13px on a phone as well as a projector.
   room = that width, wide = roughly how wide some text runs, fold = text cut
   into lines that fit, para = those lines as SVG. */
const room=(svg,max=700)=>Math.max(200,Math.min(max,Math.round(svg.getBoundingClientRect().width)||max));
const wide=(t,fs=13)=>String(t).length*fs*.6;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fold=(t,w,fs=13)=>{const o=[""];String(t).split(" ").forEach(x=>{const l=o[o.length-1];if(l&&wide(l+" "+x,fs)>w)o.push(x);else o[o.length-1]=l?l+" "+x:x;});return o;};
const para=(x,y,rows,fill,anchor="middle",fs=13)=>rows.map((r,i)=>`<text x="${x}" y="${y+i*(fs+5)}" font-family="Lexend" font-size="${fs}" fill="${fill}" text-anchor="${anchor}">${r}</text>`).join("");

/* ---------- 1. PLACE VALUE BUILDER ---------- */
function placeValue(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Place-value builder<span class="mins">tool</span></h3>
    <p class="sense">touch · trading</p>
    <p class="how">Add discs to any column. When a column reaches ten, the discs trade automatically for one disc in the column to its left — the same move students make by hand. Nothing is ever "added as a zero".</p>
    <div class="ctl">
      <button class="btn go" data-a="ex1">Build 3,450,000</button>
      <button class="btn" data-a="ex2">Build 7,070,700</button>
      <button class="btn amb" data-a="x10">× 10 (shift left)</button>
      <button class="btn amb" data-a="d10">÷ 10 (shift right)</button>
      <button class="btn" data-a="clear">Clear</button>
    </div>
    <div class="stage-area"><div class="pv"></div></div>
    <div class="out"></div>
    <p class="note" id="pvmsg"></p>`;
  host.appendChild(box);
  const pv=box.querySelector(".pv"),out=box.querySelector(".out"),msg=box.querySelector("#pvmsg");
  let c=PV.map(()=>0);

  PLACES.forEach((p,i)=>{
    const col=el("div","pvcol");
    col.innerHTML=`<div class="lab"><span class="full">${p[0]}<br>${p[1]}</span><span class="short" aria-hidden="true">${SHORT[i]}</span></div><div class="bin"></div>
      <div class="cnt">0</div><div class="btns">
      <button class="btn sm" data-i="${i}" data-d="1" aria-label="Add one ${p[0].replace(/<br>/g," ")} disc">+</button>
      <button class="btn sm" data-i="${i}" data-d="-1" aria-label="Remove one ${p[0].replace(/<br>/g," ")} disc">−</button></div>`;
    pv.appendChild(col);
  });

  function draw(popIdx){
    [...pv.children].forEach((col,i)=>{
      const bin=col.querySelector(".bin");bin.innerHTML="";
      const n=Math.min(c[i],14);
      for(let k=0;k<n;k++){const d=el("div","disc"+(popIdx===i&&k===n-1&&!rm()?" pop":""));bin.appendChild(d);}
      if(c[i]>14)bin.appendChild(el("div","cnt","+"+(c[i]-14)));
      col.querySelector(".cnt").textContent=c[i];
      col.classList.toggle("hot",c[i]>=10);
    });
    const total=c.reduce((s,v,i)=>s+v*PV[i],0);
    const parts=c.map((v,i)=>v&&PV[i]?v*PV[i]:0).filter(Boolean);
    out.innerHTML=`Standard form &nbsp;<b>${cm(total)}</b><br>
      Expanded form &nbsp;${parts.length?parts.map(cm).join(" + "):"0"}<br>
      In words &nbsp;${words(total)}`;
  }
  function trade(){
    let did=false;
    for(let i=PV.length-1;i>0;i--){
      while(c[i]>=10){c[i]-=10;c[i-1]++;did=true;}
    }
    if(did)msg.textContent="Ten discs traded for one disc in the next column left. The count changed; the number did not.";
    return did;
  }
  pv.addEventListener("click",e=>{
    const b=e.target.closest("button[data-i]");if(!b)return;
    const i=+b.dataset.i,d=+b.dataset.d;
    c[i]=Math.max(0,c[i]+d);msg.textContent="";draw(d>0?i:null);
    if(c[i]>=10)setTimeout(()=>{if(trade())draw();},rm()?0:420);
  });
  box.querySelector(".ctl").addEventListener("click",e=>{
    const b=e.target.closest("button[data-a]");if(!b)return;
    const a=b.dataset.a;msg.textContent="";
    if(a==="clear")c=PV.map(()=>0);
    if(a==="ex1")c=[3,4,5,0,0,0,0];
    if(a==="ex2")c=[7,0,7,0,7,0,0];
    if(a==="x10"){
      if(c[0]>0){msg.textContent="No column left of millions on this chart. Clear some discs first.";}
      else{c=[...c.slice(1),0];msg.textContent="Every disc moved up one size. The ones column emptied, so a zero holds the place.";}
    }
    if(a==="d10"){
      const r=c[6];c=[0,...c.slice(0,6)];
      msg.textContent=r?`Every disc moved down one size. ${r} one-disc${r>1?"s":""} had nowhere smaller to go — that is your remainder of ${r}.`
        :"Every disc moved down one size. Nothing was left over.";
    }
    draw();
  });
  draw();
}

/* ---------- 2. ROUNDING NUMBER LINE ---------- */
function rounding(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Rounding number line<span class="mins">tool</span></h3>
    <p class="sense">sight · movement</p>
    <p class="how">The midpoint makes the whole decision. Set a number and a place, watch where it lands, then round.</p>
    <div class="ctl">
      <label for="rn">number</label><input id="rn" type="number" value="4908000" min="0" step="1">
      <label for="rp">round to</label>
      <select id="rp">
        <option value="1000">nearest thousand</option>
        <option value="10000">nearest ten thousand</option>
        <option value="100000" selected>nearest hundred thousand</option>
        <option value="1000000">nearest million</option>
        <option value="10000000">nearest ten million</option>
      </select>
      <button class="btn go" id="rgo">Round it</button>
      <button class="btn" id="rres">Reset marker</button>
    </div>
    <div class="stage-area"><svg class="nl" viewBox="0 0 700 120" role="img"></svg></div>
    <div class="out" id="rout"></div>`;
  host.appendChild(box);
  const svg=box.querySelector("svg"),out=box.querySelector("#rout");
  const $n=box.querySelector("#rn"),$p=box.querySelector("#rp");

  function render(rounded){
    const n=Math.max(0,Math.floor(+$n.value||0)),p=+$p.value;
    const lo=Math.floor(n/p)*p,hi=lo+p,mid=lo+p/2;
    const W=room(svg),pad=Math.max(24,Math.max(wide(cm(lo)),wide(cm(hi)))/2+4),X=x=>pad+((x-lo)/p)*(W-2*pad);
    const target=n>=mid?hi:lo,say=cm(rounded?target:n),chip=wide(say)+18;
    const mx=rounded?X(target):X(n),cx=clamp(mx,chip/2+1,W-chip/2-1);
    svg.setAttribute("aria-label",`Number line from ${cm(lo)} to ${cm(hi)}, midpoint ${cm(mid)}. The number ${cm(n)} is marked ${n>=mid?"right":"left"} of the midpoint.`);
    svg.setAttribute("viewBox",`0 0 ${W} 122`);
    svg.innerHTML=`
      <line x1="${pad}" y1="62" x2="${W-pad}" y2="62" stroke="var(--d-axis)" stroke-width="2"/>
      <line x1="${pad}" y1="50" x2="${pad}" y2="74" stroke="var(--d-axis)" stroke-width="2"/>
      <line x1="${W-pad}" y1="50" x2="${W-pad}" y2="74" stroke="var(--d-axis)" stroke-width="2"/>
      <line x1="${W/2}" y1="44" x2="${W/2}" y2="80" stroke="var(--d-amber-line)" stroke-width="2" stroke-dasharray="5 4"/>
      ${para(pad,92,[cm(lo)],"var(--d-muted)")}${para(W-pad,92,[cm(hi)],"var(--d-muted)")}
      ${para(W/2,114,[`midpoint ${cm(mid)}`],"var(--d-amber-text)")}
      <polygon points="${mx},56 ${mx-7},38 ${mx+7},38" fill="var(--d-teal-text)"/>
      <rect x="${cx-chip/2}" y="12" width="${chip}" height="26" rx="4" fill="var(--d-teal-text)"/>
      ${para(cx,30,[say],"var(--d-on)")}`;
    out.innerHTML=rounded
      ? `${cm(n)} is ${n>=mid?"at or right of":"left of"} the midpoint, so it rounds to <b>${cm(target)}</b>.`
      : `${cm(n)} sits between ${cm(lo)} and ${cm(hi)}. Midpoint is ${cm(mid)}. Which end is it closer to?`;
  }
  let done=false;const go=r=>{done=r;render(r);};
  box.querySelector("#rgo").addEventListener("click",()=>go(true));
  box.querySelector("#rres").addEventListener("click",()=>go(false));
  [$n,$p].forEach(x=>x.addEventListener("input",()=>go(false)));
  svg.addEventListener("fit",()=>render(done));
  render(false);
}

/* ---------- 3. SHIFT MACHINE ---------- */
function shift(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Shift machine<span class="mins">tool</span></h3>
    <p class="sense">sight · motion</p>
    <p class="how">Watch the digits move. Multiplying shifts left, dividing shifts right, and the exponent counts the columns. Any digit pushed off the right edge is the remainder.</p>
    <div class="ctl">
      <label for="sn">number</label><input id="sn" type="number" value="34" min="0" max="999999999" step="1">
      <label for="so">operation</label>
      <select id="so"><option value="x">× multiply</option><option value="d">÷ divide</option></select>
      <label for="se">by 10 to the power</label>
      <select id="se"><option>1</option><option>2</option><option>3</option><option>4</option></select>
      <button class="btn go" id="sgo">Shift</button>
      <button class="btn" id="sr">Reset</button>
    </div>
    <div class="stage-area"><div class="sm-chart"></div></div>
    <div class="out" id="sout"></div>`;
  host.appendChild(box);
  const chart=box.querySelector(".sm-chart"),out=box.querySelector("#sout");
  const $n=box.querySelector("#sn"),$o=box.querySelector("#so"),$e=box.querySelector("#se");
  const COLS=[100000000,10000000,1000000,100000,10000,1000,100,10,1];
  const NAMES=["100M","10M","M","100Th","10Th","Th","H","T","O"];
  const SNAMES=[["100","M"],["10","M"],["1","M"],["100","K"],["10","K"],["1","K"],["100",""],["10",""],["1",""]];

  function paint(val,shifted,dir){
    const s=String(val).padStart(COLS.length," ");
    chart.innerHTML="";
    COLS.forEach((_,i)=>{
      const ch=s[s.length-COLS.length+i]||" ";
      const col=el("div","smcol"+(shifted&&ch.trim()?" moved":""));
      col.innerHTML=`<div class="lab"><span class="full">${NAMES[i]}</span><span class="short" aria-hidden="true">${SNAMES[i][0]}<br>${SNAMES[i][1]||"&nbsp;"}</span></div><div class="cell">${ch.trim()||"·"}</div>`;
      chart.appendChild(col);
    });
  }
  function go(){
    const n=Math.max(0,Math.floor(+$n.value||0)),k=+$e.value,p=Math.pow(10,k);
    if($o.value==="x"){
      const r=n*p;
      if(r>999999999){paint(n,false);out.textContent=`${cm(n)} × ${cm(p)} is ${cm(r)}. That needs more than the nine columns here, so try a smaller number or power.`;return;}
      paint(n,false);
      setTimeout(()=>{paint(r,true);
        out.innerHTML=`${cm(n)} × 10<sup>${k}</sup> = <b>${cm(r)}</b> — every digit shifted <b>${k}</b> column${k>1?"s":""} left. The ${k} zero${k>1?"s":""} on the right hold the emptied place${k>1?"s":""}.`;
      },rm()?0:260);
    }else{
      const q=Math.floor(n/p),rem=n%p;
      paint(n,false);
      setTimeout(()=>{paint(q,true);
        out.innerHTML=`${cm(n)} ÷ 10<sup>${k}</sup> = <b>${cm(q)}</b>${rem?` remainder <b>${cm(rem)}</b>`:""} — every digit shifted <b>${k}</b> column${k>1?"s":""} right.${rem?" The digits pushed off the right edge are the remainder — in Unit 2 they get a decimal place to land in.":""}`;
      },rm()?0:260);
    }
  }
  box.querySelector("#sgo").addEventListener("click",go);
  box.querySelector("#sr").addEventListener("click",()=>{paint(Math.max(0,Math.floor(+$n.value||0)),false);out.textContent="";});
  paint(34,false);
}

/* ---------- 4. EXPRESSION STEPPER ---------- */
function stepper(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Expression stepper<span class="mins">tool</span></h3>
    <p class="sense">symbol · one step at a time</p>
    <p class="how">One operation per line, exactly as students are asked to write it. The highlighted operation is the one about to happen, and the label says why it goes next.</p>
    <div class="ctl">
      <label for="ex">expression</label>
      <input id="ex" type="text" value="4 + 3 * 2">
      <button class="btn go" id="egoall">Solve step by step</button>
      <button class="btn amb" id="egoone">Next step</button>
    </div>
    <div class="ctl picker">
      <button class="btn sm" data-e="4 + 3 * 2">4 + 3 × 2</button>
      <button class="btn sm" data-e="(4 + 3) * 2">(4 + 3) × 2</button>
      <button class="btn sm" data-e="48 / (2 + 4) * 2">48 ÷ (2 + 4) × 2</button>
      <button class="btn sm" data-e="36 / 6 * 3">36 ÷ 6 × 3</button>
      <button class="btn sm" data-e="5 * 2 ^ 2">5 × 2²</button>
      <button class="btn sm" data-e="100 - (18 + 7) * 2">100 − (18 + 7) × 2</button>
      <button class="btn sm" data-e="2 * 5 ^ 2 - 30 / 6">2 × 5² − 30 ÷ 6</button>
    </div>
    <div class="stage-area"><div class="steps"></div></div>
    <p class="note">Type your own using + − * / ^ and brackets. Multiplication and division are equal partners — they resolve left to right, not multiplication first.</p>`;
  host.appendChild(box);
  const $e=box.querySelector("#ex"),view=box.querySelector(".steps");
  let toks=[],log=[],done=false;

  const pretty=t=>t.map(x=>x.t==="n"?cm(x.v):(x.v==="*"?"×":x.v==="/"?"÷":x.v==="-"?"−":x.v)).join(" ");
  function tokenize(s){
    const out=[];const re=/\d+(?:\.\d+)?|[+\-*/^()]/g;let m;
    while((m=re.exec(s.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/,/g,"")))){
      out.push(/\d/.test(m[0])?{t:"n",v:+m[0]}:{t:m[0]==="("||m[0]===")"?m[0]:"o",v:m[0]});
    }
    return out;
  }
  /* Say what is wrong instead of guessing at a half-typed expression. */
  function problem(s,t){
    if(s.replace(/[\d.,\s+\-*\/^()×÷−]/g,""))return "Use only numbers, + − × ÷ ^ and brackets.";
    if(/\d\.(?!\d)|(?<!\d)\.|\.\d+\./.test(s))return "One of the decimals looks unfinished. Write it like 0.5.";
    let open=0,needNumber=true;
    for(const x of t){
      if(x.t==="n"){if(!needNumber)return "Two numbers need an operation between them, such as + or ×.";needNumber=false;}
      else if(x.t==="("){if(!needNumber)return "Put × before the bracket, so the multiplying is written down.";open++;}
      else if(x.t===")"){if(needNumber||!open)return "The brackets do not match up yet.";open--;}
      else{if(needNumber)return "Each operation needs a number on both sides of it.";needNumber=true;}
    }
    if(needNumber)return t.length?"Each operation needs a number on both sides of it.":"Type an expression, such as 4 + 3 × 2.";
    return open?"A bracket is open and has not been closed yet.":"";
  }
  function reset(){
    toks=tokenize($e.value);
    const p=problem($e.value,toks);
    if(p){log=[];toks=[];done=true;view.innerHTML="";view.appendChild(el("div","stepmsg",p));return;}
    log=[{h:-1,s:pretty(toks),l:""}];done=toks.length<3;render();
  }
  function step(){
    if(done)return false;
    let i=-1;
    for(let k=0;k<toks.length;k++)if(toks[k].t==="(")i=k;
    let j=i>=0?toks.findIndex((t,k)=>k>i&&t.t===")"):-1;
    const a=i>=0?i+1:0,b=i>=0?j-1:toks.length-1;
    const find=(set,fromRight)=>{
      const r=[];for(let k=a;k<=b;k++)if(toks[k].t==="o"&&set.includes(toks[k].v))r.push(k);
      return r.length?(fromRight?r[r.length-1]:r[0]):-1;
    };
    let k=find(["^"],true),why="exponent — a compressed multiplication, so it resolves first";
    if(k<0){k=find(["*","/"],false);why="× and ÷ are equal partners — leftmost first";}
    if(k<0){k=find(["+","-"],false);why="+ and − are equal partners — leftmost first";}
    if(k<0){
      if(i>=0){toks.splice(j,1);toks.splice(i,1);log.push({h:-1,s:pretty(toks),l:"brackets done — remove them"});render();return true;}
      done=true;render();return false;
    }
    const L=toks[k-1].v,R=toks[k+1].v,op=toks[k].v;
    if(op==="/"&&R===0){done=true;render();view.appendChild(el("div","stepmsg","This step divides by 0, and no number can answer that. Change the expression."));return false;}
    const v=op==="+"?L+R:op==="-"?L-R:op==="*"?L*R:op==="/"?L/R:Math.pow(L,R);
    const hl=log[log.length-1];
    log[log.length-1]={...hl,h:k,l:(i>=0&&op!=="^"?"inside the brackets first — ":"")+why};
    toks.splice(k-1,3,{t:"n",v});
    /* numbers show three decimals at most, so a longer one is only "about" */
    log.push({h:-1,s:pretty(toks),l:"",about:toks.some(x=>x.t==="n"&&Math.abs(x.v-Math.round(x.v*1000)/1000)>1e-9)});
    if(toks.length===1)done=true;
    render();return true;
  }
  function render(){
    view.innerHTML=log.map((L,idx)=>{
      let s=L.s;
      if(L.h>=0){
        const parts=s.split(" ");
        if(parts[L.h-1]!==undefined)parts.splice(L.h-1,3,`<span class="hl">${parts[L.h-1]} ${parts[L.h]} ${parts[L.h+1]}</span>`);
        s=parts.join(" ");
      }
      const last=idx===log.length-1&&done;
      return `<div class="${last?"fin":""}">${L.about?"≈ ":idx?"= ":""}${s}${L.l?`<span class="lbl">${L.l}</span>`:""}</div>`;
    }).join("");
  }
  box.querySelector("#egoone").addEventListener("click",()=>{if(done&&log.length>1)reset();step();});
  box.querySelector("#egoall").addEventListener("click",()=>{reset();let g=0;while(step()&&g++<40);});
  $e.addEventListener("input",reset);
  box.querySelector(".picker").addEventListener("click",e=>{
    const b=e.target.closest("button[data-e]");if(!b)return;$e.value=b.dataset.e;reset();
  });
  reset();
}

/* ---------- 5. POWER BLOCKS ---------- */
function power(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Power blocks<span class="mins">tool</span></h3>
    <p class="sense">touch · three-dimensional</p>
    <p class="how">The words are describing the shape. A line, then a square, then a cube — built from the same unit block.</p>
    <div class="ctl">
      <label for="pn">base</label><input id="pn" type="number" value="3" min="1" max="6">
      <button class="btn go" id="pgo">Build</button>
    </div>
    <div class="stage-area"><div class="pow"></div></div>
    <div class="out" id="pout"></div>`;
  host.appendChild(box);
  const pow=box.querySelector(".pow"),out=box.querySelector("#pout"),$n=box.querySelector("#pn");
  function build(){
    const n=Math.min(6,Math.max(1,Math.floor(+$n.value||3)));
    const grid=(cols,rows)=>{
      let h=`<div class="grid" style="grid-template-columns:repeat(${cols},14px)">`;
      for(let i=0;i<cols*rows;i++)h+=`<div class="usq"></div>`;
      return h+"</div>";
    };
    const cube=()=>{
      let h=`<div class="layers" style="height:${n*16+ (n-1)*7}px;width:${n*16+(n-1)*7}px">`;
      for(let L=n-1;L>=0;L--){
        h+=`<div class="layer" style="left:${L*7}px;top:${(n-1-L)*7}px;grid-template-columns:repeat(${n},14px);opacity:${0.55+0.45*(L/(n-1||1))}">`;
        for(let i=0;i<n*n;i++)h+=`<div class="usq"></div>`;
        h+="</div>";
      }
      return h+"</div>";
    };
    pow.innerHTML=`
      <div class="powbox">${grid(n,1)}<div class="val">${n}</div><div class="cap">${n}<sup>1</sup> · a line</div></div>
      <div class="powbox">${grid(n,n)}<div class="val">${n*n}</div><div class="cap">${n}<sup>2</sup> · ${n} squared</div></div>
      <div class="powbox">${cube()}<div class="val">${n**3}</div><div class="cap">${n}<sup>3</sup> · ${n} cubed</div></div>`;
    out.innerHTML=`${n}<sup>3</sup> = ${[n,n,n].join(" × ")} = <b>${n**3}</b>. The exponent counts the factors — it is not a multiplier. ${n}<sup>3</sup> is <b>${n**3}</b>, but ${n} × 3 is <b>${n*3}</b>.`;
  }
  box.querySelector("#pgo").addEventListener("click",build);
  $n.addEventListener("input",build);
  build();
}

/* ---------- 6. BAR MODEL BUILDER ---------- */
function barModel(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Bar model builder<span class="mins">tool</span></h3>
    <p class="sense">sight · proportion</p>
    <p class="how">Bars are drawn to scale, so the picture tells you whether an answer is sensible before you calculate. Comparison bars always align at the left edge.</p>
    <div class="ctl">
      <label for="bmode">model</label>
      <select id="bmode"><option value="pw">part–whole</option><option value="cmp">comparison</option></select>
      <span id="pwc"><label for="bw">whole</label><input id="bw" type="number" value="840" min="1" step="any">
      <label for="bp">known part</label><input id="bp" type="number" value="360" min="0" step="any"></span>
      <span id="cmpc" hidden>
        <label for="ua">units A</label><input id="ua" type="number" value="1" min="1" max="20">
        <label for="ub">units B</label><input id="ub" type="number" value="3" min="1" max="20">
        <label for="giv">given</label><select id="giv"><option value="t">total</option><option value="d">difference</option></select>
        <input id="gv" type="number" value="480" min="0" step="any" aria-label="given amount"></span>
      <button class="btn go" id="bgo">Draw</button>
    </div>
    <div class="stage-area"><svg class="bm" viewBox="0 0 700 190" role="img"></svg></div>
    <div class="out" id="bout"></div>`;
  host.appendChild(box);
  const svg=box.querySelector("svg"),out=box.querySelector("#bout"),$m=box.querySelector("#bmode");
  const q=s=>box.querySelector(s);
  $m.addEventListener("change",()=>{q("#pwc").hidden=$m.value!=="pw";q("#cmpc").hidden=$m.value!=="cmp";draw();});

  const fits=(label,w)=>wide(label,14)+6<=w;
  function bar(x,y,w,h,fill,label){
    return `<rect class="bmseg" x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" rx="3" style="fill:${fill}" stroke="var(--d-card)" stroke-width="1.5"/>`+
      (fits(label,w)?para(x+w/2,y+h/2+5,[label],"var(--d-on)","middle",14):"");
  }
  function draw(){
    if($m.value==="pw"&&+q("#bp").value>+q("#bw").value){
      out.textContent=`The known part (${cm(+q("#bp").value)}) is bigger than the whole (${cm(+q("#bw").value)}). A part can never be bigger than its whole, so check both numbers. The picture has not changed yet.`;
      return;
    }
    svg.classList.remove("anim");void svg.offsetWidth;if(!rm())svg.classList.add("anim");
    const VW=room(svg),half=t=>wide(t)/2+2;
    if($m.value==="pw"){
      const X0=2,W=VW-4;
      const w=Math.max(1,+q("#bw").value||0),p=Math.min(w,Math.max(0,+q("#bp").value||0)),r=w-p;
      const wa=W*(p/w);
      svg.setAttribute("aria-label",`Part-whole bar model. One bar with a whole of ${cm(w)}, split into a known part of ${cm(p)} and an unknown part.`);
      svg.setAttribute("viewBox",`0 0 ${VW} 150`);
      /* a name too wide for its piece goes underneath, in line with it */
      const under=(x,w0,t)=>fits(t,w0)||w0<=0?"":para(clamp(x+w0/2,half(t),VW-half(t)),116,[t],"var(--ink-2)");
      svg.innerHTML=para(VW/2,18,[`whole = ${cm(w)}`],"var(--muted)")+
        `<path d="M${X0} 38 L${X0} 30 L${X0+W} 30 L${X0+W} 38" fill="none" style="stroke:var(--muted)" stroke-width="1.5"/>`+
        bar(X0,48,wa,48,"var(--bar-2)",cm(p))+bar(X0+wa,48,W-wa,48,"var(--bar-4)","?")+
        under(X0,wa,cm(p))+under(X0+wa,W-wa,"?")+
        para(VW/2,140,[`${cm(w)} − ${cm(p)} = ${cm(r)}`],"var(--ink-2)","middle",15);
      out.innerHTML=`The unknown part is <b>${cm(r)}</b>. Check the picture: is the “?” section about the right size compared with the known part?`;
    }else{
      const a=Math.max(1,+q("#ua").value||1),b=Math.max(1,+q("#ub").value||1);
      const gv=Math.max(0,+q("#gv").value||0),mode=q("#giv").value;
      const denom=mode==="t"?(a+b):Math.abs(b-a);
      if(denom===0){out.textContent="With equal bars there is no difference to divide. Change the unit counts.";return;}
      const X0=2,W=VW-4,u=gv/denom,mx=Math.max(a,b),uw=W/mx,ul=u%1?u.toFixed(1):cm(u);
      svg.setAttribute("aria-label",`Comparison bar model, both bars aligned at the left. Bar A is ${a} units, bar B is ${b} units. One unit is ${cm(u)}.`);
      const head=(n0,k)=>`${n0}: ${k} unit${k>1?"s":""}${fits(ul,uw-2)?"":` of ${ul}`}`;
      svg.setAttribute("viewBox",`0 0 ${VW} 186`);
      let s=para(X0,16,[head("A",a)],"var(--ink-2)","start")+para(X0,92,[head("B",b)],"var(--ink-2)","start");
      for(let i=0;i<a;i++)s+=bar(X0+i*uw,24,uw-2,38,"var(--bar-2)",ul);
      for(let i=0;i<b;i++)s+=bar(X0+i*uw,100,uw-2,38,"var(--bar-3)",ul);
      const diffX=X0+Math.min(a,b)*uw, diffW=Math.abs(b-a)*uw, dl=`difference ${cm(Math.abs(b-a)*u)}`;
      if(diffW>0)s+=`<path d="M${diffX} 148 L${diffX} 156 L${diffX+diffW} 156 L${diffX+diffW} 148" fill="none" style="stroke:var(--amber-dk)" stroke-width="1.5"/>`+
        para(clamp(diffX+diffW/2,half(dl),VW-half(dl)),176,[dl],"var(--amber-dk)");
      svg.innerHTML=s;
      out.innerHTML=`${denom} unit${denom>1?"s":""} = ${cm(gv)}, so <b>1 unit = ${u%1?u.toFixed(2):cm(u)}</b>.<br>
        A = ${a}u = <b>${cm(a*u)}</b> &nbsp; B = ${b}u = <b>${cm(b*u)}</b> &nbsp; total = ${cm((a+b)*u)} &nbsp; difference = ${cm(Math.abs(b-a)*u)}<br>
        <span style="color:var(--muted)">Now re-read the question. Which of those numbers did it actually ask for?</span>`;
    }
  }
  box.querySelector("#bgo").addEventListener("click",draw);
  svg.addEventListener("fit",draw);
  box.querySelectorAll("input,select").forEach(i=>i.addEventListener("input",draw));
  draw();
}

/* ---------- 7. FACTOR LAB ---------- */
function factors(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Factor lab<span class="mins">tool</span></h3>
    <p class="sense">touch · arrangement</p>
    <p class="how">Every rectangle you can build gives a factor pair. A number that makes only one rectangle is prime — that is the definition, not a rule to memorise.</p>
    <div class="ctl" data-separate>
      <label for="fn">number</label><input id="fn" type="number" value="12" min="1" max="60">
      <button class="btn go" id="fgo">Build every rectangle</button>
    </div>
    <div class="stage-area"><div class="rects"></div></div>
    <div class="out" id="fout"></div>
    <hr style="border:0;border-top:1px solid var(--line);margin:22px 0">
    <div class="ctl" data-separate>
      <label for="ga">GCF and LCM of</label><input id="ga" type="number" value="4" min="1" max="100">
      <label for="gb">and</label><input id="gb" type="number" value="6" min="1" max="100">
      <button class="btn amb" id="ggo">Show on the hundred chart</button>
    </div>
    <div class="stage-area"><div class="hundred"></div><div class="flists"></div></div>
    <div class="out" id="gout"></div>`;
  host.appendChild(box);
  const rects=box.querySelector(".rects"),fout=box.querySelector("#fout");
  const hun=box.querySelector(".hundred"),fl=box.querySelector(".flists"),gout=box.querySelector("#gout");
  const facs=n=>{const r=[];for(let i=1;i<=n;i++)if(n%i===0)r.push(i);return r;};

  function buildRects(){
    const n=Math.min(60,Math.max(1,Math.floor(+box.querySelector("#fn").value||12)));
    const pairs=[];for(let i=1;i*i<=n;i++)if(n%i===0)pairs.push([i,n/i]);
    rects.innerHTML=pairs.map(([r,c])=>{
      let g=`<div class="grid" style="grid-template-columns:repeat(${c},13px)">`;
      for(let i=0;i<n;i++)g+=`<div class="sq"></div>`;
      return `<div class="rect">${g}</div><div class="cap">${r} × ${c}</div></div>`;
    }).join("");
    const f=facs(n);
    fout.innerHTML=`${pairs.length} distinct rectangle${pairs.length>1?"s":""}. Factors of ${n}: <b>${f.join(", ")}</b>.<br>
      ${n===1?"1 is neither prime nor composite — it has only one factor.":f.length===2?`<b>${n} is prime</b> — only one rectangle is possible.`:`<b>${n} is composite</b> — more than one rectangle is possible.`}`;
  }
  function buildGcf(){
    const a=Math.min(100,Math.max(1,+box.querySelector("#ga").value||4));
    const b=Math.min(100,Math.max(1,+box.querySelector("#gb").value||6));
    hun.innerHTML="";
    for(let i=1;i<=100;i++){
      const A=i%a===0,B=i%b===0;
      hun.appendChild(el("div",A&&B?"both":A?"a":B?"b":"",String(i)));
    }
    const fa=facs(a),fb=facs(b),sh=fa.filter(x=>fb.includes(x));
    const gcf=Math.max(...sh);
    let lcm=a*b/gcf;
    fl.innerHTML=`
      <div>factors of ${a}<br>${fa.map(x=>sh.includes(x)?`<span class="sh">${x}</span>`:x).join(" ")}</div>
      <div>factors of ${b}<br>${fb.map(x=>sh.includes(x)?`<span class="sh">${x}</span>`:x).join(" ")}</div>`;
    gout.innerHTML=`Shared factors: ${sh.join(", ")} → <b>GCF = ${gcf}</b>.<br>
      ${lcm<=100?"First square shaded in both colours":"No square is shaded in both colours, because the first shared multiple is past 100"} → <b>LCM = ${lcm}</b>.<br>
      <span style="color:var(--d-muted)">Size check: the GCF is never larger than ${Math.min(a,b)}, and the LCM is never smaller than ${Math.max(a,b)}.</span>`;
  }
  box.querySelector("#fgo").addEventListener("click",buildRects);
  box.querySelector("#fn").addEventListener("input",buildRects);
  box.querySelector("#ggo").addEventListener("click",buildGcf);
  box.querySelectorAll("#ga,#gb").forEach(i=>i.addEventListener("input",buildGcf));
  buildRects();buildGcf();
}


/* ===== promoted from unit files (Unit 2 decimal grid, Unit 3 rate line) =====
   Kept in one IIFE so their helpers cannot collide with the core's. */
const __PROMOTED__=(function(){
const rm=()=>(!!window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const lcm=(a,b)=>a*b/gcd(a,b);
const T="var(--d-teal)", A="var(--d-amber)", P="var(--d-peri)", INK="var(--d-ink)", MUT="var(--d-muted)", LINE="var(--line)", tx=c=>({"var(--d-teal)":"var(--d-teal-text)","var(--d-amber)":"var(--d-amber-text)","var(--d-peri)":"var(--d-peri-text)","var(--d-rose)":"var(--d-rose-text)"})[c]||c;
/* mixed-number string from an improper fraction */
function mixed(n,d){
  const g=gcd(n,d)||1,N=n/g,D=d/g;
  if(D===1)return String(N);
  if(N<D)return `${N}/${D}`;
  const w=Math.floor(N/D),r=N%D;
  return r?`${w} ${r}/${D}`:String(w);
}
function simp(n,d){const g=gcd(n,d)||1;return[n/g,d/g];}

const fmt=n=>{
  if(!isFinite(n))return"—";
  const r=Math.round(n*1000)/1000;
  return Number.isInteger(r)?r.toLocaleString("en-US"):String(r);
};
/* label a quantity with its unit, unit before the number for currency */
const q=(n,u)=>u==="$"?"$"+fmt(n):fmt(n)+(u?" "+u:"");


/* ---------- 10. DECIMAL GRID ---------- */
function decimalGrid(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Decimal grid<span class="mins">tool</span></h3>
    <p class="sense">sight · area</p>
    <p class="how">One square is one whole. A column is a tenth, a small cell is a hundredth. Every decimal question below is answered by shading the same square.</p>
    <div class="ctl">
      <label for="dgm">what are we doing</label>
      <select id="dgm">
        <option value="show">showing a decimal</option>
        <option value="cmp">comparing two decimals</option>
        <option value="add">adding or subtracting</option>
        <option value="mul">multiplying</option>
      </select>
      <label for="dga">first</label><input id="dga" type="number" value="0.4" step="0.01" min="0" max="9">
      <span id="dgops" hidden><select id="dgop" aria-label="Operation"><option value="+">+</option><option value="-">−</option></select></span>
      <span id="dgb2" hidden><label for="dgb">second</label><input id="dgb" type="number" value="0.25" step="0.01" min="0" max="9"></span>
      <button class="btn go" id="dggo">Shade it</button>
    </div>
    <div class="stage-area"><svg viewBox="0 0 700 250" role="img" style="width:100%;height:auto"></svg></div>
    <div class="out" id="dgout"></div>
    <p class="note">Line up the decimal points, never the last digits. On the grid the reason is visible: tenths sit above tenths because they are the same size of piece.</p>`;
  host.appendChild(box);
  const svg=box.querySelector("svg"),out=box.querySelector("#dgout"),q=s=>box.querySelector(s);
  const $m=q("#dgm");
  const r2=x=>Math.round(x*100)/100;

  function grid(x,y,S,val,fill,label,second,fill2){
    const c=S/10;let s=`<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="var(--d-card)" stroke="${INK}" stroke-width="1.5"/>`;
    const cells=Math.round(Math.min(1,val)*100);
    for(let i=0;i<cells;i++){
      const r=Math.floor(i/10),k=i%10;
      s+=`<rect class="bmseg" x="${x+k*c}" y="${y+r*c}" width="${c}" height="${c}" fill="${fill}" opacity=".9"/>`;
    }
    if(second!=null){
      const c2=Math.round(Math.min(1,second)*100);
      for(let i=0;i<c2;i++){
        const r=Math.floor((99-i)/10),k=(99-i)%10;
        s+=`<rect class="bmseg" x="${x+k*c}" y="${y+r*c}" width="${c}" height="${c}" fill="${fill2}" opacity=".9"/>`;
        for(let t=2;t<c;t+=5)s+=`<line x1="${x+k*c+t}" y1="${y+r*c}" x2="${x+k*c+t-c}" y2="${y+r*c+c}" stroke="var(--d-card)" stroke-width="1" opacity=".5"/>`;
      }
    }
    for(let i=1;i<10;i++){
      const w=i===5?1.4:.7;
      s+=`<line x1="${x+i*c}" y1="${y}" x2="${x+i*c}" y2="${y+S}" stroke="${INK}" stroke-width="${w}" opacity=".5"/>`;
      s+=`<line x1="${x}" y1="${y+i*c}" x2="${x+S}" y2="${y+i*c}" stroke="${INK}" stroke-width="${w}" opacity=".5"/>`;
    }
    if(label)s+=`<text x="${x+S/2}" y="${y+S+22}" font-family="Lexend" font-size="14" fill="${INK}" text-anchor="middle">${label}</text>`;
    return s;
  }
  function vis(){
    q("#dgb2").hidden=$m.value==="show";q("#dgops").hidden=$m.value!=="add";
    /* the multiplying square is cut into tenths, so the boxes take tenths too */
    const mul=$m.value==="mul";
    [q("#dga"),q("#dgb")].forEach(i=>{
      i.step=mul?"0.1":"0.01";i.max=mul?"1":"9";
      if(mul)i.value=String(Math.min(1,Math.round(+i.value*10)/10));
    });
  }

  const oneWhole=big=>big?`<br><span style="color:${MUT}">Each square is one whole, so it stops filling at 1. For bigger numbers, use the written line.</span>`:"";

  function draw(){
    const a=Math.max(0,r2(+q("#dga").value||0)),b=Math.max(0,r2(+q("#dgb").value||0));
    svg.classList.remove("anim");void svg.offsetWidth;if(!rm())svg.classList.add("anim");
    const m=$m.value,VW=room(svg),S=180,size=h=>svg.setAttribute("viewBox",`0 0 ${VW} ${h}`);

    if(m==="show"){
      const wholes=Math.floor(a),frac=r2(a-wholes);
      /* small squares in as many columns as the screen has room for */
      const g=112,gap=18,squares=Array(Math.min(3,wholes)).fill(null).concat(frac>0||!wholes?[frac]:[]);
      const cols=clamp(Math.floor((VW+gap)/(g+gap)),1,4);
      let s="";
      squares.forEach((v,i)=>{
        const x=1+(i%cols)*(g+gap),y=2+Math.floor(i/cols)*(g+34);
        s+=v===null?grid(x,y,g,1,T,"1 whole"):grid(x,y,g,v,A,String(v));
      });
      const base=2+Math.ceil(squares.length/cols)*(g+34);
      const note=fold(`${wholes>3?`3 of the ${wholes} wholes are drawn · `:""}tenths = full columns · hundredths = single cells`,VW);
      s+=para(1,base+14,note,MUT,"start");size(base+22+(note.length-1)*18);
      svg.innerHTML=s;
      const t=Math.round(frac*10)/1,h=Math.round(frac*100);
      svg.setAttribute("aria-label",`${wholes} full unit squares shaded${wholes>3?" (three of them drawn)":""}, plus a square with ${h} of its 100 cells shaded, representing ${a}.`);
      out.innerHTML=`<b>${a}</b> = ${wholes?wholes+" whole"+(wholes>1?"s":"")+" and ":""}${h} hundredths.<br>
        As a fraction: <b>${wholes?mixed(Math.round(a*100),100):""}${wholes?"":Math.round(a*100)+"/100 = "+mixed(Math.round(a*100),100)}</b>.<br>
        <span style="color:${MUT}">Say it as "${wholes?wholes+" and ":""}${h} hundredths", not "point ${String(a).split(".")[1]||"0"}". The place name is the whole idea.</span>`;
      return;
    }

    if(m==="mul"){
      const under=VW<440,GX=30,GY=4,c=S/10;
      const ac=Math.round(Math.min(1,a)*10),bc=Math.round(Math.min(1,b)*10);
      let s=`<rect x="${GX}" y="${GY}" width="${S}" height="${S}" fill="var(--d-card)" stroke="${INK}" stroke-width="1.5"/>`;
      s+=`<rect x="${GX}" y="${GY}" width="${S}" height="${ac*c}" fill="${T}" opacity=".28"/>`;
      s+=`<rect x="${GX}" y="${GY}" width="${bc*c}" height="${S}" fill="${A}" opacity=".28"/>`;
      s+=`<rect class="bmseg" x="${GX}" y="${GY}" width="${bc*c}" height="${ac*c}" fill="${INK}"/>`;
      for(let i=1;i<10;i++){
        s+=`<line x1="${GX+i*c}" y1="${GY}" x2="${GX+i*c}" y2="${GY+S}" stroke="${INK}" stroke-width=".7" opacity=".5"/>`;
        s+=`<line x1="${GX}" y1="${GY+i*c}" x2="${GX+S}" y2="${GY+i*c}" stroke="${INK}" stroke-width=".7" opacity=".5"/>`;
      }
      const cells=ac*bc,val=r2(ac*bc/100);
      s+=para(GX+S/2,GY+S+18,[`${bc/10} across`],MUT);
      s+=`<text x="${GX-10}" y="${GY+S/2}" font-family="Lexend" font-size="13" fill="${MUT}" text-anchor="middle" transform="rotate(-90 ${GX-10} ${GY+S/2})">${(ac/10)} down</text>`;
      const kx=under?1:GX+S+40,ky=under?GY+S+48:GY+60;
      s+=para(kx,ky,[`overlap = ${cells} cells`,"each cell = 0.01"],INK,"start",14);
      s+=`<text x="${kx}" y="${ky+50}" font-family="Fraunces" font-size="22" fill="${tx(T)}">${val}</text>`;
      size(under?ky+60:GY+S+26);
      svg.innerHTML=s;
      svg.setAttribute("aria-label",`A unit square. ${ac} of ten rows shaded one way, ${bc} of ten columns the other. The ${cells} cells shaded both ways equal ${val}.`);
      out.innerHTML=`${ac/10} × ${bc/10} = <b>${val}</b>.<br>
        One digit after the point times one digit after the point gives ${cells} hundredths — two digits after the point. The count of decimal places is a count of how many times the cell was cut.<br>
        <span style="color:${MUT}">Size check: multiplying by a number below 1 makes it smaller. ${val<Math.max(ac,bc)/10?"It did.":"Check your inputs."} This square is cut into tenths, so it multiplies tenths from 0 to 1.</span>`;
      return;
    }

    /* cmp and add */
    if(m==="cmp"){
      const c2=Math.min(S,(VW-30)/2),gx=(VW-2*c2-Math.min(80,VW-2*c2-4))/2,rx=VW-gx-c2;
      const tip=fold("shade both, then look — no digit-counting required",VW);
      size(c2+50+tip.length*18);
      svg.innerHTML=grid(gx,2,c2,Math.min(1,a),T,String(a))+grid(rx,2,c2,Math.min(1,b),A,String(b))+para(VW/2,c2+48,tip,MUT);
      svg.setAttribute("aria-label",`Two unit squares side by side. The left has ${Math.round(a*100)} of 100 cells shaded for ${a}; the right has ${Math.round(b*100)} for ${b}. ${a===b?"They match.":a>b?"The left is larger.":"The right is larger."}`);
      const pad=(x)=>x.toFixed(2);
      out.innerHTML=`${a} ${a===b?"=":a>b?"&gt;":"&lt;"} ${b}.<br>
        Written to the same place: ${pad(a)} and ${pad(b)}. ${a===b?"Identical shading.":`${Math.round(Math.max(a,b)*100)} hundredths beats ${Math.round(Math.min(a,b)*100)} hundredths.`}<br>
        <span style="color:${MUT}">The trap: a longer decimal is not automatically bigger. 0.5 has fewer digits than 0.25 and is twice as large. Count hundredths, not digits.</span>${oneWhole(a>1||b>1)}`;
      return;
    }
    const op=q("#dgop").value,res=r2(op==="+"?a+b:a-b);
    const c3=Math.min(S,(VW-52)/2),mid=Math.min(110,VW-2*c3-4),lx=(VW-2*c3-mid)/2;
    size(c3+34);
    svg.innerHTML=grid(lx,2,c3,Math.min(1,a),T,String(a),op==="+"?Math.min(1,b):null,A)+
      grid(lx+c3+mid,2,c3,Math.max(0,Math.min(1,res)),T,`= ${res}`)+
      `<text x="${VW/2}" y="${c3/2+10}" font-family="Fraunces" font-size="26" fill="${INK}" text-anchor="middle">${op==="+"?"+":"−"}</text>`;
    svg.setAttribute("aria-label",`Left square shows ${a}${op==="+"?` shaded from the top and ${b} shaded from the bottom`:""}. The right square shows the result, ${res}.`);
    out.innerHTML=`${a.toFixed(2)} ${op==="+"?"+":"−"} ${b.toFixed(2)} = <b>${res}</b>.<br>
      Hundredths were ${op==="+"?"added to":"taken from"} hundredths, tenths ${op==="+"?"to":"from"} tenths. That is all "line up the decimal point" means.<br>
      <span style="color:${MUT}">${res<0?"A negative result — the picture runs out of square. Unit 10 handles that.":op==="+"&&a+b>1?"The result passed one whole, so cells traded up into a full square — the same trade as the place-value discs in Unit 1.":"Both numbers stayed inside one whole."}</span>`;
  }
  $m.addEventListener("change",()=>{vis();draw();});
  box.querySelector("#dggo").addEventListener("click",draw);
  svg.addEventListener("fit",draw);
  box.querySelectorAll("input,select").forEach(i=>i.addEventListener("input",draw));
  vis();draw();
}


const PRESETS=[
 {k:"3 kg for $12",      a:3,   ua:"kg",    b:12,  ub:"$"},
 {k:"5 pens for $4",     a:5,   ua:"pens",  b:4,   ub:"$"},
 {k:"150 km in 2 h",     a:2,   ua:"h",     b:150, ub:"km"},
 {k:"240 km in 3 h",     a:3,   ua:"h",     b:240, ub:"km"},
 {k:"2 flour : 3 water", a:2,   ua:"cups flour", b:3, ub:"cups water"},
 {k:"4 blue : 6 yellow", a:4,   ua:"blue",  b:6,   ub:"yellow"}
];

function rateLine(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Rate line<span class="mins">tool</span></h3>
    <p class="sense">sight · correspondence</p>
    <p class="how">Two scales that move together. Every tick on the bottom has a partner directly above it, and the pair never stops being the same ratio — that is what makes the jump to a unit rate a step along the line rather than a rule.</p>
    <div class="ctl">
      <label for="rlm">what are we doing</label>
      <select id="rlm">
        <option value="equiv">finding equivalent ratios</option>
        <option value="unit">finding the unit rate</option>
        <option value="cmp">comparing two rates</option>
      </select>
      <label for="rla">for every</label>
      <input id="rla" type="number" value="3" min="1" step="any" aria-label="first quantity">
      <input id="rlua" type="text" value="kg" size="6" aria-label="first unit" style="min-width:70px">
      <label for="rlb">you get</label>
      <input id="rlb" type="number" value="12" min="1" step="any" aria-label="second quantity">
      <input id="rlub" type="text" value="$" size="6" aria-label="second unit" style="min-width:70px">
    </div>
    <div class="ctl" id="rl2" hidden>
      <label for="rlc">compare with: for every</label>
      <input id="rlc" type="number" value="5" min="1" step="any" aria-label="third quantity">
      <label for="rld">you get</label>
      <input id="rld" type="number" value="18" min="1" step="any" aria-label="fourth quantity">
    </div>
    <div class="ctl picker" id="rlp"></div>
    <div class="stage-area"><svg class="bm" viewBox="0 0 700 200" role="img"></svg></div>
    <div id="rltab" style="margin-top:16px;overflow-x:auto"></div>
    <div class="out" id="rlout"></div>
    <p class="note">A ratio compares two amounts. A rate is a ratio with units attached, and a unit rate is the value of one — which is why the line always walks back to 1 before it does anything else.</p>`;
  host.appendChild(box);
  const svg=box.querySelector("svg"),out=box.querySelector("#rlout"),tab=box.querySelector("#rltab");
  const $=s=>box.querySelector(s), $m=$("#rlm");
  $("#rlp").innerHTML=PRESETS.map((p,i)=>`<button class="btn sm" data-i="${i}">${p.k}</button>`).join("");

  /* Each scale carries its name on its own line, so the ticks get the full
     width. Units join the numbers where there is room; on a phone the name
     alone says them. */
  const HALO='stroke="var(--d-ground)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"';
  const X0=34;
  let W=632;
  function scale(y,name,nameY,vals,unit,colour,below,hi){
    const gap=W/(vals.length-1);
    let t=vals.map(v=>q(v,unit));
    if(Math.max(...t.map(x=>wide(x)))>Math.min(gap-4,X0*2))t=vals.map(v=>fmt(v));
    const every=Math.max(1,Math.ceil((Math.max(...t.map(x=>wide(x)))+4)/gap));
    let s=`<line x1="${X0}" y1="${y}" x2="${X0+W}" y2="${y}" stroke="${INK}" stroke-width="2"/>`+para(1,nameY,[name],MUT,"start").replace("<text",`<text ${HALO}`);
    vals.forEach((v,i)=>{
      const x=X0+i*gap;
      s+=`<line x1="${x}" y1="${y-7}" x2="${x}" y2="${y+7}" stroke="${INK}" stroke-width="2"/>`;
      s+=`<circle class="bmseg" cx="${x}" cy="${y}" r="4" fill="${colour}"/>`;
      if(i%every===hi%every)s+=para(clamp(x,wide(t[i])/2,X0*2+W-wide(t[i])/2),y+(below?24:-14),[t[i]],INK).replace("<text",`<text ${HALO}`);
    });
    return s;
  }
  function connectors(yTop,yBot,n,hi){
    let s="";
    for(let i=0;i<n;i++){
      const x=X0+(i/(n-1))*W;
      const on=hi===i;
      s+=`<line x1="${x}" y1="${yTop+8}" x2="${x}" y2="${yBot-8}" stroke="${on?"var(--d-amber-line)":MUT}" stroke-width="${on?2.5:1}" stroke-dasharray="${on?"":"3 4"}"/>`;
    }
    return s;
  }
  function table(rowsA,rowsB,ua,ub,hi){
    const th=`padding:6px 8px;font-family:var(--mono);font-size:.78rem;vertical-align:bottom;color:${MUT};font-weight:400;text-align:left;border-bottom:1px solid ${LINE}`;
    const td=i=>`padding:6px 8px;font-family:var(--mono);font-size:.9rem;color:${INK};border-bottom:1px solid ${LINE};${i===hi?`background:var(--d-tint);font-weight:600`:""}`;
    let h=`<table style="border-collapse:collapse;width:100%"><caption style="caption-side:top;text-align:left;font-family:var(--mono);font-size:.8rem;color:${MUT};padding-bottom:6px">equivalent ratios</caption><thead><tr>
      <th scope="col" style="${th}">${ua}</th><th scope="col" style="${th}">${ub}</th><th scope="col" style="${th}">${ub} per 1 ${ua}</th></tr></thead><tbody>`;
    rowsA.forEach((v,i)=>{
      h+=`<tr><td style="${td(i)}">${fmt(v)}</td><td style="${td(i)}">${fmt(rowsB[i])}</td><td style="${td(i)}">${v?fmt(rowsB[i]/v):"—"}</td></tr>`;
    });
    return h+"</tbody></table>";
  }

  function draw(){
    const a=Math.max(1,+$("#rla").value||1), b=Math.max(1,+$("#rlb").value||1);
    const ua=$("#rlua").value.trim()||"units", ub=$("#rlub").value.trim()||"units";
    const m=$m.value,VW=room(svg);W=VW-2*X0;
    $("#rl2").hidden=m!=="cmp";
    svg.classList.remove("anim");void svg.offsetWidth;if(!rm())svg.classList.add("anim");

    if(m==="cmp"){
      const c=Math.max(1,+$("#rlc").value||1), d=Math.max(1,+$("#rld").value||1);
      const r1=b/a, r2=d/c;
      const n=4;
      const unitsX=[0,1,2,3];
      svg.setAttribute("viewBox",`0 0 ${VW} 248`);
      let s=connectors(58,122,n,1)+connectors(122,186,n,1);
      s+=scale(58,`offer A, in ${ub}`,16,unitsX.map(u=>u*r1),ub,T,false,1);
      s+=scale(122,ua,144,unitsX,ua,INK,false,1);
      s+=scale(186,`offer B, in ${ub}`,236,unitsX.map(u=>u*r2),ub,P,true,1);
      svg.innerHTML=s;
      svg.setAttribute("aria-label",`Three aligned scales. The middle scale counts ${ua} from 0 to 3. Above it, offer A reaches ${q(r1,ub)} at one ${ua}. Below it, offer B reaches ${q(r2,ub)} at one ${ua}. ${r1===r2?"The two offers match.":`Offer ${r1<r2?"A":"B"} gives less per ${ua}.`}`);
      tab.innerHTML=table([1,2,3],[r1,r1*2,r1*3],ua,ub+" (A)",0)+
        `<div style="height:12px"></div>`+table([1,2,3],[r2,r2*2,r2*3],ua,ub+" (B)",0);
      const cheaper=r1===r2?null:(r1<r2?"A":"B");
      out.innerHTML=`Offer A: ${q(b,ub)} for ${q(a,ua)} → <b>${q(r1,ub)} per ${ua}</b>.<br>
        Offer B: ${q(d,ub)} for ${q(c,ua)} → <b>${q(r2,ub)} per ${ua}</b>.<br>
        ${cheaper===null?"The two rates are equal — the same ratio written two ways."
          :`Per single ${ua}, offer <b>${cheaper}</b> is the smaller amount of ${ub}.`}<br>
        <span style="color:${MUT}">You cannot compare ${q(b,ub)} with ${q(d,ub)} directly — they buy different amounts. Walking both back to one ${ua} is what makes them comparable, exactly like a common denominator.</span>`;
      return;
    }

    if(m==="unit"){
      const r=b/a, n=Math.min(6,Math.max(3,a+1));
      const bot=Array.from({length:n},(_,i)=>i);
      svg.setAttribute("viewBox",`0 0 ${VW} 184`);
      let s=connectors(58,124,n,1);
      s+=scale(58,ub,16,bot.map(u=>u*r),ub,T,false,1);
      s+=scale(124,ua,174,bot,ua,INK,true,1);
      svg.innerHTML=s;
      svg.setAttribute("aria-label",`Two aligned scales. The lower scale counts ${ua} from 0 to ${n-1}. The upper scale shows the matching amount of ${ub}, reaching ${q(r,ub)} directly above one ${ua}. The pair at one is marked.`);
      tab.innerHTML=table(bot.slice(1),bot.slice(1).map(u=>u*r),ua,ub,0);
      out.innerHTML=`${q(b,ub)} for ${q(a,ua)}. Step back along the line to <b>1 ${ua}</b>.<br>
        Unit rate: <b>${q(r,ub)} per ${ua}</b> &nbsp;(${fmt(b)} ÷ ${fmt(a)})<br>
        The other one: <b>${q(a/b,ua)} per ${ub}</b> &nbsp;(${fmt(a)} ÷ ${fmt(b)})<br>
        <span style="color:${MUT}">Both are unit rates for the same situation. Which one you want depends on the question — read it before you divide, because dividing the wrong way round gives a number that looks fine.</span>`;
      return;
    }

    /* equivalent ratios */
    /* work in thousandths so 2.5 : 4 simplifies as surely as 25 : 40 */
    const g=gcd(Math.round(a*1000),Math.round(b*1000))/1000, n=5;
    const ks=Array.from({length:n},(_,i)=>i);
    svg.setAttribute("viewBox",`0 0 ${VW} 196`);
    let s=connectors(58,124,n,2);
    s+=scale(58,ub,16,ks.map(k=>k*b),ub,T,false,2);
    s+=scale(124,ua,186,ks.map(k=>k*a),ua,INK,true,2);
    /* multiplier bracket between the first and the highlighted pair */
    const x2=X0+(2/(n-1))*W;
    s+=`<path d="M${X0+(1/(n-1))*W} 156 L${X0+(1/(n-1))*W} 164 L${x2} 164 L${x2} 156" fill="none" stroke="var(--d-amber-line)" stroke-width="1.5"/>`;
    svg.innerHTML=s;
    svg.setAttribute("aria-label",`Two aligned scales showing equivalent ratios. The lower scale counts ${ua} in steps of ${fmt(a)}, the upper counts ${ub} in steps of ${fmt(b)}. Each pair down the line — ${fmt(a)} to ${fmt(b)}, ${fmt(2*a)} to ${fmt(2*b)}, ${fmt(3*a)} to ${fmt(3*b)} — is the same ratio.`);
    tab.innerHTML=table(ks.slice(1).map(k=>k*a),ks.slice(1).map(k=>k*b),ua,ub,1);
    out.innerHTML=`${fmt(a)} : ${fmt(b)} = ${fmt(2*a)} : ${fmt(2*b)} = ${fmt(3*a)} : ${fmt(3*b)} = ${fmt(4*a)} : ${fmt(4*b)}.<br>
      Both scales were multiplied by the same number, so the pairing never changed. ${g!==1?`In simplest form this ratio is <b>${fmt(a/g)} : ${fmt(b/g)}</b>.`:`This ratio is already in simplest form — ${fmt(a)} and ${fmt(b)} share no factor but 1.`}<br>
      <span style="color:${MUT}">Every row of the table sits on one straight walk down the line. That is what "equivalent" means here — same walk, further along.</span>`;
  }
  $m.addEventListener("change",draw);
  svg.addEventListener("fit",draw);
  box.querySelectorAll("input,select").forEach(i=>i.addEventListener("input",draw));
  $("#rlp").addEventListener("click",e=>{
    const btn=e.target.closest("button[data-i]");if(!btn)return;
    const p=PRESETS[+btn.dataset.i];
    $("#rla").value=p.a;$("#rlua").value=p.ua;$("#rlb").value=p.b;$("#rlub").value=p.ub;draw();
  });
  draw();
}

return {decimalGrid,rateLine};
})();

const TOOLS=window.__EXTRA_TOOLS__||{};
/* ---------- NUMBER CHECK, shared by every tool ----------
   A tool must never quietly swap the number someone typed for a different one
   and answer that instead. Each number box states its limits in min, max and
   step; this reads them, says in plain words what the box can take, and holds
   the tool still until the number fits. Limits live in the markup, so a new
   tool gets the check for free. */
let checkId=0;
function numberProblem(i){
  const min=i.min===""?null:+i.min,max=i.max===""?null:+i.max;
  const step=i.step==="any"?0:(i.step===""?1:+i.step),raw=i.value.trim(),n=Number(raw);
  let bad=raw===""||!isFinite(n)||(min!==null&&n<min)||(max!==null&&n>max);
  if(!bad&&step){const k=n/step;bad=Math.abs(k-Math.round(k))>1e-6;}
  if(!bad)return"";
  const places=step&&step<1?(String(step).split(".")[1]||"").length:0;
  const kind=step===1?"a whole number":places?`a number with no more than ${places} decimal place${places>1?"s":""}`:"a number";
  const range=min!==null&&max!==null?` from ${cm(min)} to ${cm(max)}`:min!==null?` that is ${cm(min)} or more`:"";
  const lab=i.id?i.closest(".tool").querySelector(`label[for="${i.id}"]`):null;
  const name=i.getAttribute("aria-label")||(lab?lab.textContent.trim():"this box");
  return `Check “${name}”: it needs ${kind}${range}. The picture has not changed yet.`;
}
function guardNumbers(box){
  const nums=[...box.querySelectorAll('input[type="number"]')];if(!nums.length)return;
  const shown=i=>{for(let e=i;e&&e!==box;e=e.parentElement)if(e.hidden||e.style.display==="none")return false;return true;};
  const good=new Map(nums.map(i=>[i,i.value]));
  const lines=new Map();
  nums.forEach(i=>{
    const row=i.closest(".ctl");
    if(!lines.has(row)){const p=el("p","numcheck");p.id="numcheck"+(++checkId);p.setAttribute("role","status");row.after(p);lines.set(row,p);}
  });
  /* rows marked data-separate feed their own answer, so they are checked alone */
  const inScope=t=>{const row=t.closest(".ctl[data-separate]");return nums.filter(i=>shown(i)&&(row?i.closest(".ctl")===row:true));};
  const badOnes=t=>inScope(t).filter(numberProblem);
  function report(quiet){
    lines.forEach((p,row)=>{
      const b=nums.find(i=>i.closest(".ctl")===row&&shown(i)&&numberProblem(i)&&i!==quiet);
      const t=b?numberProblem(b):"";if(p.textContent!==t)p.textContent=t;
    });
    nums.forEach(i=>{
      if(shown(i)&&numberProblem(i)&&i!==quiet){i.setAttribute("aria-invalid","true");i.setAttribute("aria-describedby",lines.get(i.closest(".ctl")).id);}
      else{i.removeAttribute("aria-invalid");i.removeAttribute("aria-describedby");if(!numberProblem(i))good.set(i,i.value);}
    });
  }
  const restore=()=>nums.forEach(i=>{if(numberProblem(i))i.value=good.get(i);});
  const hold=e=>{e.stopImmediatePropagation();e.preventDefault();};
  const onField=e=>{
    if(e.target.tagName==="SELECT"){restore();return;}
    /* an empty box mid-typing is not a mistake yet, so wait until they leave it */
    if(badOnes(e.target).length){hold(e);report(e.type==="input"&&e.target.value===""?e.target:null);}
  };
  box.addEventListener("input",onField,true);
  box.addEventListener("change",onField,true);
  box.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.closest(".picker")||b.dataset.op==="undo"||b.dataset.op==="reset"){restore();return;}
    const bad=badOnes(b);
    if(bad.length){hold(e);report();bad[0].focus();}
  },true);
  ["input","change","click"].forEach(t=>box.addEventListener(t,()=>report()));
}
/* "integerLine:moves" opens a tool in the mode that day teaches */
const base=id=>id.split(":")[0];
function place(id,host){
  const n=host.children.length,[name,mode]=id.split(":");TOOLS[name](host,mode);
  [...host.children].slice(n).forEach(box=>{guardNumbers(box);keepFit(box);});
}
/* turning a phone or zooming changes the room a drawing has: ask it to redraw */
function keepFit(box){
  const svg=box.querySelector(".stage-area > svg");
  if(!svg||typeof ResizeObserver==="undefined")return;
  let last=room(svg);
  new ResizeObserver(()=>{const w=room(svg);if(Math.abs(w-last)>3){last=w;svg.dispatchEvent(new Event("fit"));}}).observe(svg.parentElement);
}

Object.assign(TOOLS,__PROMOTED__,{placeValue,rounding,shift,stepper,power,barModel,factors});
const NAMES=Object.assign(window.__EXTRA_NAMES__||{},{placeValue:"Place-value builder",rounding:"Rounding line",shift:"Shift machine",stepper:"Expression stepper",power:"Power blocks",barModel:"Bar model builder",factors:"Factor lab",decimalGrid:"Decimal grid",rateLine:"Rate line"});

window.MathTools=window.MathTools||{};
Object.assign(window.MathTools,{
  mount(ids,host){
    if(!host)return;host.innerHTML="";
    /* "all" means the tools THIS unit taught with, not every tool in the
       registry — a review station must not offer a tool from a later unit. */
    if(ids==="all"){
      const map=(window.UNIT&&window.UNIT.tools)||{};
      const seen=[];
      Object.keys(map).forEach(d=>{const v=map[d];if(Array.isArray(v))v.map(base).forEach(id=>{if(TOOLS[id]&&seen.indexOf(id)<0)seen.push(id);});});
      ids=seen.length?seen:Object.keys(TOOLS);
    }else ids=ids||[];
    if(!ids.length)return;
    if(ids.length>3){
      const pick=el("div","tool");
      pick.innerHTML=`<h3>Station toolkit<span class="mins">all tools</span></h3>
        <p class="sense">review · retrieval</p>
        <p class="how">Every tool from the unit, in one place. Set one per station.</p><div class="picker"></div><div class="slot"></div>`;
      host.appendChild(pick);
      const p=pick.querySelector(".picker"),slot=pick.querySelector(".slot");
      ids.forEach((id,i)=>{
        const b=el("button","btn",NAMES[base(id)]);b.setAttribute("aria-pressed",i===0?"true":"false");
        b.addEventListener("click",()=>{
          [...p.children].forEach(c=>c.setAttribute("aria-pressed","false"));
          b.setAttribute("aria-pressed","true");slot.innerHTML="";place(id,slot);
        });
        p.appendChild(b);
      });
      place(ids[0],slot);
      return;
    }
    ids.forEach(id=>place(id,host));
  }
});
})();

/* ===== lesson renderer ===== */
(function(){
const nav=document.getElementById("daynav"),content=document.getElementById("content"),side=document.getElementById("side");
let cur=-1;
const U=window.UNIT||{number:1,minutes:55,tools:{}};

LESSONS.forEach((L,i)=>{
  const b=document.createElement("button");
  b.innerHTML=`<span class="d">Day ${L.day}</span><span>${L.short}</span>`;
  b.addEventListener("click",()=>go(i));
  nav.appendChild(b);
});

/* Each day has its own address (…html#day-7), so a refresh stays put, Back works
   and a teacher can link to one lesson. */
const at=()=>location.hash?LESSONS.findIndex(L=>"#day-"+L.day===location.hash):0;
/* draw first, then set the address; hashchange sees nothing left to do */
function go(i){if(i!==cur)show(i);land();location.hash="day-"+LESSONS[i].day;}
window.addEventListener("hashchange",()=>{const i=at();if(i>-1&&i!==cur){show(i);land();}});
const pageTitle=document.title;
const calm=()=>!!window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* A new lesson starts at its heading, for eyes, keyboard and screen reader alike */
function land(){
  const h=content.querySelector("h2");h.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:calm()?"auto":"smooth"});
}
const skip=document.createElement("a");skip.className="skip";skip.href="#content";skip.textContent="Skip to the lesson";
skip.addEventListener("click",e=>{e.preventDefault();const h=content.querySelector("h2");h.focus({preventScroll:true});h.scrollIntoView({block:"start"});});
document.body.prepend(skip);

function stageBlock(s){
  return `<div class="block ${s.k}">
    <h3>${s.label}<span class="mins">${s.mins} min</span></h3>
    <p class="sense">${s.sense}</p>
    <ul class="moves">${s.moves.map(m=>`<li>${m}</li>`).join("")}</ul>
    <div class="say">${s.say.map(([w,t])=>`<p><span class="who">${w}</span>${w==="Expected"?"":"“"}${t}${w==="Expected"?"":"”"}</p>`).join("")}</div>
    ${s.watch?`<div class="watch"><b>Watch for</b>${s.watch.join(" ")}</div>`:""}
    ${s.readaloud?`<div class="readaloud"><b>Say the picture aloud</b>${s.readaloud.join(" ")}</div>`:""}
  </div>`;
}

function show(i){
  cur=i; const L=LESSONS[i];
  [...nav.children].forEach((el,j)=>el.setAttribute("aria-current",j===i?"true":"false"));

  content.innerHTML=`
  <div class="hd">
    <p class="eyebrow">Unit ${U.number} · Day ${L.day} of ${LESSONS.length} · ${U.minutes} minutes</p>
    <h2 tabindex="-1">${L.title}</h2>
    <div class="obj"><p><b>Objective.</b> ${L.objective}</p></div>
  </div>

  <div class="block">
    <h3>Warm-up<span class="mins">${L.warmup.mins} min</span></h3>
    <p style="margin:0;font-size:1rem">${L.warmup.text}</p>
  </div>

  ${L.stages.map(stageBlock).join("")}

  <div id="toolmount"></div>

  <div class="block">
    <h3>Guided practice<span class="mins">${U.guidedMins||8} min</span></h3>
    <p class="sense">whole class · whiteboards</p>
    <button type="button" class="btn" id="ansbtn" aria-controls="guided">Show answers</button>
    <ol class="probs closed" id="guided">${L.guided.map(([q,a])=>`<li>${q}<span class="ans">→ ${a}</span></li>`).join("")}</ol>
  </div>

  <div class="block w">
    <h3>Independent worksheet<span class="mins">12 min + homework</span></h3>
    <p class="sense">print or project · answers in teacher copy</p>
    ${L.worksheet.map(s=>`<div class="ws-sec"><h4>${s.t}</h4><p class="dir">${s.d}</p>
      <ol class="ws-items ${s.wide?"wide":""}">${s.items.map(x=>`<li>${x}</li>`).join("")}</ol></div>`).join("")}
  </div>

  <div class="block exit">
    <h3>Exit ticket<span class="mins">4 min</span></h3>
    <p class="sense">collect at the door</p>
    <ol>${L.exit.map(x=>`<li>${x}</li>`).join("")}</ol>
    <p class="crit">${L.crit}</p>
  </div>`;

  side.innerHTML=`
  <div class="card"><h4>standards</h4><div class="std">${L.standards.map(s=>`<span>${s}</span>`).join("")}</div></div>
  <div class="card"><h4>vocabulary</h4><ul class="vocab">${L.vocab.map(([t,d])=>`<li><b>${t}</b> — ${d}</li>`).join("")}</ul></div>
  <div class="card"><h4>materials</h4><ul>${L.materials.map(m=>`<li>${m}</li>`).join("")}</ul></div>
  <div class="card diff"><h4>if they're stuck</h4><ul>${L.support.map(m=>`<li>${m}</li>`).join("")}</ul></div>
  <div class="card diff ext"><h4>if they're ready for more</h4><ul>${L.extend.map(m=>`<li>${m}</li>`).join("")}</ul></div>
  <div class="card diff acc"><h4>access &amp; inclusion</h4><ul>${L.access.map(m=>`<li>${m}</li>`).join("")}</ul></div>
  <button class="printbtn" onclick="window.print()">Print this lesson</button>`;

  if(window.MathTools)window.MathTools.mount((U.tools||{})[L.day],document.getElementById("toolmount"));

  document.getElementById("prev").disabled=i===0;
  document.getElementById("next").disabled=i===LESSONS.length-1;
  /* students may be looking at the same screen, so answers wait to be asked for */
  const ab=document.getElementById("ansbtn"),gl=document.getElementById("guided");
  ab.addEventListener("click",()=>{ab.textContent=gl.classList.toggle("closed")?"Show answers":"Hide answers";});
  document.title=`Day ${L.day}: ${L.short.replace(/<[^>]+>/g,"")} | ${pageTitle}`;
  const tab=nav.children[i];
  nav.scrollLeft=tab.offsetLeft-nav.offsetLeft-(nav.clientWidth-tab.offsetWidth)/2;
}
document.getElementById("prev").addEventListener("click",()=>{if(cur>0)go(cur-1);});
document.getElementById("next").addEventListener("click",()=>{if(cur<LESSONS.length-1)go(cur+1);});
show(Math.max(0,at()));
})();
