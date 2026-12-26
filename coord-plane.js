/* coordPlane — Unit 10 (Integers & the Coordinate Plane).
   Three modes sharing one grid: plotting points and reading their quadrant,
   reflecting a point across an axis, and building an axis-aligned polygon
   from its vertices to find perimeter and area. Declare before
   curriculum-core.js. */
window.__EXTRA_TOOLS__=Object.assign(window.__EXTRA_TOOLS__||{},(function(){
const rm=()=>(!!window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
const T="var(--d-teal)", A="var(--d-amber)", P="var(--d-peri)", INK="var(--d-ink)", MUT="var(--d-muted)", ROSE="var(--d-rose)", tx=c=>({"var(--d-teal)":"var(--d-teal-text)","var(--d-amber)":"var(--d-amber-text)","var(--d-peri)":"var(--d-peri-text)","var(--d-rose)":"var(--d-rose-text)"})[c]||c;
const LETTERS="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/* Drawn at the width the screen really gives (one unit = one pixel), so text
   stays 13px on a phone. Same helpers as curriculum-core.js. */
const room=(svg,max=700)=>Math.max(200,Math.min(max,Math.round(svg.getBoundingClientRect().width)||max));
const wide=(t,fs=13)=>String(t).length*fs*.6;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fold=(t,w,fs=13)=>{const o=[""];String(t).split(" ").forEach(x=>{const l=o[o.length-1];if(l&&wide(l+" "+x,fs)>w)o.push(x);else o[o.length-1]=l?l+" "+x:x;});return o;};
const para=(x,y,rows,fill,anchor="middle",fs=13)=>rows.map((r,i)=>`<text x="${x}" y="${y+i*(fs+5)}" font-family="Lexend" font-size="${fs}" fill="${fill}" text-anchor="${anchor}">${r}</text>`).join("");
const HALO='stroke="var(--d-ground)" stroke-width="4" stroke-linejoin="round" paint-order="stroke"';
const halo=t=>t.replace(/<text/g,`<text ${HALO}`);

function quadrant(x,y){
  if(x===0&&y===0)return "the origin";
  if(x===0)return "on the y-axis";
  if(y===0)return "on the x-axis";
  if(x>0&&y>0)return "Quadrant I";
  if(x<0&&y>0)return "Quadrant II";
  if(x<0&&y<0)return "Quadrant III";
  return "Quadrant IV";
}

function coordPlane(host){
  const box=el("div","tool");
  box.innerHTML=`<h3>Coordinate plane<span class="mins">tool</span></h3>
    <p class="sense">sight · position and distance</p>
    <p class="how">Tap the grid, or type a pair of numbers and press Place point. Use the same spot again to take a point away. Every mode uses the same plane — plotting, reflecting, and outlining a shape are all the same skill of reading a pair of numbers as a position.</p>
    <div class="ctl">
      <label for="cpm">mode</label>
      <select id="cpm">
        <option value="plot">plotting points</option>
        <option value="reflect">reflecting across an axis</option>
        <option value="polygon">outlining a shape</option>
      </select>
      <button class="btn sm" data-op="undo" id="cpundo">Undo</button>
      <button class="btn sm" data-op="reset" id="cpclear">Clear</button>
    </div>
    <div class="ctl" data-separate>
      <label for="cpx">x (across)</label><input id="cpx" type="number" min="-8" max="8" step="1" value="0" style="width:76px">
      <label for="cpy">y (up or down)</label><input id="cpy" type="number" min="-8" max="8" step="1" value="0" style="width:76px">
      <button class="btn go" id="cpadd">Place point</button>
    </div>
    <div class="ctl" id="cprefl" data-separate hidden>
      <button class="btn" data-op="x">reflect across the x-axis</button>
      <button class="btn" data-op="y">reflect across the y-axis</button>
    </div>
    <div class="ctl" id="cppoly" data-separate hidden>
      <button class="btn go" data-op="close">Close the shape</button>
      <span style="font-family:var(--mono);font-size:.8rem;color:var(--muted)">sides must run only horizontal or vertical</span>
    </div>
    <p id="cpmsg" role="status" style="margin:0 0 10px;min-height:1.6em;font-size:.95rem;color:var(--ink-2)"></p>
    <div class="stage-area"><svg viewBox="0 0 480 480" role="img" style="width:100%;height:auto;max-width:480px;margin:0 auto;display:block;cursor:pointer"></svg></div>
    <div class="out" id="cpout"></div>
    <p class="note">Every point here is an integer pair — no estimating between gridlines. Read across first, then up or down: that order is the whole convention.</p>`;
  host.appendChild(box);
  const svg=box.querySelector("svg"), out=box.querySelector("#cpout"), $=s=>box.querySelector(s), $m=$("#cpm");

  /* the plane fills the space it has: about 15px a square on a phone, 27px beyond */
  const RANGE=8, PAD=24;
  let VW=480, CELL=27;
  const px=x=>PAD+(x+RANGE)*CELL, py=y=>PAD+(RANGE-y)*CELL;
  const snap=v=>Math.max(-RANGE,Math.min(RANGE,Math.round(v)));

  let points=[];      /* plot mode: {x,y,label} */
  let reflectPt=null, reflected=null, reflectAxis=null;
  let poly=[];         /* polygon mode: [{x,y}], closed:boolean */
  let polyClosed=false;

  function gridSVG(){
    let s="";
    for(let i=-RANGE;i<=RANGE;i++){
      const major=i===0;
      s+=`<line x1="${px(i)}" y1="${py(-RANGE)}" x2="${px(i)}" y2="${py(RANGE)}" stroke="${major?INK:'var(--d-grid)'}" stroke-width="${major?2:1}"/>`;
      s+=`<line x1="${px(-RANGE)}" y1="${py(i)}" x2="${px(RANGE)}" y2="${py(i)}" stroke="${major?INK:'var(--d-grid)'}" stroke-width="${major?2:1}"/>`;
    }
    for(let i=-RANGE;i<=RANGE;i+=CELL<14?4:2){
      if(i!==0)s+=`<text x="${px(i)}" y="${py(0)+18}" ${HALO} font-family="Lexend" font-size="13" fill="${MUT}" text-anchor="middle">${i}</text>`;
      if(i!==0)s+=`<text x="${px(0)-8}" y="${py(i)+5}" ${HALO} font-family="Lexend" font-size="13" fill="${MUT}" text-anchor="end">${i}</text>`;
    }
    s+=`<text x="${px(RANGE)+9}" y="${py(0)+5}" font-family="Lexend" font-size="15" fill="${INK}">x</text>`;
    s+=`<text x="${px(0)-4}" y="${py(RANGE)-9}" font-family="Lexend" font-size="15" fill="${INK}">y</text>`;
    return s;
  }
  /* on a narrow screen the name alone: the pair is in the list below */
  function dot(x,y,fill,label){
    const t=label?(VW<420?label:`${label} (${x}, ${y})`):"";
    return `<circle cx="${px(x)}" cy="${py(y)}" r="6.5" fill="${fill}" stroke="var(--d-card)" stroke-width="1.5"/>` +
      (t?`<text x="${clamp(px(x),wide(t,14)/2+1,VW-wide(t,14)/2-1)}" y="${py(y)+(y>=7?24:-12)}" ${HALO} font-family="Lexend" font-size="14" font-weight="600" fill="${tx(fill)}" text-anchor="middle">${t}</text>`:"");
  }

  function vis(){
    $("#cprefl").hidden = $m.value!=="reflect";
    $("#cppoly").hidden = $m.value!=="polygon";
  }

  function drawPlot(){
    let s=gridSVG();
    points.forEach(p=>{ s+=dot(p.x,p.y,T,p.label); });
    svg.innerHTML=s;
    svg.setAttribute("aria-label", points.length
      ? `A coordinate plane with ${points.length} plotted point${points.length===1?"":"s"}: `+points.map(p=>`${p.label} at (${p.x}, ${p.y}), in ${quadrant(p.x,p.y)}`).join("; ")+"."
      : "An empty coordinate plane with x and y axes marked from negative eight to eight.");
    if(!points.length){ out.innerHTML=`<span style="color:${MUT}">Place up to 8 points.</span>`; return; }
    out.innerHTML = points.map(p=>`<b>${p.label}</b> (${p.x}, ${p.y}) — ${quadrant(p.x,p.y)}`).join("<br>");
  }

  function drawReflect(){
    let s=gridSVG();
    if(reflectPt) s+=dot(reflectPt.x,reflectPt.y,T,"P");
    if(reflected) s+=dot(reflected.x,reflected.y,A,"P'");
    if(reflectPt&&reflected){
      if(reflectAxis==="x") s+=`<line x1="${px(reflectPt.x)}" y1="${py(reflectPt.y)}" x2="${px(reflected.x)}" y2="${py(reflected.y)}" stroke="${MUT}" stroke-width="1" stroke-dasharray="3 3"/>`;
      else s+=`<line x1="${px(reflectPt.x)}" y1="${py(reflectPt.y)}" x2="${px(reflected.x)}" y2="${py(reflected.y)}" stroke="${MUT}" stroke-width="1" stroke-dasharray="3 3"/>`;
    }
    svg.innerHTML=s;
    svg.setAttribute("aria-label", reflectPt
      ? `Point P at (${reflectPt.x}, ${reflectPt.y})`+(reflected?`, reflected across the ${reflectAxis==="x"?"x":"y"}-axis to P prime at (${reflected.x}, ${reflected.y})`:"")+"."
      : "An empty coordinate plane, ready for a point to be placed and reflected.");
    if(!reflectPt){ out.innerHTML=`<span style="color:${MUT}">Place one point, then choose which axis to reflect it across.</span>`; return; }
    if(!reflected){ out.innerHTML=`P is at (${reflectPt.x}, ${reflectPt.y}). Choose an axis to reflect across.`; return; }
    const rule = reflectAxis==="x" ? "the x-coordinate stays the same and the y-coordinate flips sign" : "the y-coordinate stays the same and the x-coordinate flips sign";
    out.innerHTML=`P (${reflectPt.x}, ${reflectPt.y}) reflected across the ${reflectAxis==="x"?"x":"y"}-axis is <b>P' (${reflected.x}, ${reflected.y})</b>.<br>
      <span style="color:${MUT}">Reflecting across the ${reflectAxis==="x"?"x":"y"}-axis means ${rule}. Both points sit the same distance from the axis, on opposite sides.</span>`;
  }

  function polyValid(next){
    if(!poly.length)return true;
    const last=poly[poly.length-1];
    return next.x===last.x || next.y===last.y;
  }
  function polyMetrics(){
    let perim=0;
    for(let i=0;i<poly.length;i++){
      const a=poly[i], b=poly[(i+1)%poly.length];
      perim+=Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
    }
    /* shoelace, valid for any simple polygon including rectilinear ones */
    let area2=0;
    for(let i=0;i<poly.length;i++){
      const a=poly[i], b=poly[(i+1)%poly.length];
      area2+=a.x*b.y-b.x*a.y;
    }
    return {perim, area:Math.abs(area2)/2};
  }
  function drawPolygon(){
    let s=gridSVG();
    for(let i=0;i<poly.length-1;i++){
      s+=`<line x1="${px(poly[i].x)}" y1="${py(poly[i].y)}" x2="${px(poly[i+1].x)}" y2="${py(poly[i+1].y)}" stroke="${P}" stroke-width="2.5"/>`;
    }
    if(polyClosed && poly.length>=3){
      s+=`<line x1="${px(poly[poly.length-1].x)}" y1="${py(poly[poly.length-1].y)}" x2="${px(poly[0].x)}" y2="${py(poly[0].y)}" stroke="${P}" stroke-width="2.5"/>`;
      s+=`<polygon points="${poly.map(v=>px(v.x)+","+py(v.y)).join(" ")}" fill="${T}" opacity=".15"/>`;
    }
    /* points and names go on last, so no side is drawn across a name */
    poly.forEach((v,i)=>{ s+=dot(v.x,v.y,T,LETTERS[i]); });
    svg.innerHTML=s;
    svg.setAttribute("aria-label", poly.length
      ? `A ${polyClosed?"closed":"partly drawn"} shape with vertices at `+poly.map((v,i)=>`${LETTERS[i]} (${v.x}, ${v.y})`).join(", ")+"."
      : "An empty coordinate plane, ready for polygon vertices to be placed in order.");
    if(!poly.length){ out.innerHTML=`<span style="color:${MUT}">Place the vertices in order. Each new side must run straight across or straight up and down from the last point.</span>`; return; }
    if(!polyClosed){
      out.innerHTML=`${poly.length} ${poly.length===1?"vertex":"vertices"} placed: `+poly.map((v,i)=>`${LETTERS[i]} (${v.x}, ${v.y})`).join(", ")+
        `.<br><span style="color:${MUT}">Add more vertices, or press "Close the shape" once you have at least 3 and the last one aligns with the first.</span>`;
      return;
    }
    const m=polyMetrics();
    out.innerHTML=`Vertices: `+poly.map((v,i)=>`${LETTERS[i]} (${v.x}, ${v.y})`).join(", ")+`.<br>
      Each side length is found by subtracting coordinates — no measuring needed.<br>
      <b>Perimeter: ${m.perim} units</b> &nbsp;·&nbsp; <b>Area: ${m.area} square units</b>`;
  }

  function draw(){
    VW=room(svg,480);CELL=(VW-2*PAD)/(2*RANGE);svg.setAttribute("viewBox",`0 0 ${VW} ${VW}`);
    if($m.value==="plot")drawPlot();
    else if($m.value==="reflect")drawReflect();
    else drawPolygon();
  }

  const say=t=>{const m=$("#cpmsg");if(m.textContent!==t)m.textContent=t;};
  /* every change saves the plane as it was, so any step can be taken back */
  let past=[];
  const snapshot=()=>JSON.stringify({m:$m.value,points,reflectPt,reflected,reflectAxis,poly,polyClosed});
  const keep=()=>{past.push(snapshot());if(past.length>60)past.shift();};

  /* one way in for taps and typed pairs alike */
  function choose(x,y){
    const at=`(${x}, ${y})`;
    if($m.value==="plot"){
      const i=points.findIndex(p=>p.x===x&&p.y===y);
      if(i>-1){keep();const gone=points.splice(i,1)[0];say(`${gone.label} taken away from ${at}.`);}
      else if(points.length>=8){say("The plane holds 8 points. Tap one to take it away, or press Clear.");return;}
      else{keep();const label=[...LETTERS].find(l=>!points.some(p=>p.label===l));points.push({x,y,label});say(`${label} placed at ${at}, ${quadrant(x,y).replace(/^Quadrant/,"in Quadrant")}.`);}
    }else if($m.value==="reflect"){
      keep();reflectPt={x,y};reflected=null;reflectAxis=null;say(`P placed at ${at}.`);
    }else{
      if(polyClosed){say("The shape is closed. Press Undo to open it again, or Clear to start a new one.");return;}
      if(poly.some(v=>v.x===x&&v.y===y)){say(`There is already a vertex at ${at}.`);return;}
      if(poly.length>=LETTERS.length){say("That is as many vertices as the plane can name.");return;}
      if(!polyValid({x,y})){say("That side isn't straight. Pick a point that shares an x or a y with the last vertex.");return;}
      keep();poly.push({x,y});say(`${LETTERS[poly.length-1]} placed at ${at}.`);
    }
    draw();
  }
  /* a tap counts for the nearest crossing, so nobody has to hit it exactly */
  svg.addEventListener("click",e=>{
    const r=svg.getBoundingClientRect(),k=VW/(r.width||VW);
    choose(snap(((e.clientX-r.left)*k-PAD)/CELL-RANGE),snap(RANGE-((e.clientY-r.top)*k-PAD)/CELL));
  });
  $("#cpadd").addEventListener("click",()=>choose(+$("#cpx").value||0,+$("#cpy").value||0));
  ["#cpx","#cpy"].forEach(s=>$(s).addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("#cpadd").click();}}));
  $("#cpundo").addEventListener("click",()=>{
    if(!past.length){say("Nothing to undo.");return;}
    const s=JSON.parse(past.pop());$m.value=s.m;
    ({points,reflectPt,reflected,reflectAxis,poly,polyClosed}=s);
    say("Last step undone.");vis();draw();
  });
  svg.addEventListener("fit",draw);
  $("#cprefl").addEventListener("click",e=>{
    const b=e.target.closest("button[data-op]"); if(!b)return;
    if(!reflectPt){say("Place a point first.");return;}
    keep();
    reflectAxis=b.dataset.op;
    reflected = reflectAxis==="x" ? {x:reflectPt.x,y:-reflectPt.y||0} : {x:-reflectPt.x||0,y:reflectPt.y};
    say(`P' lands at (${reflected.x}, ${reflected.y}).`);
    draw();
  });
  $("#cppoly").addEventListener("click",e=>{
    const b=e.target.closest("button[data-op]"); if(!b)return;
    if(poly.length<3){say("A shape needs at least 3 vertices before it can close.");return;}
    if(polyClosed){say("The shape is already closed.");return;}
    const first=poly[0], last=poly[poly.length-1];
    if(first.x!==last.x && first.y!==last.y){
      say("The last vertex doesn't align with the first. Add one more point first.");
      return;
    }
    keep();polyClosed=true; say("Shape closed."); draw();
  });
  $("#cpclear").addEventListener("click",()=>{
    if(points.length||reflectPt||poly.length)keep();
    points=[]; reflectPt=null; reflected=null; reflectAxis=null;
    poly=[]; polyClosed=false; say("Cleared. Undo brings it back."); draw();
  });
  $m.addEventListener("change",()=>{say("");vis();draw();});
  vis(); draw();
}
return {coordPlane};
})());
window.__EXTRA_NAMES__=Object.assign(window.__EXTRA_NAMES__||{},{coordPlane:"Coordinate plane"});
