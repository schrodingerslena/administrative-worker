let en=false,mode='',book=null,rows=[],index=0,key='',demo=false,busy=false
const $=id=>document.getElementById(id),T=(z,e)=>en?e:z,cur=()=>rows[index]
const groups=[
['個人表現','Strengths',`有禮貌|Polite|待人有禮|is polite to others
友善|Friendly|待人友善|is friendly towards classmates
熱心助人|Helpful|樂於幫助同學|readily helps classmates
文靜|Quiet|性格文靜|is quiet in class
活躍|Energetic|活潑開朗|brings energy to the class
盡責|Responsible|做事盡責|carries out duties responsibly
誠實|Honest|誠實可靠|is honest and dependable
體諒他人|Considerate|懂得體諒他人|shows consideration for others
尊重他人|Respectful|尊重他人意見|respects different views
善於合作|Cooperative|與同學合作融洽|works well with classmates
有領導力|Leadership|善於帶領小組|guides group activities well
有耐性|Patient|處事有耐性|shows patience with others
自律|Self-disciplined|能自我約束|shows self-discipline
獨立|Independent|能獨立處事|handles tasks independently
守時|Punctual|能遵守時間|is punctual
主動服務|Service|主動服務班級|volunteers for class duties
班長|Class monitor|擔任班長|serves as class monitor
愛護公物|Care for property|愛護公物|takes care of shared resources`],
['學習表現','Learning strengths',`勤奮|Hardworking|學習勤奮|works diligently
專心|Attentive|上課專心|listens attentively
積極參與|Participation|積極參與課堂活動|participates actively in lessons
主動提問|Asks questions|主動提問|asks questions in class
好奇心強|Curious|求知慾強|shows curiosity
有創意|Creative|富有創意|offers creative ideas
有毅力|Persistent|遇到困難仍堅持嘗試|perseveres with difficult tasks
準時交功課|Timely homework|準時繳交功課|submits homework on time
做事有條理|Organised|做事有條理|works in an organised way
樂於接受意見|Receptive|樂於聽取意見|welcomes feedback
有進步|Improved|表現有所進步|has made progress
表達清晰|Clear expression|表達清晰|expresses ideas clearly
善於反思|Reflective|善於反思學習過程|reflects on learning
準備充足|Prepared|課前準備充足|comes to lessons prepared
細心|Thorough|做事細心|pays attention to detail`],
['改善方向','Areas for growth',`欠自信|Confidence|多分享想法以建立自信|share ideas to build confidence
容易分心|Focus|上課時保持專注|stay focused during lessons
多言|Talking in class|減少課堂閒談|avoid side conversations
欠交功課|Missing homework|按時繳交功課|submit homework on time
欠自律|Self-control|加強自律|exercise greater self-control
不聽指示|Following instructions|留心聆聽並遵從指示|follow instructions carefully
衝動|Impulsiveness|先思考再行動|think before acting
講粗口|Language|注意言辭禮貌|use respectful language
被動|Initiative|主動參與課堂活動|take part more actively
時間管理|Time management|妥善分配時間|plan study time carefully
溫習習慣|Revision|養成定期溫習的習慣|revise regularly
欠缺準備|Preparation|課前備妥用品|bring the required materials
缺乏耐性|Patience|耐心完成每項任務|work patiently through each task
情緒管理|Managing emotions|學習冷靜表達感受|express feelings calmly
同儕相處|Peer relations|多聆聽同學的意見|listen to classmates’ views
處理分歧|Conflict resolution|以平和方式解決分歧|resolve disagreements calmly
缺乏合作|Teamwork|主動分擔小組工作|contribute to group tasks
欠守時|Punctuality|準時到課|arrive on time
遇難退縮|Perseverance|遇到困難時多作嘗試|keep trying when tasks are difficult
不敢提問|Seeking help|遇疑難時主動發問|ask for help when unsure
書寫潦草|Handwriting|保持書寫工整|write more neatly
欠條理|Organisation|有系統地整理筆記|organise notes systematically
依賴他人|Independence|嘗試獨立完成任務|attempt tasks independently
敷衍|Effort|用心完成每項功課|put more care into assignments
缺乏目標|Goal setting|訂立具體的學習目標|set clear learning goals`],
['數學表現','Mathematical strengths',`理解快|Quick learner|能迅速掌握概念|grasps concepts quickly
基礎穩固|Strong foundation|數學基礎穩固|has a solid foundation
計算準確|Accurate calculations|計算準確|calculates accurately
肯練習|Regular practice|勤於練習|practises regularly
邏輯清晰|Logical thinking|推理清晰|reasons logically
善用圖表|Diagrams|善用圖表解題|uses diagrams effectively
解法靈活|Flexible thinking|能靈活運用解題方法|uses varied strategies`],
['數學改善方向','Mathematical skills to develop',`粗心|Careless errors|細心核對答案|check answers carefully
基礎弱|Basic concepts|鞏固基礎概念|revise basic concepts
計算弱|Arithmetic|加強運算練習|practise arithmetic
缺乏練習|More practice|多做練習|practise more often
欠步驟|Working|清楚列出步驟|show all working
應用題弱|Word problems|多練習應用題|practise word problems
審題|Reading questions|細閱題目要求|read questions carefully
單位|Units|寫上正確單位|include the correct units
代數|Algebra|加強代數運算|practise algebra
改正|Corrections|認真訂正錯題|review mistakes carefully`]]
const bank=groups.flatMap(([z,e,s],g)=>s.split('\n').map(line=>({g,a:line.split('|')})))
const aliases={'肯幫老師':'主動服務','幫老師':'主動服務','幫同學':'熱心助人','樂於助人':'熱心助人','講嘢':'多言','分心':'容易分心','唔專心':'容易分心','唔交功課':'欠交功課','唔聽指示':'不聽指示','唔出聲':'被動','大意':'粗心','計數弱':'計算弱','talkative':'多言','distracted':'容易分心','careless':'粗心','active':'活躍','shy':'欠自信'}
const visible=g=>g<3||book?.name==='Maths'
function choices(r){
 let ids=new Set(r.tags),unknown=[]
 for(let part of r.notes.split(/[，,。；;、\n]|但係?|而且/).map(x=>x.trim().toLowerCase()).filter(Boolean)){
  let found=false
  for(const [k,v] of Object.entries(aliases))if(part===k||part==='成日'+k)part=v
  if(!/^(不太|不夠|唔係|沒有|冇|not |不再|缺乏自律)/.test(part)){
   for(let [i,b] of bank.map((b,i)=>[i,b]).sort((x,y)=>y[1].a[0].length-x[1].a[0].length)){
    if(!visible(b.g))continue
    const z=b.a[0]
    if(part===b.a[1].toLowerCase()||part===z||part==='數學'+z||part==='很'+z||part==='經常'+z){ids.add(i);found=true;break}
   }
  }
  if(!found)unknown.push(part)
 }
 return {ids:[...ids],unknown}
}
function join(a){return a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1)}
function generate(r){
 const ids=choices(r).ids
 if(!ids.length)return ''
 const items=ids.map(i=>bank[i]).sort((x,y)=>+(y.g>=3)-+(x.g>=3))
 const [a,b]=[false,true].map(k=>items.filter(o=>[2,4].includes(o.g)===k).map(o=>o.a[r.zh?2:3]))
 let n=(Number(r.id)||0)+r.turn,p=r.sex==='F'?'She':r.sex==='M'?'He':'The student'
 function sentence(){
  if(r.zh){
   if(a.length===1&&!b.length)return ['','該生','該同學'][n%3]+a[0]+'。'
   let intro=mode==='g'?['該生','','該同學'][n%3]:''
   return (a.length?intro+a.join('，')+'。':'')+(b.length?['宜','建議','可嘗試','盼能'][n%4]+b.join('，並')+'。':'')
  }
  if(a.length===1&&!b.length)return [p+' '+a[0]+'.',a[0].includes('in class')?p+' '+a[0]+'.':'In class, '+p.toLowerCase()+' '+a[0]+'.','At school, '+p.toLowerCase()+' '+a[0]+'.'][n%3]
  let first=a.length?p+' '+join(a)+'.':''
  if(first&&n%3===1&&mode==='g'&&!first.includes('in class'))first='In class, '+first[0].toLowerCase()+first.slice(1)
  if(first&&n%3===2&&a.length>1)first=p+' '+a[0]+'. '+p+' also '+join(a.slice(1))+'.'
  let advice=b.length?p+[' should ',' could ',' is encouraged to ',' is advised to '][n%4]+join(b)+'.':''
  if(mode==='s'&&a.length&&b.length)return p+' '+join(a)+(n%2?' and could ':' but should ')+join(b)+'.'
  return [first,advice].filter(Boolean).join(' ')
 }
 while(sentence().length>r.limit){
  if(a.length>1)a.pop()
  else if(b.length>1)b.pop()
  else if(a.length&&b.length)a.pop()
  else return ''
 }
 return sentence()
}
const labels={
 title:['學期評語助手','Term Report Assistant'],step:['第一步','Step 1'],choose:['你要撰寫哪一類評語？','Which comments are you writing?'],
 general:['班主任評語','General comments'],subject:['科任老師評語','Subject comments'],
 gd:['個人表現、學習態度及成長建議','Personal qualities, learning habits and next steps'],
 sd:['按科目撰寫學習表現及改善建議','Subject strengths and skills to develop'],
 back:['← 重新選擇','← Change type'],demoBtn:['試用示範','Try demo'],upload:['選擇 Excel 原表','Select an Excel workbook'],start:['匯入並開始填寫 →','Import and start →'],
 help:['系統會按班別及每位學生的原表設定，自動選擇評語語言。','The class and each student’s worksheet settings determine the comment language.'],
 privacy:['檔案只在本機處理。關閉分頁前請下載已核對的評語。','Files stay on this device. Download reviewed comments before closing the tab.'],
 sheetLabel:['科目','Subject'],all:['填寫全班空白評語','Fill blank comments'],clear:['清除草稿','Clear drafts'],prev:['上一位','Previous'],next:['下一位 →','Next →'],
 noteLabel:['觀察記錄','Observations'],make:['生成評語','Generate'],rewrite:['換一句','Rephrase'],approve:['已核對，下一位 →','Approve & next →'],download:['下載 Excel 副本','Download Excel copy'],
 info:['只填入已核對的評語，其餘保留原值。','Only approved comments are written. Other cells stay unchanged.'],students:['學生名單','Students'],more:['更多選項','Show more'],less:['收起','Show less'],ready:['已就緒','Ready'],draft:['評語草稿','Draft comment'],change:['更換檔案','Change file']}
