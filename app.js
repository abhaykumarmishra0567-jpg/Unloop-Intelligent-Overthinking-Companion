const $ = id => document.getElementById(id)
const main = document.querySelector('main')
const escapeText = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn = (name,fn,primary=false) => `<button class="${primary?'primary':''}" onclick="${fn}">${name}</button>`
const field = (name,id,type='text',value='') => `<label>${name}<input type="${type}" id="${id}" maxlength="500" value="${escapeText(value)}"></label>`
const note = (name,id) => `<label>${name}<textarea id="${id}" maxlength="1600"></textarea></label>`
const tools = [
 ['≋','Quick calm','Ground yourself or follow a breathing guide.','calm()'],
 ['◎','Thought check','Separate what happened from what you fear.','reflect()'],
 ['◷','Worry parking','Set a time to revisit a non-urgent worry.','park()'],
 ['⇄','Decision lab','Compare two choices using your priorities.','decision()'],
 ['☾','Night reset','Leave one small step for tomorrow.','night()'],
 ['▤','My space','Review saved plans and recurring themes.','historyView()']
]
let timer, draft, records=[], db
function reset(){
 clearInterval(timer)
 draft={}
 window.scrollTo(0,0)
}
function home(){
 reset()
 main.innerHTML=`<section class="hero"><h1>What’s on your mind?</h1>
 <p>Take a moment to talk it through, find a small next step, or just breathe.</p>
 ${btn('Start a guided chat &nbsp; →','chat()',true)}</section>
 <h2>What would help right now?</h2><div class="grid">${tools.map(([icon,title,desc,fn])=>`<button class="tile" onclick="${fn}"><i aria-hidden="true">${icon}</i><b>${title}</b><small>${desc}</small></button>`).join('')}</div>`
}
function page(title,html){
 clearInterval(timer)
 main.innerHTML=`<article><button class="back" onclick="home()">← Home</button><h2>${title}</h2>${html}</article>`
 main.focus()
 window.scrollTo(0,0)
}
function support(){
 reset()
 page('Support & privacy',`<p>If you’re in immediate danger or might hurt yourself or someone else, contact local emergency services now. If possible, get near someone you trust and ask them to stay with you.</p>
 <p>If worries interfere with everyday life, a qualified mental health professional can help. Unloop provides self-guided exercises. Nobody monitors this chat or contacts help for you.</p>
 <h3>What stays on this device?</h3><p>Chat uses scripted prompts and keyword matching. Messages stay in this page’s memory. Leaving a tool discards its visible conversation. Home clears the current draft. Saving is optional and stores the displayed record in this browser, without encryption. Other people using this profile and scripts on the same web origin could access saved records. Avoid saving sensitive details on shared devices.</p>
 <p>You can remove entries in My space. Clearing browser data may erase them. Exports are separate files you manage. Your host receives ordinary page requests. Unloop sends no entries to a server.</p>
 <a href="https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/self-help-cbt-techniques/tackling-your-worries/" target="_blank" rel="noreferrer">NHS worry guidance</a> · <a href="https://www.who.int/publications/i/item/9789240003927" target="_blank" rel="noreferrer">WHO stress guide</a>`)
}
const patterns=[
 [/always|never|everyone|nothing|every time/i,'Generalizing','Can you think of one exception?'],
 [/hate|ignoring|judg|reply|replied|care about|upset with/i,'Guessing another person’s thoughts','What did you observe directly? What is still unknown?'],
 [/ruin|disaster|worst|terrible|fail/i,'Expecting the worst','What other outcome is possible, even if things go imperfectly?'],
 [/should have|replay|yesterday|regret/i,'Replaying the past','Is there a repair you want to make, or a lesson you can take?'],
 [/perfect|mistake/i,'Perfectionism','What would be good enough for today?'],
 [/my fault|blame myself/i,'Self-blame','What else contributed to this situation?'],
 [/better than me|behind everyone/i,'Comparison','What matters to you personally here?'],
 [/check again|are you sure/i,'Looking for certainty','Has anything changed since you last checked?'],
 [/what if|might|tomorrow|future/i,'Future worry','What small part is within reach today?']
]
function match(s){return patterns.find(([r])=>r.test(s))||[null,'Open reflection','What do you know for sure so far?']}
function chat(){
 reset()
 page('Talk it through',`<small>Guided prompts · No live responder · Chat is never saved</small>
 <div id="log" role="log"></div><div class="row" id="choices"></div>
 <form id="send">${note('Your message','message')}<div class="row">${'<button class="primary">Send ↑</button>'}</div></form>
 <p>${btn('End chat','home()')} ${btn('I need urgent support','support()')}</p>`)
 let stage=0
 function say(text,mine=false){
  const b=document.createElement('div')
  b.className=mine?'bubble mine':'bubble'
  b.textContent=text
  $('log').append(b)
  $('log').scrollTop=$('log').scrollHeight
 }
 function choices(items){
  $('choices').replaceChildren()
  for(const [label,action] of items){
   const b=document.createElement('button')
   b.textContent=label
   b.onclick=()=>{say(label,true);action()}
   $('choices').append(b)
  }
 }
 function route(){
  stage=2
  say('Is there something practical you can do about this? It’s okay to leave some questions open.')
  choices([['Yes, now',()=>plan(false)],['Later',()=>plan(true)],['Outside my control',pause],['I’m unsure',pause]])
 }
 function plan(later){
  stage=3
  choices([['Skip and pause',pause]])
  say(later?'When would you like to come back to this, and what would you try first?':'What’s one small thing you could do in the next few minutes?')
 }
 function pause(){
  say('You can leave this unfinished. Feel the surface supporting you and notice one sound nearby. What would you like to return to?')
  finish()
 }
 function finish(){
  $('send').hidden=true
  choices([['Ground myself',()=>calm()],['Start fresh',chat],['Finish',home]])
 }
 function respond(s){
  if(!s.trim())return
  say(s,true)
  $('message').value=''
  if(/suicid|hurt (myself|someone)|kill (myself|someone)|end my life|want to die|unsafe|self.harm|immediate danger|don.t want to live/i.test(s)){
   say('I’m sorry you’re facing this. If you may be in danger, contact local emergency services now and reach out to someone nearby who can stay with you. This chat cannot provide emergency help.')
   finish()
   choices([['Support options',support],['Exit',home]])
   return
  }
  if(stage===0){
   stage=1
   say('Thank you for putting that into words. '+match(s)[2])
   choices([['Skip this question',route],['Just help me pause',pause]])
  }else if(stage===1)route()
  else if(stage===2){
   if(/later|tomorrow/i.test(s))plan(true)
   else if(/^(yes|now|i can)/i.test(s))plan(false)
   else pause()
  }else{
   say('That’s a place to start. You can try that step and come back if something changes.')
   finish()
  }
 }
 say('What keeps coming back to mind? A few words are enough. You can also choose a starting point.')
 choices(['What if I fail?','I keep replaying a conversation','They haven’t replied'].map(s=>[s,()=>respond(s)]).concat([['I just need a pause',pause]]))
 $('send').onsubmit=e=>{e.preventDefault();respond($('message').value)}
 $('message').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();respond(e.target.value)}}
}
function calm(i=0){
 const steps=['5 things you can see','4 things you can feel','3 sounds you can hear','2 scents you notice','1 taste you notice']
 page('Quick calm',`<div class="row">${btn('Grounding','calm()')}${btn('Breathing','breathe()')}</div>
 <div class="center"><div class="orb"></div><small>Step ${i+1} of 5</small><h2>${steps[i]}</h2>
 <p>Notice what’s around you. Skip any sense that doesn’t work for you.</p>
 ${btn(i===4?'Finish':'Next or skip',i===4?'home()':'calm('+(i+1)+')',true)}</div>`)
}
function breathe(){
 page('A quiet minute',`<div class="center"><div class="orb" id="orb"></div><h2 id="cue" aria-live="polite"></h2>
 <p>Follow only if comfortable. Breathe naturally and stop if you feel uncomfortable.</p>${btn('Stop','calm()')}</div>`)
 let n=0
 function tick(){
  $('cue').textContent=n%2?'Breathe out gently':'Breathe in gently'
  $('orb').style.transform=n%2?'scale(1)':'scale(1.35)'
  n++
 }
 requestAnimationFrame(()=>{if($('orb'))tick()})
 timer=setInterval(()=>n>=14?home():tick(),4000)
}
function reflect(){
 reset()
 page('Thought check',`${note('What keeps coming back?','thought')}
 <label>Theme<select id="category">${['Personal','Study','Work','Relationships','Family','Other'].map(v=>'<option>'+v+'</option>').join('')}</select></label>
 ${btn('Look closer','analyze()',true)}`)
}
function analyze(){
 const text=$('thought').value.trim()
 if(!text)return $('thought').focus()
 draft={text,theme:$('category').value}
 const [,label,prompt]=match(text)
 const prior=similar(text)
 page('What do you know?',`<div class="box">${escapeText(text)}</div>
 ${prior?`<details><summary>Similar words in a saved entry</summary><p>${escapeText(prior.text)}</p><p>${escapeText(prior.plan)}</p>Has anything changed?</details>`:''}
 ${field('Possible pattern · edit or clear','pattern','text',label)}
 <p>${prompt}</p>${field('What happened?','fact')}${field('What am I assuming?','guess')}${field('A balanced way to put it','balanced')}
 <h3>Circle of control</h3>${field('I can choose','control')}${field('I can influence','influence')}${field('I cannot control','outside')}
 <p>Is there a practical step you can take?</p><div class="row">${btn('Now','nextStep(0)',true)}${btn('Later','nextStep(1)')}${btn('No action right now','nextStep(2)')}</div>`)
}
function nextStep(i){
 for(const key of ['pattern','fact','guess','balanced','control','influence','outside'])draft[key]=$(key).value
 if(i===2)return summary({...draft,plan:'Leave this open for now.'})
 park(draft.text,i===1)
}
function park(text='',later=true){
 if(!text)reset()
 page(later?'Worry parking':'One small step',`<p>For everyday concerns only. Deal with urgent needs now.</p>
 ${field('Concern','concern','text',text)}${field('First step','action')}
 ${later?field('Review in My space (local time)','due','datetime-local')+'<p>Open My space to review. No background alerts are sent.</p>':''}
 ${btn('Review plan','review()',true)}`)
 if($('due'))$('due').required=true
}
function review(){
 if($('due')&&!$('due').reportValidity())return
 if($('due')&&Date.parse($('due').value)<=Date.now()){
  alert('Choose a future time.')
  return
 }
 if(!$('concern').value.trim()&&!$('action').value.trim())return $('concern').focus()
 summary({...draft,text:$('concern').value,plan:$('action').value||'Review this concern',due:$('due')?.value||''})
}
function night(){
 reset()
 document.body.classList.add('night')
 page('Leave it for tomorrow',`${note('Anything to put down for tonight?','concern')}${field('One step for tomorrow','action')}${btn('Review','review()',true)} ${btn('Just breathe','breathe()')}`)
}
function summary(item){
 draft={}
 const labels={text:'Concern',theme:'Theme',pattern:'Pattern',fact:'Observation',guess:'Assumption',balanced:'Perspective',control:'Control',influence:'Influence',outside:'Outside my control',plan:'Next step',due:'Review'}
 page('Your plan',Object.entries(item).filter(([,v])=>v).map(([k,v])=>`<small>${labels[k]}</small><p>${escapeText(v)}</p>`).join('')+
 '<p>Saving keeps these details in this browser without encryption.</p><div class="row"><button class="primary" id="save">Save on device</button>'+btn('Finish without saving','home()')+'</div>')
 $('save').onclick=()=>write('add',{...item,id:Date.now(),theme:item.theme||'Personal'})
}
function similar(text){
 const words=s=>s.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(w=>w.length>2&&!['the','and','for','that','what','this','have','are','was','with','about'].includes(w))||[]
 const docs=[text,...records.map(r=>r.text)].map(words)
 const df=new Map()
 for(const d of docs)for(const w of new Set(d))df.set(w,(df.get(w)||0)+1)
 const vectors=docs.map(d=>{
  const v=new Map()
  for(const w of d)v.set(w,(v.get(w)||0)+1+Math.log((1+docs.length)/(1+df.get(w))))
  const norm=Math.hypot(...v.values())||1
  return new Map([...v].map(([w,x])=>[w,x/norm]))
 })
 let best=.42, result
 vectors.slice(1).forEach((v,i)=>{
  let score=0
  for(const [w,x] of v)score+=x*(vectors[0].get(w)||0)
  if(score>best){best=score;result=records[i]}
 })
 return result
}
function decision(){
 page('Decision lab',`<p>Compare two everyday choices. Rate each option from 0 to 10 and set how much each factor matters to you.</p>
 ${field('Option A','a','text','Option A')}${field('Option B','b','text','Option B')}
 <div id="criteria"></div>${btn('Add factor','factor()')}<div class="box" id="scores" aria-live="polite"></div>`)
 for(const v of ['Interest','Time available','Long-term value'])factor(v)
 $('a').oninput=$('b').oninput=score
}
function factor(v=''){
 const el=document.createElement('div')
 el.className='box'
 el.innerHTML=`<input aria-label="Factor" placeholder="Factor" value="${v}">`+
 ['Weight','A','B'].map(name=>`<label>${name} <output>5</output><input type="range" min="0" max="10" value="5"></label>`).join('')+btn('Remove','this.parentElement.remove();score()')
 el.oninput=score
 $('criteria').append(el)
 score()
}
function score(){
 let w=0,a=0,b=0
 for(const row of $('criteria').children){
  const [weight,x,y]=[...row.querySelectorAll('[type=range]')].map(el=>Number(el.previousElementSibling.value=el.value))
  w+=weight;a+=weight*x;b+=weight*y
 }
 $('scores').textContent=w?[$('a').value+'  '+(a/w).toFixed(2)+'/10',$('b').value+'  '+(b/w).toFixed(2)+'/10','Weighted averages reflect your ratings. You decide.'].join('\n'):'Choose at least one positive weight.'
}
function historyView(){
 reset()
 const counts=new Map()
 for(const r of records)counts.set(r.theme,(counts.get(r.theme)||0)+1)
 page('My space',`<p>${records.length?Array.from(counts,([key,n])=>escapeText(key)+' · '+n).join('  /  '):'No saved plans yet. Only entries you choose to save appear here.'}</p>
 ${records.map((r,i)=>`<section class="box"><small>${new Date(r.id).toLocaleDateString()} · ${escapeText(r.theme)}</small><h3>${escapeText(r.text)}</h3>${escapeText(r.plan)}<p>${r.due?(Date.parse(r.due)<=Date.now()?'Ready for review · ':'Review · ')+new Date(r.due).toLocaleString():''}</p><details><summary>Details</summary>${['pattern','fact','guess','balanced','control','influence','outside'].filter(k=>r[k]).map(k=>'<p>'+k+' — '+escapeText(r[k])+'</p>').join('')}</details><p>${btn('Review for 10 minutes','startReview('+i+')')} ${btn('Delete','removeOne('+i+')')}</p></section>`).join('')}
 ${records.length?btn('Export JSON','download()')+' '+btn('Delete all','erase()'):btn('Create a plan','park()')}`)
}
function startReview(i){
 const r=records[i]
 page('Review your plan',`<h3 id="time">10:00</h3><div class="box">${escapeText(r.text)}\n${escapeText(r.plan)}</div><p>Does this still need your attention? Stop whenever you’re ready.</p>${btn('Finish','historyView()')} ${btn('Remove plan','removeOne('+i+')')}`)
 const end=Date.now()+600000
 timer=setInterval(()=>{
  const t=Math.ceil((end-Date.now())/1000)
  if(t<=0)return historyView()
  $('time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 },500)
}
function removeOne(i){if(confirm('Delete this entry?'))write('delete',records[i].id)}
function erase(){if(confirm('Permanently delete all saved plans?'))write('clear')}
function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(records,null,2)],{type:'application/json'}))
 a.download='Unloop-plans.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function write(method,data){
 if(!db)return alert('Storage unavailable. This plan has not been saved.')
 const tx=db.transaction('plans','readwrite')
 const store=tx.objectStore('plans')
 if(method==='clear')store.clear()
 else store[method](data)
 tx.onabort=()=>alert('Could not update local storage.')
 tx.oncomplete=()=>load(true)
}
function load(show){
 const q=db.transaction('plans').objectStore('plans').getAll()
 q.onsuccess=()=>{records=q.result.reverse();if(show)historyView()}
}
home()
try{
 const req=indexedDB.open('unloop-plans',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('plans',{keyPath:'id'})
 req.onsuccess=()=>{db=req.result;load(false)}
}catch{}
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
