/* number-tricks.html: every written line and answer is checked against plain
   arithmetic done here, not by the page's own code. Run: node number-tricks.test.js */
const {JSDOM}=require("jsdom");
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log("  FAIL "+m);}else console.log("  ok   "+m);};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
JSDOM.fromFile("number-tricks.html",{runScripts:"dangerously",resources:"usable",pretendToBeVisual:true,
  beforeParse(w){w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};}
}).then(async dom=>{
  const w=dom.window,d=w.document;await new Promise(r=>w.addEventListener("load",r));
  const {TRICKS,PAGES}=w.NumberTricks,T=id=>TRICKS.find(t=>t.id===id);
  const plain=h=>h.replace(/<[^>]+>/g,"").replace(/,(?=\d{3})/g,"");
  const bold=L=>plain(L.map(l=>(l.match(/<b>(.*?)<\/b>/)||[])[1]).filter(Boolean).pop());
  /* a written line is only sums and products, so it can be worked out again */
  const value=l=>{let e=plain(l.replace(/<span.*?<\/span>/g,"")).replace(/^=\s*/,"");if(!/^[\d\s+−×÷]+$/.test(e))return null;return Function("return "+e.replace(/−/g,"-").replace(/×/g,"*").replace(/÷/g,"/"))();};

  console.log("\nevery answer, over every number each trick allows");
  const all=(t,f)=>{let n=0,bad=[];const go=(v,i)=>{
    if(i<t.boxes.length){const[,id,a,b,s]=t.boxes[i];for(let x=a;x<=b;x+=s)go({...v,[id]:x},i+1);return;}
    (t.choice?t.choice[2].map(c=>({...v,[t.choice[1]]:+c[0]})):[v]).forEach(u=>{if(t.check&&t.check(u))return;n++;
      const L=t.work(u),want=String(f(u));if(bold(L)!==want)bad.push(JSON.stringify(u)+" gave "+bold(L));
      L.forEach(l=>{const x=value(l);if(x!==null&&t.id!=="fives"&&t.id!=="magic"&&t.id!=="wheel"&&Number.isSafeInteger(x)&&String(x)!==want)bad.push(JSON.stringify(u)+" line "+plain(l));});});
  };go({},0);ok(!bad.length,`${t.id}: ${n} cases right`+(bad.length?" :: "+bad.slice(0,3).join("; "):""));};
  const F={split:v=>v.a*v.b,nearly:v=>v.n*v.m,half:v=>v.n*v.m,double:v=>v.a*v.b,eleven:v=>v.n*11,fingers:v=>v.n*9,
    fives:v=>(10*v.t+5)**2,middle:v=>(v.m-v.d)*(v.m+v.d),odd:v=>{let s=0;for(let i=0;i<v.n;i++)s+=2*i+1;return s;},
    sum:v=>{let s=0;for(let i=1;i<=v.n;i++)s+=i;return s;},wheel:v=>142857*v.k,magic:()=>1089,ones:v=>{const x=BigInt("1".repeat(v.k));return x*x;}};
  TRICKS.forEach(t=>all(t,F[t.id]));

  console.log("\nthe facts told alongside");
  ok([2,3,4,5,6].every(k=>"142857142857".includes(String(142857*k))),"142857 × 2 to 6 are turns of the same circle");
  ok(142857*7===999999&&142+857===999&&14+28+57===99,"142857 × 7 = 999999; 142 + 857 = 999; 14 + 28 + 57 = 99");
  ok(33*33===1089&&1089*9===9801,"1089 = 33 × 33, and 1089 × 9 = 9801");
  let r=1;const rem=[];for(let i=0;i<6;i++){rem.push(r);r=r*10%7;}ok(rem.join()==="1,3,2,6,4,5"&&r===1,"dividing by 7 leaves 1, 3, 2, 6, 4, 5, then starts again");
  ok((1111111111n**2n).toString()!=="12345678910987654321","ten ones break the mountain");
  ok(TRICKS.every(t=>t.turn.every(([q,a])=>{const m=q.match(/^(\d+) × (\d+)$/);return !m||plain(a).endsWith(String(m[1]*m[2]));})),"every “your turn” product is right");

  console.log("\nthe page");
  const go=async id=>{w.location.hash=id;await wait(20);};
  let noAria=[],nan=[];
  for(const t of TRICKS){await go(t.id);const s=d.querySelector(".pic svg");
    if((s.getAttribute("aria-label")||"").length<30)noAria.push(t.id);if(/NaN|undefined|Infinity/.test(d.getElementById("content").innerHTML))nan.push(t.id);
    d.querySelectorAll("#content input,#content select").forEach(i=>{if(!d.querySelector(`label[for="${i.id}"]`))noAria.push(t.id+" label");});}
  ok(!noAria.length,"every picture has a description and every control a name "+noAria);ok(!nan.length,"nothing broken is printed "+nan);
  ok([240,300,700].every(VW=>TRICKS.every(t=>{const ends=k=>Object.assign(Object.fromEntries(t.boxes.map(b=>[b[1],b[k]])),t.choice?{[t.choice[1]]:+t.choice[2][2][0]}:{});
    return[2,3].every(k=>{const v=ends(k);if(t.check&&t.check(v))return true;const p=t.draw(VW,v),R=[...p.s.matchAll(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)];return p.h>0&&!/NaN|undefined|="-/.test(p.s)&&R.every(m=>+m[1]+ +m[3]<=VW+.6&&+m[2]+ +m[4]<=p.h);});})),"pictures hold together at the smallest and largest numbers");
  await go("eleven");ok(d.activeElement===d.querySelector("#content h2"),"a new trick puts the reader at its heading");
  ok(/11 trick/.test(d.title),"the page title names the trick");
  const i=d.getElementById("nt-n"),type=v=>{i.value=v;i.dispatchEvent(new w.Event("input",{bubbles:true}));},work=()=>d.querySelector(".work").textContent,msg=()=>d.getElementById("nt-msg").textContent;
  type(78);ok(/858/.test(work())&&/carry 1/.test(work()),"78 × 11 = 858, with the carry explained");
  type(5);ok(/from 10 to 999/.test(msg())&&/858/.test(work())&&i.getAttribute("aria-invalid")==="true","5 is explained, not swapped for another number");
  type("");ok(msg()==="","an empty box while typing is not scolded");
  type(63);ok(msg()===""&&/693/.test(work()),"a good number clears the message");
  await go("magic");const m=d.getElementById("nt-n");m.value=464;m.dispatchEvent(new w.Event("input",{bubbles:true}));ok(/need to be different/.test(msg()),"464 is explained: first and last digits match");
  for(let k=0;k<200;k++)d.getElementById("nt-new").click();ok(msg()===""&&/1089/.test(work()),"“Try another” always finds a number that works");
  await go("double");const a=d.getElementById("nt-a");a.value=7;a.dispatchEvent(new w.Event("input",{bubbles:true}));ok(/an even number/.test(msg()),"an odd number is explained");
  ok(d.querySelectorAll("#content details[open]").length===0,"reasons and answers start closed");
  ok(d.querySelectorAll("#daynav button").length===PAGES.length,"a tab for each trick");
  await go("start");ok(d.querySelectorAll(".pick a").length===TRICKS.length,"the start page links to every trick");
  console.log(fail?`\n${fail} FAILURES`:"\nall passed");process.exit(fail?1:0);
}).catch(e=>{console.log("LOAD ERROR",e);process.exit(1);});
