const $=id=>document.getElementById(id),types=['g','m'],limit={g:240,m:85},titles={g:'班主任',m:'數學科'}
const bank=[
['有禮貌','有禮|polite','is polite'],
['友善','friendly','is friendly'],
['熱心助人','幫老師|幫同學|樂於助人|helpful','willingly helps others'],
['文靜','好靜|quiet','is quiet in class'],
['活躍','^active$|energetic','is energetic'],
['盡責','負責|responsible','takes responsibilities seriously'],
['勤奮','努力學習|hardworking','works diligently'],
['班長','monitor','serves as class monitor'],
['積極參與','積極發言|participates','participates actively in lessons'],
['有進步','進步咗|improved','has shown improvement'],
['欠自信','缺乏信心|shy','build confidence by sharing ideas in class',1],
['容易分心','分心|唔專心|distracted','stay focused during lessons',1],
['多言','講嘢|多嘴|talkative','avoid talking while others are speaking',1],
['欠交功課','欠交|唔交|唔肯做功課|missing homework','submit homework on time',1],
['欠自律','唔聽指示|不守紀律|discipline','follow instructions consistently',1],
['衝動','控制唔到情緒|impulsive','pause and think before responding',1],
['講粗口','粗口|swearing','use respectful language',1],
['被動','唔出聲|passive','take a more active part in lessons',1],
['理解快','quick learner|理解力強','grasps concepts quickly',2],
['基礎穩固','基礎好|strong foundation','has a sound grasp of the basics',2],
['計算準確','accurate calculations','calculates accurately',2],
['肯練習','肯做|practises regularly','practises regularly',2],
['粗心','大意|careless','check calculations carefully',3],
['基礎弱','弱底|weak foundation','revise basic concepts',3],
['計算弱','計數弱|weak arithmetic','practise arithmetic',3],
['缺乏練習','少練習|more practice','practise more regularly',3],
['欠步驟','唔寫步驟|show working','show all working clearly',3],
['應用題弱','文字題|word problems','practise word problems',3]]
let rows=[],books={},pos=0,demo=false,key=''
const current=()=>rows[pos],active=t=>demo||!!books[t]
function blank(r){return {...r,notes:'',tags:[],g:'',m:'',locks:{},ok:false,turn:0}}
function choices(r){
 let tags=new Set(r.tags),unknown=[]
 for(let part of r.notes.split(/[，,。；;、\n]|但係?|而且/).map(s=>s.trim()).filter(Boolean)){
  let found=false
  if(!/唔係|不太|唔多|唔肯幫|不肯幫|唔活躍|唔友善|不友善|無禮|冇禮|不負責|irresponsible|impolite|inactive|並非|沒有|冇|唔再|不再|唔粗心|不粗心|不夠|not\b|isn't|唔努力|不努力/i.test(part))
   bank.forEach(([tag,re],i)=>{if(new RegExp(tag+'|'+re,'i').test(part)){tags.add(i);found=true}})
  if(!found)unknown.push(part)
 }
 return {tags:[...tags],unknown}
}
function join(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1)}
function generate(r,t){
 let {tags}=choices(r),start=t==='g'?0:2,p=r.sex==='F'?'She':r.sex==='M'?'He':'The student'
 let [a,b]=[start,start+1].map(k=>tags.filter(i=>(bank[i][3]||0)===k).map(i=>bank[i][2]))
 if(!a.length&&!b.length)return ''
 const alt=r.turn%2
 function phrase(){
  if(t==='m')return p+' '+(a.length?join(a):'')+(a.length&&b.length?' but ':'')+(b.length?(alt?'could ':'should ')+join(b):'')+'.'
  return [(a.length?p+' '+join(a)+'.':''),(b.length?p+(alt?' should ':' is encouraged to ')+join(b)+'.':'')].filter(Boolean).join(' ')
 }
 while(phrase().length>limit[t]){
  if(a.length>1)a.pop();else if(b.length>1)b.pop();else if(a.length)a.pop();else return ''
 }
 return phrase()
}
function save(){
 try{sessionStorage.setItem(key,JSON.stringify(rows.map(({name,sex,i,...rest})=>rest)));$('save').textContent='本分頁已暫存'}catch{$('save').textContent='無法暫存，請下載'}
}
function roster(){
 const n=rows.filter(r=>r.ok).length
 $('bar').max=rows.length;$('bar').value=n;$('status').textContent=n+' / '+rows.length+' 已核對'
 $('list').replaceChildren()
 rows.forEach((r,i)=>{
  if(!(r.id+' '+r.name).toLowerCase().includes($('search').value.toLowerCase()))return
  let btn=document.createElement('button'),b=document.createElement('b')
  btn.className=i===pos?'on':'';b.textContent=r.name;btn.append(r.id,b,r.ok?'✓':r.g||r.m?'•':'')
  btn.onclick=()=>{pos=i;render()};$('list').append(btn)
 })
}
function tagsUI(){
 let r=current(),c=choices(r);$('tags').replaceChildren()
 $('match').textContent=c.unknown.length?'未辨認，請選標籤或手動補充：'+c.unknown.join('、'):''
 ;['個人表現','改善方向','數學表現','數學建議'].forEach((title,k)=>{
  if(!active(k<2?'g':'m'))return
  let group=document.createElement('div');group.className='tags';group.append(title)
  bank.forEach(([tag,,,kind],i)=>{
   if((kind||0)!==k)return
   let b=document.createElement('button');b.textContent=tag;b.className=c.tags.includes(i)?'on':''
   b.onclick=()=>{if(r.tags.includes(i))r.tags=r.tags.filter(x=>x!==i);else if(c.tags.includes(i))return alert('此項來自文字，請修改上方觀察。');else r.tags.push(i);changed();tagsUI()}
   group.append(b)
  });$('tags').append(group)
 })
}
function changed(){current().ok=false;save();roster();check()}
function check(){
 let r=current(),warnings=[],valid=true
 for(let t of types.filter(active)){
  let s=r[t],count=$(t+'count'),bad=s.length>limit[t]||!s.trim()||/[^\x20-\x7e“”‘’–—…]/.test(s)||new RegExp(r.sex==='F'?'\\b(he|him|his)\\b':'\\b(she|her|hers)\\b','i').test(s)
  count.textContent=s.length+' / '+limit[t];count.className=bad?'bad':''
  if(bad){valid=false;if(s)warnings.push(titles[t]+'請檢查長度、英文及代詞')}
  if(s&&rows.some(o=>o!==r&&o[t].trim().toLowerCase()===s.trim().toLowerCase()))warnings.push(titles[t]+'與其他同學評語相同')
  if(s&&choices(r).tags.some(i=>((bank[i][3]||0)<2)===(t==='g')&&!s.includes(bank[i][2])))warnings.push(titles[t]+'有項目未按句庫原文列出，請核對')
 }
 $('warning').textContent=warnings.join(' · ');$('approve').disabled=!valid
}
function fill(r,only,empty=false){
 if(r.ok&&empty)return
 for(let t of types.filter(active)){
  if((only&&only!==t)||r.locks[t]||(empty&&r[t]))continue
  let draft=generate(r,t);if(draft){r[t]=draft;r.ok=false}
 }
}
function render(){
 $('intro').hidden=true;$('desk').hidden=false
 $('source').textContent=demo?'示範名單 · 虛構資料':Object.keys(books).map(t=>titles[t]+' ✓').join('　')
 let r=current();$('who').textContent=r.id+'　'+r.name;$('notes').value=r.notes
 $('prev').disabled=!pos;$('next').disabled=pos===rows.length-1
 roster();tagsUI();$('outputs').replaceChildren()
 for(let t of types){
  $('out'+t).disabled=!books[t]||demo
  if(!active(t))continue
  let box=document.createElement('div')
  box.innerHTML='<div class="line"><strong>'+titles[t]+'</strong><small class="push" id="'+t+'count"></small></div><textarea aria-label="'+titles[t]+'"></textarea><div class="line"><button>換一句</button><button>'+(r.locks[t]?'解鎖':'鎖定')+'</button></div>'
  let field=box.querySelector('textarea'),[rewrite,lock]=box.querySelectorAll('button')
  field.value=r[t];field.readOnly=rewrite.disabled=!!r.locks[t]
  field.oninput=()=>{r[t]=field.value;changed()}
  rewrite.onclick=()=>{r.turn++;fill(r,t);save();render()}
  lock.onclick=()=>{r.locks[t]=!r.locks[t];save();render()}
  $('outputs').append(box)
 }
 check()
}
$('notes').oninput=e=>{current().notes=e.target.value;tagsUI();changed()}
$('search').oninput=roster
$('prev').onclick=()=>{pos--;render()};$('next').onclick=()=>{pos++;render()}
$('make').onclick=()=>{fill(current());save();render();if(!types.some(t=>generate(current(),t)))$('warning').textContent='請先選標籤或輸入可辨認的觀察。'}
$('all').onclick=()=>{rows.forEach(r=>fill(r,null,true));save();render()}
$('approve').onclick=()=>{current().ok=true;save();let i=rows.findIndex((r,i)=>i>pos&&!r.ok);if(i<0)i=rows.findIndex(r=>!r.ok);if(i>=0)pos=i;render();if(i<0)$('save').textContent=demo?'示範完成，匯入原表即可使用。':'全班已核對，可以下載。'}
$('demo').onclick=()=>{
 if(rows.length&&!confirm('切換到虛構示範名單？'))return
 $('resume').hidden=true;state.textContent='示範模式';demo=true;books={};pos=0;key='demo';$('search').value='';$('notice').textContent=''
 rows=['Avery','Jamie','Casey'].map((name,i)=>blank({id:'0'+(i+1),name,sex:i===1?'M':'F'}))
 rows[0].notes='有禮貌，幫老師，欠自信，理解快但粗心';rows[1].notes='活躍，多言，計算弱';fill(rows[0]);render()
}
$('clear').onclick=()=>{if(confirm('清除本工具在此分頁的全部草稿？')){try{for(let k of Object.keys(sessionStorage))if(k.startsWith('report1B-')||k==='demo')sessionStorage.removeItem(k)}catch{}location.reload()}}
const picker=$('files'),submit=$('importBtn'),state=$('state')
function showDesk(){
 $('desk').scrollIntoView({block:'start'})
}
$('resume').onclick=showDesk
picker.oninput=picker.onchange=()=>{
 $('notice').textContent=''
 state.textContent=Array.from(picker.files,f=>f.name).join('、')||'請選擇 .xlsx 檔案'
}
async function startImport(){
 state.textContent='正在檢查檔案…'

 const files=Array.from(picker.files)
 if(!files.length){
  if(rows.length&&!demo)return showDesk()
  $('notice').textContent='請先選擇 Excel 檔案。手機可先從 Google Drive 下載至「檔案」。'
  picker.click();return
 }
 submit.disabled=picker.disabled=$('demo').disabled=true
 $('notice').textContent=''
 submit.textContent='讀取中…';state.textContent='正在讀取 '+files.map(f=>f.name).join('、')
 let timer

 try{
  if(files.some(f=>!f.name.toLowerCase().endsWith('.xlsx')))throw Error('請下載 Excel 活頁簿（.xlsx），並選取該檔案。')
  let incoming=await Promise.race([Promise.all(files.map(workbook)),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('讀取逾時，請先將 Excel 儲存到裝置再試。')),20000)})])
  let next={...books}
  for(let book of incoming){if(next[book.type])throw Error('此類別已匯入。換檔前請先下載並清除資料。');next[book.type]=book}
  let base=incoming[0].rows
  let same=(a,b)=>a.id===b.id&&a.name===b.name&&a.sex===b.sex
  if(Object.values(next).some(b=>b.rows.length!==base.length||base.some(r=>!b.rows.some(o=>same(o,r)))))throw Error('兩份名單不一致，請核對。')
  let list=base.map(r=>!demo&&rows.find(o=>same(o,r))||blank(r))
  let newkey='report1B-'+Date.now();try{let digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',value))).join('-')
  newkey='report1B-'+await digest(encode((await Promise.all(Object.keys(next).sort().map(async t=>digest(await next[t].file.arrayBuffer())))).join('/')))
  }catch{}
  for(let book of incoming)for(let r of list){r.ok=false;r[book.type]=book.rows.find(o=>o.id===r.id).original;r.locks[book.type]=!!r[book.type]}
  try{let saved=JSON.parse(sessionStorage.getItem(newkey));if(saved&&confirm('恢復本分頁上次的草稿？'))for(let r of list)Object.assign(r,saved.find(o=>o.id===r.id))}catch{}
  books=next;rows=list;demo=false;key=newkey;pos=0;$('notice').textContent='';$('search').value='';render();save()
  picker.value=''
  state.textContent='已匯入 '+rows.length+' 位學生 · '+Object.values(books).map(b=>b.file.name).join('、')
  $('resume').hidden=false
  showDesk()
 }catch(error){state.textContent='匯入失敗';$('notice').textContent=error.message+' 可重新選檔或用 Safari／Chrome 開啟再試。'}
 finally{submit.textContent='匯入並開始填寫 →';clearTimeout(timer);submit.disabled=picker.disabled=$('demo').disabled=false}
}
for(let t of types)$('out'+t).onclick=()=>{
 let approved=rows.filter(r=>r.ok)
 if(!approved.length)return alert('請先核對至少一位學生。')
 if(approved.length<rows.length&&!confirm('只寫入已核對的 '+approved.length+' 位，其餘保留原值。繼續？'))return
 let link=document.createElement('a');link.href=URL.createObjectURL(books[t].output(Object.fromEntries(approved.map(r=>[r.id,r[t]]))))
 link.download=books[t].file.name.replace(/\.xlsx$/i,'-reviewed.xlsx');link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

submit.addEventListener('click',()=>startImport().catch(err=>{
 state.textContent='無法匯入';$('notice').textContent=String(err)
 submit.disabled=picker.disabled=$('demo').disabled=false
}))
submit.disabled=$('demo').disabled=false
state.textContent='已就緒 · 請選擇 .xlsx 檔案'
