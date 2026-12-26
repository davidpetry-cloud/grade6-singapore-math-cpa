/* Moving around: day addresses, focus, hidden answers, the hub's year tabs and
   the footer mark. Run: node navigation.test.js */
const {JSDOM}=require("jsdom");
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log("  FAIL "+m);}else console.log("  ok   "+m);};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fs=require("fs"),{pathToFileURL}=require("url");
/* opened from disk with a day in the address, the way a saved link would be */
const open=(file,hash="",calm=true)=>JSDOM.fromFile(file,{url:pathToFileURL(file).href+hash,runScripts:"dangerously",
  resources:"usable",pretendToBeVisual:true,
  beforeParse(w){w.matchMedia=()=>({matches:calm,addEventListener(){},addListener(){},removeListener(){}});w.scrollTo=()=>{};
    w.HTMLElement.prototype.scrollIntoView=()=>{};}});
const load=async(...a)=>{const dom=await open(...a);await new Promise(r=>dom.window.addEventListener("load",r));return dom.window;};

(async()=>{
const units=fs.readdirSync(".").filter(f=>/^unit-\d\d-.*\.html$/.test(f));
console.log("\nlessons");
{const w=await load(units[0]),d=w.document,$=s=>d.querySelector(s),head=()=>$("#content h2").textContent;
 const L=w.LESSONS||w.eval("LESSONS"),nav=i=>$("#daynav").children[i];
 ok(nav(0).getAttribute("aria-current")==="true"&&d.activeElement===d.body,"opens on Day 1 without taking focus");
 $("#next").click();
 ok(w.location.hash==="#day-2"&&nav(1).getAttribute("aria-current")==="true","Next opens Day 2, and the address says so");
 ok(d.activeElement===$("#content h2"),"focus moves to the new lesson's heading");
 ok(/^Day 2: /.test(d.title),"the page title names the day");
 await wait(30);ok(d.querySelectorAll("#content h2").length===1&&nav(1).getAttribute("aria-current")==="true","the address change does not redraw or move on");
 w.history.back();await wait(80);ok(nav(0).getAttribute("aria-current")==="true","Back returns to Day 1");
 w.location.hash="#day-999";await wait(30);ok(nav(0).getAttribute("aria-current")==="true","an address with no such day changes nothing");
 ok(d.body.firstElementChild.className==="skip"&&/Skip to the lesson/.test($(".skip").textContent),"the first stop is a skip link");
 $(".skip").click();ok(d.activeElement===$("#content h2"),"which lands on the lesson heading");
 const b=$("#ansbtn"),g=$("#guided");
 ok(g.classList.contains("closed")&&b.textContent==="Show answers","guided answers start hidden");
 ok(g.querySelectorAll(".ans").length===L[0].guided.length,"but every answer is on the page, for printing");
 b.click();ok(!g.classList.contains("closed")&&b.textContent==="Hide answers","one press shows them");
 b.click();ok(g.classList.contains("closed")&&b.textContent==="Show answers","the next hides them");
 b.click();$("#next").click();ok($("#guided").classList.contains("closed"),"a new day starts with its answers hidden");
 const t=$("[data-theme-toggle]"),said=()=>t.getAttribute("aria-label");
 ok(said()==="Dark mode"&&/Dark/.test(t.textContent)&&!t.hasAttribute("aria-pressed"),"the theme button is called what it shows");
 t.click();ok(said()==="Light mode"&&/Light/.test(t.textContent),"in both themes");}
await Promise.all(units.map(async u=>{const w=await load(u,"#day-3"),c=[...w.document.getElementById("daynav").children].findIndex(b=>b.getAttribute("aria-current")==="true");
 ok(c===2&&/^Day 3: /.test(w.document.title),u.slice(0,7)+" opens straight at #day-3");
 const d=w.document,bare=new Set();[...d.getElementById("daynav").children].forEach(b=>{b.click();
  d.querySelectorAll("#content input,#content select").forEach(e=>{if(!e.labels.length&&!e.getAttribute("aria-label"))bare.add(e.id);});});
 ok(!bare.size,u.slice(0,7)+" every box and menu has a name, on every day"+(bare.size?" :: "+[...bare]:""));}));

console.log("\nhub");
{const w=await load("singapore-math-6-hub.html","",false),d=w.document,$=s=>d.querySelector(s),tabs=[...$("#yearbar").children],out=$("#readout");
 const press=k=>d.activeElement.dispatchEvent(new w.KeyboardEvent("keydown",{key:k,bubbles:true,cancelable:true}));
 const at=()=>tabs.findIndex(t=>t.getAttribute("aria-selected")==="true");
 ok(tabs.filter(t=>t.tabIndex===0).length===1,"the year bar is one stop for the Tab key");
 tabs[0].focus();press("ArrowRight");ok(at()===1&&d.activeElement===tabs[1]&&/Unit 2/.test(out.textContent),"right arrow moves to Unit 2 and shows it");
 press("End");ok(at()===tabs.length-1,"End goes to the last unit");press("ArrowRight");ok(at()===0,"and right again wraps to the first");
 press("ArrowLeft");press("Home");ok(at()===0,"Home comes back");
 ok(out.getAttribute("role")==="tabpanel"&&out.getAttribute("aria-labelledby")===tabs[0].id&&tabs.every(t=>t.getAttribute("aria-controls")==="readout"),"the readout is the tabs' panel, named by the chosen unit");
 ok(d.querySelectorAll("main").length===1&&$("main .unit")&&!$("main footer")&&$(".skip").getAttribute("href")==="#main","one main landmark, with the skip link pointing at it");
 const img=$("#kind-img"),b=$(".kind-toggle");
 ok(/still/.test(img.src)&&b.textContent==="Play animation"&&!b.hidden,"the footer mark rests until someone presses Play");
 b.click();ok(!/still/.test(img.src)&&b.textContent==="Pause animation","Play plays");b.click();ok(/still/.test(img.src),"Pause stops");
 const c=await load("singapore-math-6-hub.html","",true);ok(c.document.querySelector(".kind-toggle").hidden,"with reduce motion on there is no Play button");}
console.log(fail?`\n${fail} FAILURES`:"\nall passed");process.exit(fail?1:0);
})().catch(e=>{console.log("LOAD ERROR",e);process.exit(1);});
