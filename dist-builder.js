/* distBuilder — Unit 9 (Data & Statistics).
   One dataset, three views that move together: dot plot, histogram, and the
   summary measures. Two things here cannot be done with a printed chart —
   changing the bin width and watching the histogram's story change, and
   dragging one outlier and watching the mean follow while the median sits
   still. Declare before curriculum-core.js. */
window.__EXTRA_TOOLS__=Object.assign(window.__EXTRA_TOOLS__||{},(function(){
const rm=()=>(!!window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const T="var(--d-teal)", A="var(--d-amber)", P="var(--d-peri)", INK="var(--d-ink)", MUT="var(--d-muted)", ROSE="var(--d-rose)", tx=c=>({"var(--d-teal)":"var(--d-teal-text)","var(--d-amber)":"var(--d-amber-text)","var(--d-peri)":"var(--d-peri-text)","var(--d-rose)":"var(--d-rose-text)"})[c]||c;
const r2=x=>Math.round(x*100)/100;

/* Drawn at the width the screen really gives (one unit = one pixel), so text
   stays 13px on a phone. Same helpers as curriculum-core.js. */
const room=(svg,max=700)=>Math.max(200,Math.min(max,Math.round(svg.getBoundingClientRect().width)||max));
const wide=(t,fs=13)=>String(t).length*fs*.6;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fold=(t,w,fs=13)=>{const o=[""];String(t).split(" ").forEach(x=>{const l=o[o.length-1];if(l&&wide(l+" "+x,fs)>w)o.push(x);else o[o.length-1]=l?l+" "+x:x;});return o;};
const para=(x,y,rows,fill,anchor="middle",fs=13)=>rows.map((r,i)=>`<text x="${x}" y="${y+i*(fs+5)}" font-family="Lexend" font-size="${fs}" fill="${fill}" text-anchor="${anchor}">${r}</text>`).join("");
const HALO='stroke="var(--d-ground)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"';
const halo=t=>t.replace(/<text/g,`<text ${HALO}`);

const PRESETS=[
 {k:"even spread",   d:[2,3,3,4,4,4,5,5,5,5,6,6,6,7,7,8]},
 {k:"one outlier",   d:[3,3,4,4,4,5,5,5,5,6,6,6,7,7,20]},
 {k:"two clumps",    d:[2,2,3,3,3,4,   8,9,9,10,10,10,11]},
 {k:"skewed right",  d:[1,1,1,2,2,2,2,3,3,3,4,4,5,6,8,11]},
 {k:"all the same",  d:[6,6,6,6,6,6,6,6,6,6]},
 {k:"class heights", d:[142,145,145,148,150,150,150,152,153,155,155,158,160,162,165]}
];

function stats(d){
  if(!d.length)return null;
  const s=[...d].sort((a,b)=>a-b), n=s.length;
  const mean=s.reduce((a,b)=>a+b,0)/n;
  const median = n%2 ? s[(n-1)/2] : (s[n/2-1]+s[n/2])/2;
  const counts=new Map();
  s.forEach(v=>counts.set(v,(counts.get(v)||0)+1));
  let best=0; counts.forEach(c=>{if(c>best)best=c;});
  const modes=best>1 ? [...counts.entries()].filter(([,c])=>c===best).map(([v])=>v) : [];
  const mad = s.reduce((a,b)=>a+Math.abs(b-mean),0)/n;
  return {s,n,mean,median,modes,min:s[0],max:s[n-1],range:s[n-1]-s[0],mad};
}

function distBuilder(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Building a distribution<span class="mins">tool</span></h3>
    <p class="sense">sight · spread and shape</p>
    <p class="how">Tap the line to add a value and tap a dot to take it away, or type a value and use the buttons. The dot plot, the histogram and the summary measures all describe the same data — change it once and watch all three move.</p>
    <div class="ctl picker" id="dbp"></div>
    <div class="ctl">
      <label for="dbbin">bin width</label>
      <input id="dbbin" type="range" min="1" max="10" value="2" aria-label="histogram bin width" style="width:150px">
      <span id="dbbv" style="font-family:var(--mono);font-size:.9rem;color:var(--ink-2)">2</span>
      <button class="btn sm" data-op="undo" id="dbundo">Undo</button>
      <button class="btn sm" data-op="reset" id="dbclear">Clear</button>
      <span id="dbn" style="font-family:var(--mono);font-size:.85rem;color:var(--muted)">0 values</span>
    </div>
    <div class="ctl" data-separate>
      <label for="dbv">value</label><input id="dbv" type="number" min="0" max="999" step="1" value="5" style="width:88px">
      <button class="btn go" id="dbadd">Add</button>
      <button class="btn" id="dbtake">Take away</button>
    </div>
    <p id="dbmsg" role="status" style="margin:0 0 10px;min-height:1.6em;font-size:.95rem;color:var(--ink-2)"></p>
    <div class="stage-area"><svg viewBox="0 0 700 400" role="img" style="width:100%;height:auto"></svg></div>
    <div class="out" id="dbout"></div>
    <p class="note">Load "one outlier", then drag the bin width slider. The same fifteen numbers can look like one clump or like two, depending only on how you chose to group them — which is why the bin width is a decision, not a setting.</p>`;
  host.appendChild(box);
  const svg=box.querySelector("svg"), out=box.querySelector("#dbout"), $=s=>box.querySelector(s);
  $("#dbp").innerHTML=PRESETS.map((p,i)=>`<button class="btn sm" data-i="${i}">${p.k}</button>`).join("");

  let data=[], lo=0, hi=20;

  function rescale(){
    if(!data.length){lo=0;hi=20;return;}
    const mn=Math.min(...data), mx=Math.max(...data);
    const pad=Math.max(1,Math.round((mx-mn)*0.15));
    lo=Math.max(0,Math.floor(mn-pad)); hi=Math.ceil(mx+pad);
    if(hi-lo<5)hi=lo+5;
  }
  const X0=22;
  let VW=700, W=656, DY=150, TOP=40;
  const px=v=>X0+((v-lo)/(hi-lo))*W;
  const nearestVal=x=>clamp(Math.round(lo+((x-X0)/W)*(hi-lo)),lo,hi);
  const name=(x,y,t,col)=>halo(para(clamp(x,wide(t)/2+1,VW-wide(t)/2-1),y,[t],col));

  function draw(){
    const st=stats(data), bin=+$("#dbbin").value;
    $("#dbbv").textContent=bin;
    $("#dbn").textContent=`${data.length} value${data.length===1?"":"s"}`;
    rescale();
    VW=room(svg);W=VW-2*X0;
    let s="";

    /* ---- dot plot ---- */
    const cap1=fold("dot plot: one dot for each value",VW);
    TOP=cap1.length*18+4;DY=TOP+132;
    s+=para(1,15,cap1,MUT,"start");
    s+=`<line x1="${X0-8}" y1="${DY}" x2="${X0+W+8}" y2="${DY}" stroke="${INK}" stroke-width="1.5"/>`;
    const need=wide(hi)+10, step=[1,2,5,10,20,25,50,100,200,250,500].find(t=>W*t/(hi-lo)>=need)||hi-lo;
    for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step){
      s+=`<line x1="${px(v)}" y1="${DY-5}" x2="${px(v)}" y2="${DY+5}" stroke="${MUT}" stroke-width="1"/>`+para(px(v),DY+21,[v],MUT);
    }
    const stack=new Map();
    const tallest=Math.max(1,...data.map(v=>data.filter(x=>x===v).length)), rise=Math.min(13,100/tallest);
    [...data].sort((a,b)=>a-b).forEach(v=>{
      const k=stack.get(v)||0; stack.set(v,k+1);
      s+=`<circle class="dbdot" data-v="${v}" cx="${px(v)}" cy="${DY-10-k*rise}" r="5.5" fill="${T}" stroke="var(--d-card)" stroke-width="1" style="cursor:pointer"/>`;
    });
    /* mean as a balance point, median as a line */
    if(st){
      s+=`<polygon points="${px(st.mean)},${DY+27} ${px(st.mean)-7},${DY+40} ${px(st.mean)+7},${DY+40}" fill="${A}" stroke="var(--d-amber-line)"/>`+name(px(st.mean),DY+55,"mean","var(--d-amber-text)");
      s+=`<line x1="${px(st.median)}" y1="${DY-108}" x2="${px(st.median)}" y2="${DY-6}" stroke="${P}" stroke-width="2" stroke-dasharray="4 3"/>`+name(px(st.median),DY-114,"median",tx(P));
    }

    /* ---- histogram ---- */
    const cap2=fold(`histogram: bins ${bin} wide, each starting at the number under its left edge`,VW), HT=DY+86, HH=96, HY=HT+cap2.length*18+HH+8;
    s+=para(1,HT,cap2,MUT,"start");
    if(st){
      const start=Math.floor(lo/bin)*bin;
      const bins=[];
      for(let b=start;b<=hi;b+=bin){
        bins.push({from:b,to:b+bin,c:data.filter(v=>v>=b&&v<b+bin).length});
      }
      const maxC=Math.max(1,...bins.map(b=>b.c));
      const bw=W/bins.length;
      const each=Math.max(1,Math.ceil((wide(hi)+8)/bw)), gap=bw>6?1:0;
      bins.forEach((b,i)=>{
        const h=(b.c/maxC)*HH;
        s+=`<rect class="bmseg" x="${X0+i*bw+gap}" y="${HY-h}" width="${bw-2*gap}" height="${h}" fill="${P}" opacity=".85"/>`;
        if(b.c&&bw>wide(b.c)+1)s+=para(X0+i*bw+bw/2,HY-h-5,[b.c],INK);
        if(i%each===0)s+=`<line x1="${X0+i*bw}" y1="${HY}" x2="${X0+i*bw}" y2="${HY+5}" stroke="${MUT}" stroke-width="1"/>`+para(X0+i*bw,HY+20,[b.from],MUT);
      });
      s+=`<line x1="${X0}" y1="${HY}" x2="${X0+W}" y2="${HY}" stroke="${INK}" stroke-width="1.5"/>`;
    }
    svg.setAttribute("viewBox",`0 0 ${VW} ${HY+28}`);
    svg.innerHTML=s;

    if(!st){
      svg.setAttribute("aria-label","An empty number line, ready for data values to be added.");
      out.innerHTML=`<span style="color:${MUT}">Tap the line or type a value to begin, or load one of the sets above.</span>`;
      return;
    }
    /* Scale the skew test against average distance from the mean, not the
       range: an outlier inflates the range, which would raise the threshold
       and hide the very thing we are trying to detect. */
    const scale = st.mad*0.25;
    const shape = (st.mean-st.median>scale) ? "a tail stretching to the right"
      : (st.median-st.mean>scale) ? "a tail stretching to the left"
      : st.modes.length>1 ? "more than one peak"
      : "roughly balanced";
    svg.setAttribute("aria-label",
      `A dot plot of ${st.n} values ranging from ${st.min} to ${st.max}, with the mean marked at ${r2(st.mean)} and the median at ${r2(st.median)}. Below it, a histogram of the same data grouped into bins of width ${bin}. The distribution is ${shape}.`);

    const gap=Math.abs(st.mean-st.median);
    out.innerHTML=`<b>${st.n} values</b>, from ${st.min} to ${st.max} &nbsp; range <b>${st.range}</b><br>
      mean <b>${r2(st.mean)}</b> &nbsp;·&nbsp; median <b>${r2(st.median)}</b> &nbsp;·&nbsp; ${st.modes.length?`mode <b>${st.modes.join(", ")}</b>`:`<span style="color:${MUT}">no mode — no value repeats</span>`}<br>
      <span style="color:${MUT}">average distance from the mean: ${r2(st.mad)}</span><br>
      <span style="color:${tx(gap>scale?ROSE:T)}">${gap>scale
        ? `The mean sits ${r2(gap)} away from the median. Something is pulling it — look for values far out on one side. The median barely notices them; the mean cannot ignore them.`
        : `Mean and median are close, so no single value is dragging the average around.`}</span>`;
  }

  const say=t=>{const m=$("#dbmsg");if(m.textContent!==t)m.textContent=t;};
  let past=[];
  const keep=()=>{past.push([...data]);if(past.length>80)past.shift();};
  function add(v){
    if(data.length>=60){say("The plot holds 60 values. Take one away first, or press Clear.");return;}
    keep();data.push(v);say(`${v} added.`);draw();
  }
  function take(v){
    const i=data.indexOf(v);
    if(i<0){say(`There is no ${v} to take away.`);return;}
    keep();data.splice(i,1);say(`One ${v} taken away.`);draw();
  }
  svg.addEventListener("click",e=>{
    const dot=e.target.closest("circle[data-v]");
    if(dot){take(+dot.dataset.v);return;}
    const r=svg.getBoundingClientRect(), k=VW/(r.width||VW);
    const x=(e.clientX-r.left)*k, y=(e.clientY-r.top)*k;
    if(y>TOP&&y<DY+44)add(nearestVal(x));
  });
  $("#dbadd").addEventListener("click",()=>add(+$("#dbv").value));
  $("#dbtake").addEventListener("click",()=>take(+$("#dbv").value));
  $("#dbv").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("#dbadd").click();}});
  $("#dbundo").addEventListener("click",()=>{if(!past.length){say("Nothing to undo.");return;}data=past.pop();say("Last step undone.");draw();});
  $("#dbclear").addEventListener("click",()=>{if(data.length)keep();data=[];say("Cleared. Undo brings it back.");draw();});
  svg.addEventListener("fit",draw);
  $("#dbbin").addEventListener("input",draw);
  $("#dbp").addEventListener("click",e=>{
    const b=e.target.closest("button[data-i]");if(!b)return;
    keep();data=[...PRESETS[+b.dataset.i].d];say(`Loaded “${PRESETS[+b.dataset.i].k}”.`);draw();
  });
  draw();
}
return {distBuilder};
})());
window.__EXTRA_NAMES__=Object.assign(window.__EXTRA_NAMES__||{},{distBuilder:"Building a distribution"});