const L=k=>labels[k][+en],expanded=new Set()
function message(s){$('notice').textContent=s}
function language(v){
 en=v;document.documentElement.lang=en?'en':'zh-HK';document.title=L('title')
 document.querySelectorAll('[data-l]').forEach(el=>el.textContent=L(el.dataset.l))
 $('zh').className=en?'':'on';$('en').className=en?'on':''
 $('search').placeholder=T('學號或姓名','Number or name')
 $('notes').placeholder=T('例如：友善、肯幫老師、欠自信。也可直接選標籤。','Try “friendly, helpful, confidence” or select tags below.')
 $('upload').textContent=$('file').files[0]?.name||L('upload')
 $('state').textContent=busy?T('讀取中…','Reading…'):L('ready')
 $('start').textContent=busy?T('讀取中…','Reading…'):L('start')
 $('modeTitle').textContent=L(mode==='g'?'general':'subject')
 message('');if(rows.length)render()
}
function reset(m){
 mode=m;book=null;rows=[];index=0;demo=false;key='';expanded.clear();$('search').value='';$('file').value=''
 $('home').hidden=!!m;$('importPanel').hidden=!m;$('desk').hidden=true;$('back').hidden=!m
 language(en)
}
function save(){
 if(!key)return
 try{sessionStorage.setItem(key,JSON.stringify(rows.map(({id,notes,tags,text,lock,ok,turn})=>({id,notes,tags,text,lock,ok,turn}))))}
 catch{message(T('未能暫存，請下載副本','Draft storage unavailable. Download a copy.'))}
}
function init(b,k){
 book=b;key=k;index=0;expanded.clear();$('search').value=''
 rows=b.rows.map(r=>({...r,text:r.original||'',lock:!!r.original,ok:false,tags:[],notes:'',turn:0}))
 if(k)try{const saved=JSON.parse(sessionStorage.getItem(k));if(saved&&confirm(T('恢復這個分頁的草稿？','Restore drafts for this tab?')))for(let r of rows)Object.assign(r,saved.find(x=>x.id===r.id))}catch{}
 $('home').hidden=$('importPanel').hidden=true;$('desk').hidden=false
 $('sheetBox').hidden=mode==='g'||demo
 $('sheet').replaceChildren(...b.names.map(n=>new Option(n,n,false,n===b.name)))
 $('download').disabled=demo;message('');render();save()
}
async function loadFile(subject){
 const file=subject?book.file:$('file').files[0]
 if(!file){message(T('請先選擇 Excel 檔案','Select an Excel file first'));return}
 const controls=['file','start','demoBtn','sheet','back','change','clear']
 busy=true;controls.forEach(k=>$(k).disabled=true);$('start').textContent=$('state').textContent=T('正在讀取…','Reading…')
 let timer
 try{
  if(!/\.xlsx$/i.test(file.name))throw Error(T('請選擇 .xlsx 檔案','Select an .xlsx file'))
  let b=await Promise.race([workbook(file,mode,subject),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(T('讀取逾時，請先下載至裝置','Timed out. Save the file locally first.'))),20000)})])
  let k=''
  try{k='report1B-v2-'+b.name+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()))).join('-')}catch{}
  init(b,k)
 }catch(e){if(book)$('sheet').value=book.name;message(T('匯入失敗：','Import failed: ')+e.message)}
 finally{clearTimeout(timer);busy=false;controls.forEach(k=>$(k).disabled=false);$('start').textContent=L('start');$('state').textContent=L('ready')}
}
function roster(){
 let n=rows.filter(r=>r.ok).length
 $('status').textContent=n+' / '+rows.length+T(' 已核對',' reviewed');$('bar').max=rows.length;$('bar').value=n
 $('list').replaceChildren()
 rows.forEach((r,i)=>{
  if(!(r.id+' '+r.name).toLowerCase().includes($('search').value.toLowerCase()))return
  let btn=document.createElement('button'),b=document.createElement('b')
  btn.className=i===index?'on':'';b.textContent=r.name;btn.append(r.id,b,r.ok?'✓':r.text?'•':'')
  btn.onclick=()=>{index=i;render()};$('list').append(btn)
 })
}
function tagsUI(){
 const r=cur(),c=choices(r);$('tags').replaceChildren()
 $('match').textContent=c.unknown.length?T('未辨認，請選標籤或手動補充：','Unrecognised. Select a tag or edit manually: ')+c.unknown.join(', '):''
 groups.forEach((group,g)=>{
  if(!visible(g))return
  let div=document.createElement('div');div.className='tags'
  let h=document.createElement('b');h.textContent=group[+en];div.append(h)
  let count=0
  bank.forEach(({g:kind,a},i)=>{
   if(kind!==g)return
   let selected=c.ids.includes(i)
   if(++count>7&&!expanded.has(g)&&!selected)return
   let btn=document.createElement('button');btn.textContent=a[+en];btn.className=selected?'on':''
   btn.setAttribute('aria-pressed',String(selected))
   btn.onclick=()=>{
    if(r.tags.includes(i))r.tags=r.tags.filter(x=>x!==i)
    else if(selected)return alert(T('請修改上方文字以移除此項','Edit the notes above to remove this choice.'))
    else r.tags.push(i)
    changed();tagsUI()
   }
   div.append(btn)
  })
  if(count>7){
   let more=document.createElement('button');more.className='more';more.textContent=expanded.has(g)?L('less'):'＋ '+L('more')
   more.onclick=()=>{expanded.has(g)?expanded.delete(g):expanded.add(g);tagsUI()};div.append(more)
  }
  $('tags').append(div)
 })
}
function check(){
 let r=cur(),s=r.text,w=[]
 if(s.length>r.limit)w.push(T('超出字數限制','Over the character limit'))
 if(s&& (r.zh?!/[一-鿿]/.test(s):/[^\x20-\x7e“”‘’–—…]/.test(s)))w.push(T('請核對評語語言及換行','Check the language and line breaks'))
 if(!r.zh&&(r.sex==='F'?/\b(he|him|his)\b/i:/\b(she|her|hers)\b/i).test(s))w.push(T('請核對代詞','Check pronouns'))
 $('approve').disabled=!s.trim()||!!w.length
 if(s&&rows.some(o=>o!==r&&o.text.trim().toLowerCase()===s.trim().toLowerCase()))w.push(T('與其他學生評語相同','Duplicate comment'))
 const missing=choices(r).ids.filter(i=>!s.includes(bank[i].a[r.zh?2:3]))
 if(s&&missing.length)w.push(T('請核對未按原句列出的項目：','Check items not included verbatim: ')+missing.map(i=>bank[i].a[+en]).join(', '))
 $('warning').textContent=w.join(' · ');$('count').textContent=s.length+' / '+r.limit
}
function changed(){cur().ok=false;save();roster();check()}
function render(){
 const r=cur()
 $('summary').textContent=(demo?T('示範 · ','Demo · '):'')+L(mode==='g'?'general':'subject')
 $('who').textContent=r.id+'　'+r.name
 $('lang').textContent=r.zh?T('中文','Chinese'):'English'
 $('prev').disabled=!index;$('next').disabled=index===rows.length-1
 $('notes').value=r.notes;$('text').value=r.text
 $('text').readOnly=$('make').disabled=$('rewrite').disabled=r.lock
 $('lock').textContent=r.lock?T('解鎖','Unlock'):T('鎖定','Lock')
 roster();tagsUI();check()
}
function fill(r,rewrite=false){
 if(r.lock)return
 let candidate='',fallback=''
 for(let j=0;j<12;j++){
  if(j||rewrite)r.turn++
  candidate=generate(r)
  if(!candidate)return
  if(candidate!==r.text)fallback=candidate
  if((!rewrite||candidate!==r.text)&&!rows.some(o=>o!==r&&o.text===candidate))break
 }
 if(rewrite&&candidate===r.text&&fallback)candidate=fallback
 if(candidate!==r.text){r.text=candidate;r.ok=false}
}
$('zh').onclick=()=>language(false);$('en').onclick=()=>language(true)
$('general').onclick=()=>reset('g');$('subject').onclick=()=>reset('s')
$('back').onclick=()=>reset('');$('change').onclick=()=>reset(mode)
$('file').onchange=()=>{message('');$('upload').textContent=$('file').files[0]?.name||L('upload')}
$('start').onclick=()=>loadFile()
$('sheet').onchange=e=>loadFile(e.target.value)
$('demoBtn').onclick=()=>{
 demo=true;init({name:mode==='g'?'General':'Maths',names:[],rows:['Avery','Jamie','Casey'].map((name,i)=>({name,id:'0'+(i+1),sex:i===1?'M':'F',zh:i===1,limit:mode==='g'?(i===1?90:240):(i===1?35:85)}))},'')
 rows.forEach((r,i)=>{r.tags=(mode==='g'?[['友善','盡責','欠自信'],['勤奮','時間管理'],['文靜','被動']]:[['理解快','粗心'],['計算準確','欠步驟'],['基礎弱']])[i].map(z=>bank.findIndex(b=>b.a[0]===z));fill(r)});render()
}
$('search').oninput=roster
$('prev').onclick=()=>{index--;render()};$('next').onclick=()=>{index++;render()}
$('notes').oninput=e=>{cur().notes=e.target.value;changed();tagsUI()}
$('text').oninput=e=>{cur().text=e.target.value;changed()}
$('lock').onclick=()=>{cur().lock=!cur().lock;render();save()}
for(const id of ['make','rewrite'])$(id).onclick=()=>{
 const r=cur();if(!choices(r).ids.length){$('warning').textContent=T('請先選取至少一項','Select at least one tag');return}
 fill(r,id==='rewrite');save();render()
}
$('all').onclick=()=>{rows.filter(r=>!r.text&&!r.ok).forEach(r=>fill(r));save();render()}
$('approve').onclick=()=>{cur().ok=true;save();let i=rows.findIndex((r,j)=>j>index&&!r.ok);if(i<0)i=rows.findIndex(r=>!r.ok);if(i>=0)index=i;render();if(i<0)message(T('已完成核對','Review complete'))}
$('clear').onclick=()=>{if(confirm(T('清除此分頁所有評語草稿？','Clear all report drafts in this tab?'))){try{for(let k of Object.keys(sessionStorage))if(k.startsWith('report1B-'))sessionStorage.removeItem(k)}catch{}reset('')}}
$('download').onclick=()=>{
 let done=rows.filter(r=>r.ok)
 if(!done.length)return alert(T('請先核對至少一位學生','Approve at least one comment first.'))
 if(done.length<rows.length&&!confirm(T('只寫入已核對的評語，繼續？','Export only the reviewed comments?')))return
 let a=document.createElement('a');a.href=URL.createObjectURL(book.output(Object.fromEntries(done.map(r=>[r.id,r.text]))))
 a.download=book.file.name.replace(/\.xlsx$/i,'-'+book.name+'-reviewed.xlsx');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
reset('')
