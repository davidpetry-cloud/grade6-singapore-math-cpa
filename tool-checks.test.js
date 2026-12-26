/* Every tool: no number is quietly swapped for another, and the working shown
   is true. Loads the real unit pages, so it tests what people receive.
   Run: node tool-checks.test.js */
const {JSDOM}=require("jsdom");
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log("  FAIL "+m);}else console.log("  ok   "+m);};
const open=file=>JSDOM.fromFile(file,{runScripts:"dangerously",resources:"usable",pretendToBeVisual:true,
  beforeParse(w){w.matchMedia=()=>({matches:true,addListener(){},removeListener(){}});w.scrollTo=()=>{};
    try{Object.defineProperty(w.SVGElement.prototype,"offsetWidth",{get(){return 100}});}catch(e){}}
}).then(dom=>new Promise(r=>dom.window.addEventListener("load",()=>r(dom.window))));
const kit=(w,id)=>{
  const h=w.document.createElement("div");w.document.body.appendChild(h);w.MathTools.mount([id],h);
  const q=s=>h.querySelector(s),fire=(e,t)=>e.dispatchEvent(new w.Event(t,{bubbles:true}));
  return {h,q,set:(s,v)=>{q(s).value=v;fire(q(s),"input");},pick:(s,v)=>{q(s).value=v;fire(q(s),"input");fire(q(s),"change");},
    blur:s=>fire(q(s),"change"),click:s=>q(s).dispatchEvent(new w.MouseEvent("click",{bubbles:true,cancelable:true})),
    out:()=>q(".out").textContent.replace(/\s+/g," "),said:()=>[...h.querySelectorAll(".numcheck")].map(p=>p.textContent).join("")};
};
const wait=ms=>new Promise(r=>setTimeout(r,ms));

