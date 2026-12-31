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
 run('setMode("career");go("studio")');
 assert.equal(run('targets().length'),40);
 const total=run('careerChannels.reduce((n,c)=>n+careerVariants(targets()[0],targets()[0].contacts[0],c[0]).length,0)');
 assert.equal(total,46);
 for(const t of val('targets()')){
  for(const [channel] of val('careerChannels')){
   const variants=val('careerVariants('+JSON.stringify(t)+','+JSON.stringify(t.contacts[0]||null)+','+JSON.stringify(channel)+')');
   assert(variants.length>=6);
   assert.equal(new Set(variants.map(v=>v.text)).size,variants.length);
   assert(variants.every(v=>v.text.includes(t.company)));
   if(channel==='connection')assert(variants.every(v=>v.text.length<=200),t.company);
   if(channel==='email'||channel==='followup')assert(variants.every(v=>v.text.split(/\s+/).length<=95),t.company+' '+channel);
   if(channel==='linkedin')assert(variants.every(v=>v.text.split(/\s+/).length<=65),t.company+' '+channel);
   if(channel==='voicemail')assert(variants.every(v=>v.text.split(/\s+/).length<=55),t.company+' '+channel);
   assert(variants.every(v=>!v.text.includes('undefined')));
  }
 }
 assert.match(get('content').innerHTML,/Option 1 of 8/);
 assert.match(run('lastOutput'),/Hi Adam,/);
 await click({action:'career-next'});assert.match(get('content').innerHTML,/Option 2 of 8/);assert.match(run('lastOutput'),/identify suspicious email and identity-related threats/i);
 await click({action:'career-prev'});assert.match(get('content').innerHTML,/Option 1 of 8/);
 await click({action:'career-prev'});assert.match(get('content').innerHTML,/Option 8 of 8/);
 await click({action:'career-next'});
 get('draftOutput').value='My personalized draft';
 for(const fn of listeners.input)fn(event({id:'draftOutput',value:'My personalized draft'}));
 assert.equal(run('careerCurrentDraft().text'),'My personalized draft');
 await click({action:'career-favorite'});
 assert.equal(run('careerCurrentDraft().record.star'),'yes');
 await click({action:'career-next'});assert.notEqual(run('careerCurrentDraft().text'),'My personalized draft');
 await click({action:'career-prev'});assert.equal(run('careerCurrentDraft().text'),'My personalized draft');
 await click({action:'channel',channel:'connection'});assert.match(get('content').innerHTML,/Option 1 of 6/);
 assert.equal(run('careerCurrentDraft().text.includes("Hi Adam")'),true);
 for(const fn of listeners.change)fn(event({id:'careerContact',value:'generic'}));
 assert.equal(run('careerCurrentDraft().text.includes("Hi Adam")'),false);
 get('draftOutput').value='Neutral custom draft';
 for(const fn of listeners.input)fn(event({id:'draftOutput',value:'Neutral custom draft'}));
 assert.equal(run('careerCurrentDraft().text'),'Neutral custom draft');
 await click({action:'career-reset'});assert.notEqual(run('careerCurrentDraft().text'),'Neutral custom draft');
 const savedKey=run('targets()[0].outreachDrafts.find(r=>r.star==="yes").key');
 await click({action:'career-open-saved',key:savedKey});
 assert.equal(run('careerCurrentDraft().text'),'My personalized draft');
 get('draftOutput').value='My personalized draft';await click({action:'copy'});assert.equal(ctx.clipboard,'My personalized draft');
 run('state=read();v2state();go("studio")');
 assert.equal(run('careerCurrentDraft().text'),'My personalized draft');
 assert.equal(run('v2importRows({targets:targets()})[0].outreachDrafts.find(r=>r.star==="yes").text'),'My personalized draft');
 run('studioTarget=targets()[1].id;render()');
 assert.notEqual(run('careerCurrentDraft().text'),'My personalized draft');
 assert.match(run('careerCurrentDraft().text'),/SpyCloud/);
 run('setMode("demo");go("studio")');
 assert.doesNotMatch(get('content').innerHTML,/careerVariantCount/);
 assert.match(get('content').innerHTML,/Simulation/);
 console.log('PASS: 46 variants, 40 companies, unique per channel, connection length, recipient switching, cyclic navigation, edit persistence, favorite reopen, reset, copying, backup and isolation.');
})().catch(e=>{console.error(e);process.exitCode=1});
