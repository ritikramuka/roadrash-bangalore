import fs from 'node:fs'; const H={'User-Agent':'webgame-dev/0.1'},R='https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/';
const t=JSON.parse(fs.readFileSync('recon/rb.json')).tree.map(x=>x.path);
const who=['Male_Adult_07','Male_Adult_08','Male_Adult_11','Male_Adult_13','Male_Adult_15','Male_Adult_20','Business_Male_06','Female_Adult_08','Female_Adult_14','Female_Adult_03','Police_Male_05','Delivery_Male_01'];
const J=[];for(const w of who)for(const p of t)if(p.startsWith('Assets/Avatars/')&&p.includes('/'+w+'/')&&(p.endsWith(w+'.fbx')||/(body_color|head_color|opacity_color)\.tga$/.test(p)))J.push([R+encodeURI(p),`rb/${w}__${p.split('/').pop()}`]);
for(const p of t)if(p.includes('Assets/Animals/Cow_Brown_01')&&/(fbx|color\.tga)$/.test(p))J.push([R+encodeURI(p),'rb/Cow__'+p.split('/').pop()]);
const an=t.filter(p=>/nimation/.test(p)&&p.endsWith('.fbx')); console.log(an.filter(p=>/walk|run_|jog|gestic_throw|jump/i.test(p)).map(p=>p.split('/').slice(-2).join('/')).slice(0,60).join(' ; '));
fs.writeFileSync('recon/anims.json',JSON.stringify(an)); for(const k of ['m_sit_chair_idle_neutral_01.max.fbx']){const p=an.find(p=>p.endsWith('/'+k));if(p)J.push([R+encodeURI(p),'rb/'+k])}
for(const f of ['Facade018A','Facade019A','Facade020A','Facade018B','Facade020B'])J.push([`https://ambientcg.com/get?file=${f}_1K-JPG.zip`,`fac/${f}.zip`]);
for(const m of ['jacaranda_tree','island_tree_01','island_tree_02','tree_small_02','island_tree_03'])J.push(['https://api.polyhaven.com/files/'+m,`tree/${m}.json`]);
let k=0,b=0;const T=Date.now();const w=async()=>{while(k<J.length&&Date.now()-T<95000){const [u,f]=J[k++];if(fs.existsSync(f))continue;try{const r=await fetch(u,{headers:H,signal:AbortSignal.timeout(60000)});if(!r.ok){console.log(r.status,f);continue}const d=Buffer.from(await r.arrayBuffer());b+=d.length;fs.writeFileSync(f,d)}catch(e){console.log(f,e.message)}}};
await Promise.all(Array.from({length:8},w));console.log(J.length,'jobs',J.filter(j=>!fs.existsSync(j[1])).length,'missing',(b/1e6|0)+'MB',(Date.now()-T)/1000|0,'s');
