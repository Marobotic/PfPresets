// log -> replay events: "<ms>\t<kind>\t<payload>"
const fs=require('fs');const [,,inp,out]=process.argv;
const names={},o=[];let party=[],last='',combat='0',n=0,job0=null;
const emitParty=t=>{const l=party.map(id=>({id,name:(names[id]||{}).name||'',worldId:(names[id]||{}).world||0,job:(names[id]||{}).job||0,inParty:true}));const j=JSON.stringify(l);if(j!==last&&l.length&&l.every(p=>p.name)){last=j;o.push(`${t}\tparty\t${j}`)}};
for(const L of fs.readFileSync(inp,'utf8').split('\n')){if(!L)continue;const f=L.replace(/\r$/,'').split('|');const t=Date.parse(f[1]);if(isNaN(t))continue;
 if(f[0]==='01'){o.push(`${t}\tzone\t${parseInt(f[2],16)}`);continue}
 if(f[0]==='02')continue;
 if(f[0]==='03'&&f[2].startsWith('10')){names[f[2]]={name:f[3],job:parseInt(f[4],16),world:parseInt(f[7],16)};emitParty(t)}
 if(f[0]==='11'){party=f.slice(3,3+ +f[2]).filter(x=>x.length===8);emitParty(t)}
 if(f[0]==='12'&&!job0)job0=+f[2];
 if(f[0]==='260'&&f[3]!==combat){combat=f[3];o.push(`${t}\tcombat\t${combat}`)}
 o.push(`${t}\tline\t${L.replace(/\r$/,'')}`);n++}
fs.writeFileSync(out,o.join('\n'));console.log(out,n,'lines; own job',job0,[...new Set(o.filter(x=>x.includes('\tparty\t')).flatMap(x=>JSON.parse(x.split('\t')[2]).map(p=>p.name+':'+p.job)))].join(', '));
