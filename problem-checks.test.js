/* The questions students are given: each one can be answered, and reads only one
   way. Unit 1's puzzles, then the sums, triangles, groups of people and counts in
   Units 2 to 10. Run: node problem-checks.test.js */
const fs=require("fs"),{JSDOM}=require("jsdom");
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log("  FAIL "+m);}else console.log("  ok   "+m);};
const lessons=f=>{const s=[...new JSDOM(fs.readFileSync(f,"utf8")).window.document.scripts].map(x=>x.textContent).find(t=>/LESSONS\s*=/.test(t));
  const w={};new Function("window",s.replace(/\b(const|let|var)\s+LESSONS\s*=/,"window.LESSONS=")).call(w,w);return w.LESSONS;};
const U=lessons("unit-01-whole-numbers-and-operations.html"),day=n=>U[n-1];
const all=U.flatMap(L=>[...L.guided.map(g=>g[0]),...L.worksheet.flatMap(s=>[s.d,...s.items]),...L.exit].map(t=>[L.day,t.replace(/<[^>]+>/g,"")]));
const find=re=>all.find(([,t])=>re.test(t))?.[1]||"",nums=t=>(t.match(/\d[\d,]*/g)||[]).map(x=>+x.replace(/,/g,""));

console.log("\nevery parentheses puzzle has an answer");
const ways=(n,o)=>n.length===1?[n[0]]:o.flatMap((op,i)=>ways(n.slice(0,i+1),o.slice(0,i)).flatMap(a=>ways(n.slice(i+1),o.slice(i+1)).map(b=>op==="+"?a+b:op==="−"?a-b:op==="×"?a*b:a/b)));
day(5).worksheet.find(s=>/Place the parentheses/.test(s.t)).items.forEach(q=>{const [l,r]=q.split("=");
  ok(ways(l.match(/\d+/g).map(Number),l.match(/[+−×÷]/g)).some(v=>Math.abs(v-+r)<1e-9),q);});

console.log("\nrounding, theater and comparison problems");
{const to=(n,p)=>Math.floor((n+p/2)/p)*p,n=nums(find(/Nadia/))[0];
 ok(to(to(to(n,10),100),1000)===5000&&to(n,1000)===4000,`Nadia: ${n} step by step gives 5,000, but the answer is 4,000`);}
{const [q,a]=day(7).guided[1],[t,x,y]=nums(q);ok(t-x-y===+a&&/two-night/.test(q),`theater: ${t} − ${x} − ${y} = ${a}`);}
[[/stickers as Omar\. That/,6,350],[/car costs/,8,7000],[/large warehouse/,3,480],[/boxes as a shop/,4,1350]].forEach(([re,k,d])=>{const q=find(re);
 ok(nums(q)[0]===k&&nums(q)[1]===d&&d%(k-1)===0,`${k} times as many, ${d} more: one unit is ${d/(k-1)}`);});
ok(!all.some(([,t])=>/times as (many|much)[^.]*, and [\d,]+ more/.test(t)),"no comparison can be read two ways");
{const m=find(/62 × 10⁴/);ok(62e4===620e3&&/or are they equal/.test(m),"62 × 10⁴ and 620 × 10³ are equal, and the question allows it");}

console.log("\nthe answers given to guided number questions");
const SUP={"⁰":0,"¹":1,"²":2,"³":3,"⁴":4,"⁵":5,"⁶":6,"⁷":7,"⁸":8,"⁹":9};
U.forEach(L=>L.guided.forEach(([q,a])=>{const e=q.replace(/^(Evaluate|Station \d sample:)\s*/,"").replace(/,(?=\d{3})/g,"");
 if(!/^[\d\s+−×÷()⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(e)||!/[+−×÷²³⁴⁵⁶⁷⁸⁹]/.test(e)||/ R /.test(a))return;
 const v=Function("return "+e.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>"**"+SUP[c]).replace(/−/g,"-").replace(/×/g,"*").replace(/÷/g,"/"))();
 ok(v===+a.replace(/,/g,"").split(" ")[0],`Day ${L.day}: ${q} = ${a}`);}));
/* ---- Units 2 to 10 ---- */
const T={};fs.readdirSync(".").filter(f=>/^unit-(0[2-9]|10)-.*html$/.test(f)).forEach(f=>T[+f.slice(5,7)]=lessons(f));
const text=L=>[...L.guided.map(g=>g.join(" => ")),...L.worksheet.flatMap(s=>[s.d,...s.items]),...L.exit];
const Q=Object.entries(T).flatMap(([u,Ls])=>Ls.flatMap(L=>text(L).map(t=>({at:`Unit ${u} Day ${L.day}`,u:+u,d:L.day,t}))));
const list=t=>(t.match(/\d+/g)||[]).map(Number);   /* "5,5,8" is three numbers, not 558 */
const ask=(u,d,re)=>Q.find(q=>q.u===u&&q.d===d&&re.test(q.t))?.t||"";

