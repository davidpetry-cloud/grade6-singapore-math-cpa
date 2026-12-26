/* The questions students are given: each one can be answered, and reads only one
   way. Covers Unit 1's puzzles, comparisons and guided sums so far. Run: node problem-checks.test.js */
const fs=require("fs"),{JSDOM}=require("jsdom");
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log("  FAIL "+m);}else console.log("  ok   "+m);};
const lessons=f=>{const s=[...new JSDOM(fs.readFileSync(f,"utf8")).window.document.scripts].map(x=>x.textContent).find(t=>/LESSONS\s*=/.test(t));
  const w={};new Function("window",s.replace(/\b(const|let|var)\s+LESSONS\s*=/,"window.LESSONS=")).call(w,w);return w.LESSONS;};
const U=lessons("unit-01-whole-numbers-and-operations.html"),day=n=>U[n-1];
const all=U.flatMap(L=>[...L.guided.map(g=>g[0]),...L.worksheet.flatMap(s=>[s.d,...s.items]),...L.exit].map(t=>[L.day,t.replace(/<[^>]+>/g,"")]));
const find=re=>all.find(([,t])=>re.test(t))?.[1]||"",nums=t=>(t.match(/\d[\d,]*/g)||[]).map(x=>+x.replace(/,/g,""));

console.log("\nevery bracket puzzle has an answer");
const ways=(n,o)=>n.length===1?[n[0]]:o.flatMap((op,i)=>ways(n.slice(0,i+1),o.slice(0,i)).flatMap(a=>ways(n.slice(i+1),o.slice(i+1)).map(b=>op==="+"?a+b:op==="−"?a-b:op==="×"?a*b:a/b)));
day(5).worksheet.find(s=>/Place the brackets/.test(s.t)).items.forEach(q=>{const [l,r]=q.split("=");
  ok(ways(l.match(/\d+/g).map(Number),l.match(/[+−×÷]/g)).some(v=>Math.abs(v-+r)<1e-9),q);});

console.log("\nrounding, theatre and comparison problems");
{const to=(n,p)=>Math.floor((n+p/2)/p)*p,n=nums(find(/Nadia/))[0];
 ok(to(to(to(n,10),100),1000)===5000&&to(n,1000)===4000,`Nadia: ${n} step by step gives 5,000, but the answer is 4,000`);}
{const [q,a]=day(7).guided[1],[t,x,y]=nums(q);ok(t-x-y===+a&&/two-night/.test(q),`theatre: ${t} − ${x} − ${y} = ${a}`);}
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
console.log(fail?`\n${fail} FAILURES`:"\nall passed");process.exit(fail?1:0);