(async()=>{
const [w1,w2,w5,w6,w7,w10]=await Promise.all(["unit-01-whole-numbers-and-operations.html","unit-02-fractions-and-decimals.html","unit-05-algebra.html","unit-06-angles-and-figures.html","unit-07-circles.html","unit-10-integers-and-coordinates.html"].map(open));

console.log("\npower blocks: three factors, whatever the base");
{const t=kit(w1,"power");
 for(let n=1;n<=6;n++){t.set("#pn",n);ok(t.out().includes(`= ${n} × ${n} × ${n} = ${n**3}.`),`${n} cubed is ${n} × ${n} × ${n} = ${n**3}`);}
 t.set("#pn",9);ok(/from 1 to 6/.test(t.said())&&t.out().includes("216"),"9 is refused in words, not turned into 6");}

console.log("\nfactor lab");
{const t=kit(w1,"factors");
 t.set("#fn",999);ok(/from 1 to 60/.test(t.said()),"999 is refused");
 ok(!/Factors of 60/.test(t.out()),"999 is not answered as 60");
 ok(t.q("#fn").getAttribute("aria-invalid")==="true"&&t.h.querySelector("#"+t.q("#fn").getAttribute("aria-describedby")),"the box is marked and points at the message");
 t.set("#ga",9);ok(/GCF = 3/.test(t.q("#gout").textContent),"the GCF row still works on its own");
 t.set("#fn",13);ok(t.said()===""&&/13 is prime/.test(t.out()),"a good number clears the message");
 t.set("#ga",99);t.set("#gb",100);ok(/past 100/.test(t.q("#gout").textContent)&&/LCM = 9900/.test(t.q("#gout").textContent),"an LCM past the chart says so");
 t.set("#fn","");ok(t.said()==="","an empty box while typing is not scolded");
 t.blur("#fn");ok(/whole number/.test(t.said()),"an empty box left behind is explained");}

console.log("\nbar model");
{const t=kit(w1,"barModel");
 t.set("#bp",999);ok(/bigger than the whole/.test(t.out())&&!/unknown part is/.test(t.out()),"a part bigger than the whole is explained, not answered 0");
 t.set("#bp",360);ok(/unknown part is 480/.test(t.out()),"840 − 360 = 480");
 t.set("#bw","9.5");t.set("#bp","4.25");ok(/unknown part is 5.25/.test(t.out()),"decimals work: 9.5 − 4.25 = 5.25");
 ok(!!t.q("#gv").getAttribute("aria-label"),"the given amount has a name");}

console.log("\nrounding and shifting");
{const t=kit(w1,"rounding");t.set("#rn",-3);ok(/0 or more/.test(t.said())&&!/^0 sits/.test(t.out()),"−3 is refused, not read as 0");
 t.click("#rgo");ok(!/rounds to/.test(t.out()),"Round it waits for a number that fits");
 const s=kit(w1,"shift");s.set("#sn",50000000);s.pick("#se","2");s.click("#sgo");await wait(30);
 ok(/nine columns/.test(s.out()),"an answer too wide for the chart says so");
 s.set("#sn",34);s.pick("#se","1");s.click("#sgo");await wait(30);ok(/34 × 101 = 340/.test(s.out()),"34 × 10 = 340");}

console.log("\nexpression stepper");
{const t=kit(w1,"stepper"),steps=()=>t.q(".steps").textContent;
 [["5 +","both sides"],["-5 + 3","both sides"],["2(3 + 4)","Put ×"],["4 5","operation between"],["(3 + 4","parenthesis is open"],["3 + 4)","parentheses do not match"],["4 & 3","Use only"],["","Type an"],["4. + 1","decimals"]]
  .forEach(([e,m])=>{t.set("#ex",e);t.click("#egoall");ok(steps().includes(m),`"${e}" is explained`);});
 t.set("#ex","6 / (3 - 3)");t.click("#egoall");ok(/divides by 0/.test(steps())&&!/∞/.test(steps()),"dividing by 0 is explained");
 t.set("#ex","10 / 3");t.click("#egoall");ok(/≈ 3.333/.test(steps()),"10 ÷ 3 is shown as about 3.333");
 t.set("#ex","0.1 + 0.2");t.click("#egoall");ok(/= 0.3$/.test(steps()),"0.1 + 0.2 = 0.3");
 t.set("#ex","100 - (18 + 7) * 2");t.click("#egoall");ok(/= 50$/.test(steps()),"100 − (18 + 7) × 2 = 50");}

console.log("\ndecimal grid");
{const t=kit(w1,"decimalGrid");
 t.pick("#dgm","mul");ok(t.q("#dgb").value==="0.3"&&/0.4 × 0.3 = 0.12/.test(t.out()),"multiplying shows tenths in the box it uses");
 t.set("#dgb","0.25");ok(/1 decimal place/.test(t.said()),"0.25 is refused, not turned into 0.3");
 t.pick("#dgm","cmp");ok(t.said()===""&&t.q("#dgb").step==="0.01","changing mode puts the last good number back");
 t.set("#dga","1.5");t.set("#dgb","1.2");ok(/1.5 > 1.2/.test(t.out())&&/one whole/.test(t.out()),"past one whole, the limit of the picture is stated");
 t.pick("#dgm","add");t.pick("#dgop","-");ok(/taken from/.test(t.out()),"subtraction is described as subtraction");}

console.log("\nrate line");
{const t=kit(w1,"rateLine");
 t.set("#rla","2.5");t.set("#rlb","4");ok(/simplest form this ratio is 5 : 8/.test(t.out()),"2.5 : 4 simplifies to 5 : 8");
 t.set("#rla","4");t.set("#rlb","6");ok(/2 : 3/.test(t.out()),"4 : 6 simplifies to 2 : 3");
 t.set("#rla","3");t.set("#rlb","4");ok(/already in simplest form/.test(t.out()),"3 : 4 is already simplest");
 t.set("#rla","0");ok(/1 or more/.test(t.said()),"0 is refused");
 t.click('#rlp button');ok(t.said()===""&&t.q("#rla").value==="3","an example clears the problem");}

console.log("\nfractions");
{const t=kit(w2,"fractionModel");
 t.set("#fb",0);ok(/from 1 to 50/.test(t.said())&&!/2\/1/.test(t.out()),"a denominator of 0 is refused, not turned into 1");
 t.set("#fb",3);t.set("#fa",5);ok(/bigger than 1/.test(t.out()),"5/3 says the bar is only one whole");
 const d=kit(w2,"fractionDivide");d.set("#dsd",0);ok(/divisor denominator/.test(d.said()),"dividing: a denominator of 0 is refused");
 d.set("#dsd",20);d.set("#dvn",3);ok(/60 whole groups/.test(d.out())&&/first 40/.test(d.out()),"3 ÷ 1/20 = 60, and the picture says it shows 40");}

console.log("\nbalance, angles, circles");
{const b=kit(w5,"balanceScale");b.set("#bsc",0);b.click("#bsset");ok(/from 1 to 12/.test(b.said()),"0 cups is refused");
 const a=kit(w6,"angleChase");a.set("#aca",200);a.click("#acgo");ok(/from 1 to 179/.test(a.said()),"an angle of 200 is refused");
 a.pick("#acm","triangle");a.set("#aca",120);a.set("#acb",100);a.click("#acgo");ok(/already total 220/.test(a.q("#acsteps").textContent)&&/No diagram/.test(a.q("svg").getAttribute("aria-label")),"120 + 100 leaves no third angle, for screen readers too");
 const c=kit(w7,"circleUnroll");c.set("#cuc","20");ok(/stopped before/.test(c.out())&&!/reached past/.test(c.out()),"a circumference of 2 diameters is not said to pass 3d");
 c.set("#cuc","60");ok(/ran on to 4d/.test(c.out()),"6 diameters runs past 4d");
 c.set("#cuc","31.4");ok(/reached past the 3d/.test(c.out()),"31.4 ÷ 10 passes 3d");}

console.log("\nnumber line, both sides of zero (Unit 10, Days 1 to 6)");
{const t=kit(w10,"integerLine"),day=i=>{w10.document.getElementById("daynav").children[i-1].click();return w10.document.querySelector("#toolmount #ilm").value;};
 ok([1,2,3,4,5,6].map(day).join()==="point,moves,order,order,abs,tol","each day opens in the mode it teaches");
 w10.document.getElementById("daynav").children[12].click();ok(w10.document.querySelectorAll("#toolmount .tool").length===2,"the review day offers the number line once, and the plane");
 t.pick("#ilc","sea");t.set("#iln",-30);ok(/−30 means 30 m below sea level/.test(t.out())&&/opposite of −30 is 30/.test(t.out()),"−30 is 30 m below sea level; its opposite is 30");
 t.pick("#ilc","temp");t.set("#iln",1);ok(/1 degree above/.test(t.out()),"1 degree, not 1 degrees");
 t.set("#iln",0);ok(/own opposite/.test(t.out())&&!/−0/.test(t.h.textContent),"zero is its own opposite, never −0");
 t.set("#iln",5000);ok(/from −?-?2,000 to 2,000/.test(t.said()),"5000 is refused in words");
 t.pick("#ilm","moves");ok(/−20 \+ 8 − 15 = −27/.test(t.out()),"Day 2: −20 + 8 − 15 = −27");
 t.set("#ils",-8);t.set("#il1",15);t.set("#il2",-3);ok(/= 4/.test(t.out())&&/4 is greater than −8/.test(t.out()),"−8 + 15 − 3 = 4, and 4 is greater");
 t.pick("#ilm","order");ok(/−10 < −7 < −2 < 0 < 3 < 5/.test(t.out()),"Day 3: six numbers in order");
 t.set("#ill","-3, 5, -8, 2, 0, -1, 4");ok(/gap of 13: 8 to reach zero, then 5 more/.test(t.out()),"a plain hyphen works as a minus; −8 to 5 is 13");
 t.set("#ill","-8, 4");ok(/gap of 12/.test(t.out()),"Day 4: −8 to 4 is 12");
 t.set("#ill","4, x");ok(/“x” is not a whole number/.test(t.said())&&/gap of 12/.test(t.out()),"a letter is explained and the picture stays");
 t.set("#ill","4, <img src=x>");ok(!t.h.querySelector("img"),"typed text is never read as page code");
 t.set("#ill","4, −");ok(t.said()==="","half a number while typing is not scolded");
 t.set("#ill","7, 7");ok(/7 = 7/.test(t.out()),"equal numbers are joined with =");
 t.pick("#ilm","abs");t.set("#ila",-65);t.set("#ilb",-40);ok(/\|−65\| = 65/.test(t.out())&&/−65 is less than −40/.test(t.out()),"Day 5: −65 is less than −40, and further from zero");
 t.set("#ila",5);t.set("#ilb",-5);ok(/same distance/.test(t.out()),"5 and −5 are the same distance from zero");
 const tol=(a,b,c)=>{t.set("#ilt",a);t.set("#ile",b);t.set("#ilx",c);return t.out();};t.pick("#ilm","tol");
 ok(/= 4 ?4 ≤ 5, so it passes/.test(tol(500,5,496)),"Day 6: 496 passes");ok(/8 > 5, so it fails/.test(tol(500,5,508)),"508 fails");
 ok(/2.5 > 2, so it fails/.test(tol(20,2,17.5)),"17.5 fails");ok(/0.03 ≤ 0.03, so it passes.*right on the edge/.test(tol(2,0.03,1.97)),"1.97 is exactly on the edge, and passes");}

console.log(fail?`\n${fail} FAILURES`:"\nall passed");process.exit(fail?1:0);
})().catch(e=>{console.log("LOAD ERROR",e);process.exit(1);});