console.log("\nUnits 2 to 10: plain sums in the guided answers");
const val=t=>{const e=t.replace(/(\d),(?=\d{3})/g,"$1").replace(/−/g,"-").replace(/(\d+) (\d+)\/(\d+)/g,"($1+$2/$3)").replace(/(\d+)\/(\d+)/g,"($1/$2)").replace(/×/g,"*").replace(/÷/g,"/").trim();
 if(!/^[\d\s+\-*/().]+$/.test(e)||!/\d/.test(e))return null;try{return Function("return "+e)();}catch(x){return null;}};
{let n=0,bad=[];Object.entries(T).forEach(([u,Ls])=>Ls.forEach(L=>L.guided.forEach(([q,a])=>{
 const e=q.replace(/^(Find|Calculate)\s+/,"").replace(/\.$/,"").replace(/(\d+(?:\.\d+)?)% of (\d+)/,"$1 / 100 * $2").replace(/(\d+\/\d+) of (\S+)/,"$1 × $2"),v=/[+−×÷*]/.test(e)?val(e):null;if(v===null)return;n++;
 const got=a.split(/[=—]| or |, /).map(x=>val(x.replace(/[^\d\s+−×÷/.()]/g,"").trim().replace(/\.$/,""))).filter(x=>x!==null);
 if(!got.some(g=>Math.abs(g-v)<1e-6))bad.push(`Unit ${u} Day ${L.day}: ${q} => ${a}`);})));
 ok(n>=50&&!bad.length,`${n} sums match their answers`+(bad.length?" :: "+bad.join(" | "):""));}
ok(/^Write the associated rate\. => 0\.02 /.test(ask(3,5,/associated rate\. =>/)),"3 h for 150 km is 0.02 hours per km");
ok(/not 0\.59/.test(ask(2,13,/3\.4 \+ 0\.25/))&&!Q.some(q=>/3\.4 \+ 0\.25 is not 3\.65/.test(q.t)),"3.4 + 0.25 is never called anything but 3.65");

console.log("\nUnits 2 to 10: every triangle can be drawn");
{const iso=Q.flatMap(q=>{const m=q.t.match(/apex (\d+)°, base ([\d.]+)(?: cm)?, height ([\d.]+\d|\d)/);return m?[[q,+m[1],+m[2],+m[3]]]:[];});
 ok(iso.length===4,"found the four isosceles triangles with an area");
 iso.forEach(([q,a,b,h])=>ok(Math.abs(b/2/Math.tan(a*Math.PI/360)-h)<.06,`${q.at}: apex ${a}°, base ${b}, height ${h}`));
 const ht=(b,s)=>Math.sqrt(s*s-b*b/4),p=ask(8,14,/triangular prism has triangle base/);
 ok(nums(p)[1]===ht(8,5)&&/sides 5, 5, 8/.test(p),"Unit 8 Day 14: sides 5, 5, 8 are 3 high");
 Q.filter(q=>/Triangle b=/.test(q.t)).forEach(q=>{const [b,h,s1,s2]=list(q.t);ok(s1===s2&&ht(b,s1)===h,`${q.at}: base ${b}, height ${h}, sides ${s1}`);});}

console.log("\nUnits 2 to 10: people come in whole numbers");
{const whole=(m,...v)=>ok(v.every(x=>Math.abs(x-Math.round(x))<1e-9),m+": "+v.map(x=>+x.toFixed(2)).join(", "));
 let [n,a,b]=nums(ask(4,13,/wear glasses/));whole("boys, then boys with glasses",n*a/100,n*a*b/1e4);
 [a,n,b]=nums(ask(4,14,/girls walk/));whole("walkers, boys, girls",n*a/100,n*a*b/1e4,n*a*(100-b)/1e4);
 [n,a]=nums(ask(4,15,/take the bus/));whole("bus riders, boys",n*a/100,n*a/100*.3);
 [n,a]=nums(ask(4,13,/Of 240 students/));whole("walkers, girls",n*a/100,n*a/100*4/7);}

