const {JSDOM}=require("jsdom");const fs=require("fs");
const dom=new JSDOM(`<!doctype html><body></body>`,{runScripts:"outside-only"});
const w=dom.window;w.matchMedia=()=>({matches:false});
Object.defineProperty(w.SVGElement.prototype,"offsetWidth",{get(){return 100}});
w.eval(fs.readFileSync("coord-plane.js","utf8"));
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log("  FAIL "+m);}else console.log("  ok   "+m);};
const h=w.document.createElement("div");w.document.body.appendChild(h);
w.__EXTRA_TOOLS__.coordPlane(h);
const q=s=>h.querySelector(s), txt=()=>q("#cpout").textContent.replace(/\s+/g," ");
const aria=()=>h.querySelector("svg").getAttribute("aria-label");
const mode=m=>{q("#cpm").value=m;q("#cpm").dispatchEvent(new w.Event("change"));};
/* taps land up to a third of a square off, the way fingers do */
const click=(x,y)=>q("svg").dispatchEvent(new w.MouseEvent("click",{bubbles:true,clientX:24+(x+8)*27+8,clientY:24+(8-y)*27-8}));
const type=(x,y)=>{q("#cpx").value=x;q("#cpy").value=y;q("#cpadd").click();};

console.log("\nplotting and quadrants");
mode("plot");
click(3,4);
ok(/A \(3, 4\)/.test(txt()),"plots A at (3,4)");
ok(/Quadrant I/.test(txt()),"identifies Quadrant I");
click(-3,4); ok(/Quadrant II/.test(txt()),"identifies Quadrant II");
click(-3,-4); ok(/Quadrant III/.test(txt()),"identifies Quadrant III");
click(3,-4); ok(/Quadrant IV/.test(txt()),"identifies Quadrant IV");
click(0,5); ok(/on the y-axis/.test(txt()),"a point with x=0 is on the y-axis");
click(5,0); ok(/on the x-axis/.test(txt()),"a point with y=0 is on the x-axis");
click(0,0); ok(/the origin/.test(txt()),"(0,0) is named the origin");
ok(aria().includes("Quadrant I"),"aria-label names quadrants too");
click(3,4); // toggle off
ok(!/A \(3, 4\)/.test(txt()),"clicking a plotted point removes it");

console.log("\nreflecting across an axis");
mode("reflect");
click(4,2);
ok(/P is at \(4, 2\)/.test(txt()),"places point P");
q('#cprefl button[data-op="x"]').dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
ok(/P' \(4, -2\)/.test(txt())||/P&#39; \(4, -2\)/.test(txt()),"reflects across x-axis: (4,2) -> (4,-2)");
ok(/y-coordinate flips sign/.test(txt()),"explains the x-axis reflection rule");
click(4,2);
q('#cprefl button[data-op="y"]').dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
ok(/\(-4, 2\)/.test(txt()),"reflects across y-axis: (4,2) -> (-4,2)");
ok(/x-coordinate flips sign/.test(txt()),"explains the y-axis reflection rule");
click(-5,-5);
q('#cprefl button[data-op="x"]').dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
ok(/\(-5, 5\)/.test(txt()),"reflects a negative point correctly across x-axis");

console.log("\npolygon: valid rectangle");
mode("polygon");
click(0,0);click(4,0);click(4,3);click(0,3);
q('#cppoly button[data-op="close"]').dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
ok(/Perimeter: 14 units/.test(txt()),"4x3 rectangle perimeter is 14");
ok(/Area: 12 square units/.test(txt()),"4x3 rectangle area is 12");
ok(aria().includes("closed"),"aria-label reports the shape as closed");

console.log("\npolygon: guards");
q("#cpclear").click();
click(0,0);click(3,0);click(3,2);
q('#cppoly button[data-op="close"]').dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
ok(/last vertex doesn't align/.test(q("#cpmsg").textContent),"refuses to close when last vertex doesn't align with first");
q("#cpclear").click();
click(0,0);click(3,3);
ok(/side isn't straight/.test(q("#cpmsg").textContent),"refuses a diagonal second vertex");
q("#cpclear").click();
click(0,0);click(2,0);
q('#cppoly button[data-op="close"]').dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
ok(/at least 3 vertices/.test(q("#cpmsg").textContent),"refuses to close with only 2 vertices");

console.log("\npolygon: L-shape (non-rectangular, tests shoelace generally)");
q("#cpclear").click();
/* L-shape: (0,0)-(4,0)-(4,2)-(2,2)-(2,4)-(0,4) back to (0,0) */
[[0,0],[4,0],[4,2],[2,2],[2,4],[0,4]].forEach(([x,y])=>click(x,y));
q('#cppoly button[data-op="close"]').dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
/* area = 4x4 square (16) minus the missing 2x2 corner (4) = 12 */
ok(/Area: 12 square units/.test(txt()),"L-shape area correctly computed via shoelace (got: "+txt().match(/Area: [\d.]+ square units/)+")");
ok(/Perimeter: 16 units/.test(txt()),"L-shape perimeter is 16");

console.log("\naccessibility");
mode("plot");
let unl=0;h.querySelectorAll(".ctl select").forEach(i=>{if(!i.getAttribute("aria-label")&&!h.querySelector(`label[for=${i.id}]`))unl++;});
ok(unl===0,"the mode selector is labelled");
console.log("\ntyping, naming and undo");
q("#cpclear").click();q("#cpm").value="plot";
type(3,-4);ok(/A \(3, -4\).*Quadrant IV/.test(txt()),"a typed pair places a point");
ok(/A placed at \(3, -4\), in Quadrant IV/.test(q("#cpmsg").textContent)&&q("#cpmsg").getAttribute("role")==="status","and says so aloud");
type(1,1);type(3,-4);type(2,2);ok(/A \(2, 2\)/.test(txt())&&/B \(1, 1\)/.test(txt()),"a freed letter is used again, so no two points share a name");
q("#cpundo").click();q("#cpundo").click();ok(/A \(3, -4\)/.test(txt())&&/B \(1, 1\)/.test(txt()),"undo steps back one at a time");
q("#cpclear").click();q("#cpundo").click();ok(/B \(1, 1\)/.test(txt()),"undo brings back what Clear took");
for(let i=0;i<9;i++)type(i-4,5);ok(/holds 8 points/.test(q("#cpmsg").textContent),"a ninth point is explained");
for(let i=0;i<80;i++)q("#cpundo").click();ok(/Nothing to undo/.test(q("#cpmsg").textContent),"undo says when there is nothing left");
mode("polygon");q("#cpclear").click();[[0,0],[4,0],[4,3],[0,3]].forEach(p=>type(...p));q('#cppoly button').click();q("#cpundo").click();
ok(/4 vertices placed/.test(txt()),"undo opens a closed shape and keeps its vertices");
mode("reflect");type(4,0);q('#cprefl button[data-op="x"]').click();ok(/P' \(4, 0\)/.test(txt())&&!/-0/.test(txt()),"a point on the axis reflects to itself, never to -0");
console.log("\nwording and gridlines");
q("#cpclear").dispatchEvent(new w.MouseEvent("click",{bubbles:true}));mode("polygon");
click(1,1);ok(/1 vertex placed/.test(txt()),"one vertex");
click(4,1);ok(/2 vertices placed/.test(txt()),"two vertices, not vertexes");
ok(!/#D3DCE4/.test(h.innerHTML),"gridlines no longer use the shade that vanishes on sandstone");

console.log(fail?`\n${fail} FAILURES`:"\nall passed");
