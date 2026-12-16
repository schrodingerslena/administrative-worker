// Small standard ZIP reader for Excel workbooks. Preserve untouched compressed entries.
const decode=b=>new TextDecoder().decode(b), encode=s=>new TextEncoder().encode(s)
function archive(bytes){
 const v=new DataView(bytes.buffer),u=i=>v.getUint16(i,true),d=i=>v.getUint32(i,true)
 let end=bytes.length-22
 while(end>=0&&d(end)!==0x06054b50)end--
 if(end<0)throw Error(T('請選取未加密的 .xlsx','Choose an unencrypted .xlsx file'))
 let p=d(end+16),files=new Map(),total=0
 for(let i=0;i<u(end+10);i++){
  let h=d(p+42),start=h+30+u(h+26)+u(h+28),next=p+46+u(p+28)+u(p+30)+u(p+32)
  if((total+=d(p+24))>50000000||d(p)!==0x02014b50||u(p+8)&1||![0,8].includes(u(p+10)))throw Error(T('不支援此活頁簿','Unsupported workbook'))
  files.set(decode(bytes.slice(p+46,p+46+u(p+28))),{header:bytes.slice(h,start),central:bytes.slice(p,next),body:bytes.slice(start,start+d(p+20)),method:u(p+10)})
  p=next
 }
 return {async read(name){
  const f=files.get(name);if(!f)return ''
  if(!f.method)return decode(f.body)
  try{return await new Response(new Blob([f.body]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}
  catch{return decode(inflateRaw(f.body))}
 },write(name,xml){
  let offset=0,parts=[],directory=[]
  for(const [key,f] of files){
   let header=f.header.slice(),central=f.central.slice(),body=f.body,a=new DataView(header.buffer),b=new DataView(central.buffer)
   if(key===name){
    body=encode(xml);let crc=-1
    for(let x of body){crc^=x;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
    b.setUint16(10,0,true);b.setUint32(16,~crc,true);for(let j of [20,24])b.setUint32(j,body.length,true)
   }
   b.setUint16(8,b.getUint16(8,true)&~8,true);header.set(central.slice(8,28),6)
   b.setUint32(42,offset,true);parts.push(header,body);directory.push(central);offset+=header.length+body.length
  }
  let tail=bytes.slice(end,end+22),t=new DataView(tail.buffer)
  t.setUint32(12,directory.reduce((n,c)=>n+c.length,0),true);t.setUint32(16,offset,true);t.setUint16(20,0,true)
  return new Blob([...parts,...directory,tail],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
 }}
}
const parse=x=>new DOMParser().parseFromString(x,'application/xml')
function commentLimit(cls,mode,name,rule){
 const general=mode==='g'
 if(rule){
  if(!(general?[90,240]:[35,85]).includes(rule))throw Error(T('字數限制不符','Unexpected character limit'))
  return rule
 }
 if(general){
  if(/^[1-5]A$/.test(cls))return 90
  if(/^(?:[1-3]B|4[CD]|5[BCD])$/.test(cls))return 240
 }else{
  if(/^[1-3]B$/.test(cls))return 85
  if(/^[1-3]A$/.test(cls)&&!['Maths','IS'].includes(name))return name==='English'?85:35
 }
 throw Error(T('缺少個別學生的語言設定，請使用學校原表','Missing language rules. Use the original school workbook.'))
}
async function workbook(file,mode,subject){
 const zip=archive(new Uint8Array(await file.arrayBuffer())),doc=parse(await zip.read('xl/workbook.xml'))
 const sheets=[...doc.querySelectorAll('sheet')],names=sheets.map(s=>s.getAttribute('name'))
 if(!names.length||names.includes('General')!==(mode==='g'))throw Error(T('請確認檔案與評語類別相符','Check that the file matches the selected comment type'))
 const name=mode==='g'?'General':subject|| (names.includes('Maths')?'Maths':names[0])
 const sheet=sheets[names.indexOf(name)]
 const rel=parse(await zip.read('xl/_rels/workbook.xml.rels')).querySelector('[Id="'+sheet.getAttribute('r:id')+'"]')
 const path=new URL(rel.getAttribute('Target'),'https://local.invalid/xl/').pathname.slice(1)
 const xml=await zip.read(path),data=parse(xml),strings=[...parse(await zip.read('xl/sharedStrings.xml')).querySelectorAll('si')].map(c=>c.textContent)
 const cell=id=>data.querySelector('c[r="'+id+'"]')
 function get(id){let c=cell(id),v=c?.querySelector('v')?.textContent||'';return c?.getAttribute('t')==='s'?strings[v]:c?.querySelector('is')?.textContent||v}
 let rows=[]
 const rules=[...data.querySelectorAll('dataValidation')].map(v=>[v.getAttribute('sqref')||'',Number(v.querySelector('formula1')?.textContent)])
 for(let i=8;i<=100;i++){
  if(!cell('F'+i)?.querySelector('f')||!get('E'+i))continue
  const cls=get('A'+i).trim().toUpperCase().replace(/^[FS]\s*/,'')
  if(!cls||!cell('G'+i)||!get('B'+i)||!get('C'+i))throw Error(T('請使用學校評語原表','Select the original school comment workbook'))
  const match=rules.find(([refs])=>refs.replaceAll('$','').split(/\s+/).some(ref=>{
   const m=ref.match(/^G(\d+)(?::G(\d+))?$/)
   return m&&i>=+m[1]&&i<=+(m[2]||m[1])
  }))
  const limit=commentLimit(cls,mode,name,match?.[1])
  rows.push({i,limit,zh:[35,90].includes(limit),id:get('B'+i),name:get('C'+i),sex:get('E'+i),original:get('G'+i)})
 }
 if(!rows.length||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error(T('請核對表格及學號','Check the sheet and student numbers'))
 return {names,name,rows,file,output(values){
  const target=parse(xml)
  for(let {i,id,original} of rows){
   let value=values[id];if(!value||value===original)continue
   const c=target.querySelector('c[r="G'+i+'"]'),el=k=>target.createElementNS(c.namespaceURI,k)
   c.setAttribute('t','inlineStr');let inline=el('is'),text=el('t');text.textContent=value;inline.append(text);c.replaceChildren(inline)
   let count=target.querySelector('c[r="F'+i+'"] v');if(count)count.textContent=value.length
  }
  return zip.write(path,new XMLSerializer().serializeToString(target))
 }}
}
