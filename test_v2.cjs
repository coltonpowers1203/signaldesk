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
 insertAdjacentHTML(_,html){this.innerHTML+=html}
 showModal(){this.open=true}
 close(){this.open=false}
 click(){}
 focus(){}
 select(){}
 appendChild(){}
 remove(){}
}
let elements=new Map();const get=(id)=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
const doc={getElementById:get,querySelector(){return get('nav')},querySelectorAll(){return[]},addEventListener(t,fn){(listeners[t]??=[]).push(fn)},createElement(){return new Element()},body:new Element()};
class FD{constructor(el){this.el=el}*[Symbol.iterator](){yield* Object.entries(this.el.formData||{})}}
const ctx=vm.createContext({document:doc,window:{scrollTo(){}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},console,FormData:FD,Blob,URL:class extends URL{static createObjectURL(blob){downloads.push(blob);return "blob:mock"} static revokeObjectURL(){}},setTimeout:()=>1,clearTimeout:()=>{},navigator:{clipboard:{writeText:async t=>ctx.clipboard=t}},crypto:require('node:crypto').webcrypto});
vm.runInContext(script,ctx);
const run=s=>vm.runInContext(s,ctx);
const val=s=>JSON.parse(JSON.stringify(run(s)));
const event=(target,extra={})=>({target,preventDefault(){},...extra});
const click=async(data)=>{for(const fn of listeners.click)await fn(event({closest(){return {dataset:data}}}))};

(async()=>{
assert.equal(run('state.demo.targets.length'),6);
assert.equal(run('state.career.targets.length'),10);
for(const mode of ['demo','career']){
 run('setMode('+JSON.stringify(mode)+')');
 const pages=val('v2pages[state.mode]');
 for(const p of pages){run('go('+JSON.stringify(p)+')');assert.match(get('content').innerHTML,/<h1>/,p)}
}
run('go("tasks");v2sequence(targets()[0])');
assert.equal(run('targets()[0].tasks.length'),5);
const x=run('targets()[0].id'), t=run('targets()[0].tasks[0].id');
await click({action:'v2-toggle-task',id:x,item:t});
assert.equal(run('targets()[0].tasks.filter(t=>t.done).length'),1);
run('go("interview");v2prompts(targets()[0])');
assert.equal(run('targets()[0].prep.length'),6);
run('detail(targets()[0].id)');
assert.match(get('detailBody').innerHTML,/Potential contact; verify requisition owner/);
assert.equal(run('v2merge(v2seed)'),0);
assert.equal(run('state.career.targets.length'),10);
assert.equal(run("v2csvParse("+JSON.stringify(["company,role,notes",'Test,SDR,"Quoted, note"'].join(String.fromCharCode(10)))+")[0].notes"),"Quoted, note");
assert.equal(run('v2importRows({targets:targets()})[0].tasks.length'),5);
assert.equal(run('JSON.parse(localStorage.getItem(DB)).career.targets.length'),10);
run('setMode("demo");v2sequence(targets()[0])');
assert.equal(run('state.demo.targets[0].tasks.length'),5);
assert.equal(run('state.career.targets[0].tasks.length'),5);
console.log('PASS: all 19 pages, career seed + deduplication, contacts, sequence completion, prep, CSV parsing, backup validation, persistence and workspace isolation.');
})().catch(e=>{console.error(e);process.exitCode=1});
