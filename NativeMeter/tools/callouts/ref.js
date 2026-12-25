// Reference: cactbot's untouched runner on V8. usage: ref.js events config out me
const fs=require('fs'),vm=require('vm');const [,,ev,cfg,out,me]=process.argv;
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(__dirname+'/dmu-engine.js','utf8'),ctx);
const D=ctx.DMU;D.init(fs.readFileSync(cfg,'utf8'),false);const res=[];
const drain=async()=>{for(let i=0;i<6;i++)await null;const s=D.take();if(s)for(const q of JSON.parse(s))res.push(`${ctx.__cur}\t${q.type}\t${q.ms}\t${q.id}\t${q.text}`)};
(async()=>{let first=true;for(const l of fs.readFileSync(ev,'utf8').split('\n')){const a=l.indexOf('\t'),b=l.indexOf('\t',a+1);const t=+l.slice(0,a),k=l.slice(a+1,b),p=l.slice(b+1);
 for(;;){const d=ctx.__nextDue();if(d<0||d>t)break;ctx.__tick(d);ctx.__cur=d;await drain()}
 ctx.__setNow(t);ctx.__cur=t;
 if(k==='zone')D.zone(+p);else if(k==='party'){D.party(p);const m=JSON.parse(p).find(x=>x.name===me);if(m)D.player(me,m.job)}else if(k==='combat')D.combat(p==='1');else D.line(p,t);
 await drain()}
 fs.writeFileSync(out,res.join('\n'));const logs=vm.runInContext('__log',ctx);console.log(me,res.length,'callouts',new Set(res.map(x=>x.split('\t')[3])).size,'different triggers; errors:',[...new Set(logs)].slice(0,4).join(' ; ')||'none',D.info().slice(0,160))})();
