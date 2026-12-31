const {readFileSync,existsSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=readFileSync(join(__dirname,existsSync(join(__dirname,'SignalDesk.html'))?'SignalDesk.html':'index.html'),'utf8');
const script=html.split('<script>')[1].split('</script>')[0];
let downloads=[],store=new Map(),listeners={};
class Element{
 constructor(){this.dataset={};this.innerHTML='';this.textContent='';this.value='';this.open=false;this.listeners={};this.classList={add(){},remove(){},toggle(){}}}
 addEventListener(type,fn){this.listeners[type]=fn}
 setAttribute(){}
 querySelector(){return {focus(){}}}
 showModal(){this.open=true}
 close(){this.open=false}
 click(){}
 focus(){}
 select(){}
 appendChild(){}
 remove(){}
}
let elements=new Map();const get=(id)=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
const doc={getElementById:get,querySelectorAll(){return[]},addEventListener(t,fn){listeners[t]=fn},createElement(){return new Element()},body:new Element()};
class FD{constructor(el){this.el=el}*[Symbol.iterator](){yield* Object.entries(this.el.formData||{})}}
const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console,FormData:FD,Blob,URL:class extends URL{static createObjectURL(blob){downloads.push(blob);return "blob:mock"} static revokeObjectURL(){}},setTimeout:()=>1,clearTimeout:()=>{},navigator:{clipboard:{writeText:async t=>ctx.clipboard=t}},crypto:require('node:crypto').webcrypto});
vm.runInContext(script,ctx);
const run=s=>vm.runInContext(s,ctx);
const val=s=>JSON.parse(JSON.stringify(run(s)));
const event=(target,extra={})=>({target,preventDefault(){},...extra});
const click=(data)=>listeners.click(event({closest(){return {dataset:data}}}));
(async()=>{
 assert.equal(run('targets().length'),6);
 assert.equal(run('dueTargets().length'),2);
 assert.match(get('content').innerHTML,/Campaign command center/);
 run('go("targets");filter="northstar";renderTargetRows()');
 assert.match(get('targetTable').innerHTML,/Northstar Health/);
 assert.doesNotMatch(get('targetTable').innerHTML,/Meridian Capital/);
 run('filter="";stageFilter="Engaged";renderTargetRows()');
 assert.match(get('targetTable').innerHTML,/Northstar Health/);
 assert.doesNotMatch(get('targetTable').innerHTML,/Atlas Freight/);
 run('detail("d01")');
 assert.match(get('detailBody').innerHTML,/Jordan Ellis/);
 listeners.change(event({id:'detailStage',dataset:{id:'d01'},value:'Qualified'}));
 assert.equal(run('getTarget("d01").stage'),'Qualified');
 await click({action:'compose',id:'d01'});
 assert.equal(run('studioTarget'),'d01');
 assert.match(run('lastOutput'),/Northstar Health/);
 await click({action:'channel',channel:'call'});
 assert.match(run('lastOutput'),/Permission-based opener/);
 get('draftOutput').value='Test draft';
 await click({action:'copy'});
 assert.equal(ctx.clipboard,'Test draft');
 run('go("lab")');
 await click({action:'answer',choice:'0'});
 assert.match(get('content').innerHTML,/Strong response/);
 await click({action:'next-scenario'});
 await click({action:'answer',choice:'0'});
 assert.match(get('content').innerHTML,/Consider a more consultative response/);
 run('setMode("career")');
 assert.equal(run('targets().length'),0);
 run('openEdit()');
 get('targetForm').formData={company:'Test Security Co',industry:'Cybersecurity',role:'SDR',contact:'Example Recruiter',website:'https://example.com/job',size:'101–200',priority:'High',stage:'Applied',score:'84',pain:'Strong fit',next:'2026-12-31',action:'Follow up',notes:'Example note'};
 get('targetForm').listeners.submit(event(get('targetForm')));
 assert.equal(run('targets().length'),1);
 assert.equal(run('targets()[0].company'),'Test Security Co');
 assert.equal(run('targets()[0].score'),84);
 const targetId=run('targets()[0].id');
 run('openActivity(targets()[0].id)');
 get('activityForm').formData={type:'Email',date:'2026-12-30',note:'Manually reviewed email',stage:'Outreach sent',next:'2027-01-02',action:'Check reply'};
 get('activityForm').listeners.submit(event(get('activityForm')));
 assert.equal(run('targets()[0].activities.length'),1);
 assert.equal(run('targets()[0].stage'),'Outreach sent');
 run('go("pipeline")');
 assert.match(get('content').innerHTML,/Test Security Co/);
 listeners.drop(event({closest(){return {dataset:{stage:'Responded'}}}},{dataTransfer:{getData(){return targetId}}}));
 assert.equal(run('targets()[0].stage'),'Responded');
 assert.equal(JSON.parse(store.get('signaldesk.v1')).career.targets.length,1);
 assert.equal(JSON.parse(store.get('signaldesk.v1')).demo.targets.length,6);
 run('exportCSV();backup()');
 assert.match(await downloads[0].text(),/Test Security Co/);
 const backup=JSON.parse(await downloads[1].text());
 assert.equal(backup.workspace,'career');
 assert.equal(backup.targets[0].activities.length,1);
 run('reset()');get('confirmAction').listeners.click();
 assert.equal(run('targets().length'),0);
 const importer=get('importFile').listeners.change;
 await importer({target:{files:[{size:1000,text:async()=>JSON.stringify(backup)}],value:''}});
 get('confirmAction').listeners.click();
 assert.equal(run('targets().length'),1);
 assert.equal(run('targets()[0].stage'),'Responded');
 assert.equal(run('targets()[0].activities.length'),1);
 run('setMode("demo")');
 assert.equal(run('targets().length'),6);
 assert.equal(run('state.career.targets.length'),1);
 assert.equal(run('safeUrl("javascript:alert(1)")'),'');
 assert.equal(run('csvCell("=1+1")'),'"\'=1+1"');
 assert.equal(run('esc("<img onerror=x>")'),'&lt;img onerror=x&gt;');
 assert(!/https?:\/\/[^\s]+\.js/.test(html),'External script found');
 assert(html.includes('@media(max-width:760px)'));
 console.log('PASS: JS syntax and execution; demo dashboard, filtering, stage editing, outreach draft/copy, objections, career CRUD and activity, drag/drop stage handler, persistence, workspace isolation, CSV/JSON backup/restore, escaping and URL validation.');
})().catch(e=>{console.error(e);process.exitCode=1});