console.log("\nUnits 2 to 10: nothing is missing from the question");
{const [q,a]=T[9][4].guided[1],data=list(T[9][4].guided[0][0].split(".")[0]);ok(data.filter(x=>x>=3&&x<=5).length===+a,`Unit 9 Day 5: ${a} values between 3 and 5`);}
ok(!Q.some(q=>/Diagram [A-E]/.test(q.t)),"no question points to a diagram that isn't there");
[[/35° and 60°/,95],[/55° and 40°/,95],[/100° and 30°/,130]].forEach(([re,s])=>ok(s<180&&!!ask(6,3,re),`three crossing lines: ${re.source} leaves ${180-s}°`));
ok(/same height/.test(ask(6,10,/triangle and a rectangle/)),"the triangle and rectangle share a height");
ok(/y = x \+ 5 from part A/.test(ask(5,16,/Use your graph/)),"the graph to read is named");
ok(!Q.some(q=>q.u===9&&/\|\|\|\|(?!<\/s>)/.test(q.t.replace(/four marks'>\|\|\|\|/g,""))),"a gate of five never looks like four marks");
ok(!Q.some(q=>q.u===2&&/(charges|costs|spends|has|earns|split a|at) \d+(\.\d\d)?( (bill|per (kg|liter|meter))|\. (She|He) )/.test(q.t)),"money in Unit 2 has a $ sign");
{const m=ask(8,4,/base is square/);ok(Number.isInteger(Math.sqrt(nums(m)[0]*1000/nums(m)[1])),"the square base has a whole-number side");}

console.log("\nUnits 1, 4 and 5: the last small fixes");
ok(![7,8,10].some(d=>text(day(d)).some(t=>/raised \d|collected \d|share \d[\d,]*\.|is 7,000 more|Sam saved.*Together (they saved )?\d/.test(t))),"money in Unit 1 has a $ sign");
ok(new Set([.6,.55,13/20]).size===3&&/0\.6, 55%, 13\/20/.test(ask(4,2,/smallest to largest/)),"the three numbers to order are all different");
{const q=ask(5,18,/ribbon is cut into three/),m=q.match(/is (\d+) m longer.*is (\d+) m long\..*answers (\d+) m, (\d+) m and (\d+) m/)?.slice(1).map(Number)||[];
 ok(m[3]===2*m[2]&&m[4]===m[2]+m[0]&&m[2]+m[3]+m[4]===m[1],`the ribbon answer to check is right: ${m[2]} + ${m[3]} + ${m[4]} = ${m[1]}`);}

console.log("\nUS spelling and words on every page");
{const UK=/(?<![A-Za-z])((pre|un|re)?label+led|(un)?labelling|(re)?model+led|modelling|travelled|totalling|cancelled|cancelling|signalled|levelled|levelling|\w*(met|lit|cent|theat)res?|centred|(un|two-)?colou?r(?<!color)\w*|(favou|flavou|behaviou|neighbou|honou)r\w*|practis\w+|judgements?|kin?aesthetic|maths|gr[e]y(scale)?|per cent|(analy|cataly)s(e|ed|es|ing)|(emphas|equal|external|factor|formal|general|memor|organ|reorgan|real|recogn|summar|synthes|verbal|visual|minim|maxim)is(e|ed|es|er|ing|ation|ational|abl[ey]))(?![A-Za-z])/gi;
 const files=fs.readdirSync(".").filter(f=>/\.html$/.test(f)||(/\.js$/.test(f)&&!/\.test\.js$|^net-fold-(3d|geometry)/.test(f)));
 files.forEach(f=>{const hit=[...new Set((fs.readFileSync(f,"utf8").match(UK)||[]))];if(hit.length)ok(false,`${f}: ${hit.slice(0,8).join(", ")}`);});
 ok(UK.test("labelled")&&files.length>20,`${files.length} files checked`);
 const words=/\b(petrol|cinema|autumn|sweets|nought|at the till|call-out|revision (sheet|priority)|squared paper|(show|check|own|written|the) working[.,?]|year [4-7] student|\d+ marks\)|self-mark\w*|(all the way|other way|wrong way|distance) round|lots of (\d|\$|x|n|each)|measuring jugs?|tick (box|each))/gi;
 files.forEach(f=>{const hit=[...new Set((fs.readFileSync(f,"utf8").match(words)||[]))];if(hit.length)ok(false,`${f}: ${hit.slice(0,8).join(", ")}`);});
/* ( ) are parentheses. A bracket is a line drawn over part of a number line or plot. */
 const br=f=>(fs.readFileSync(f,"utf8").match(/brackets?/gi)||[]).length;
 ok(files.filter(f=>/^unit-05|hub/.test(f)).every(f=>br(f)===0)&&br(files.find(f=>/^unit-01/.test(f)))===3,"( ) are called parentheses, with brackets named once in Unit 1's word list and once in its teacher note");
 words.lastIndex=0;ok(words.test("7 lots of 9"),"US words too: gas, zero, graph paper, points, groups of");}

console.log(fail?`\n${fail} FAILURES`:"\nall passed");process.exit(fail?1:0);
