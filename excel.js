// Small standard ZIP reader for Excel workbooks. Preserve untouched compressed entries.
const decode=b=>new TextDecoder().decode(b), encode=s=>new TextEncoder().encode(s)
function archive(bytes){
 const v=new DataView(bytes.buffer),u=i=>v.getUint16(i,true),d=i=>v.getUint32(i,true)
 let end=bytes.length-22
 while(end>=0&&d(end)!==0x06054b50)end--
 if(end<0)throw Error('請選取未加密的 .xlsx')
 let p=d(end+16),files=new Map(),total=0
 for(let i=0;i<u(end+10);i++){
  let h=d(p+42),start=h+30+u(h+26)+u(h+28),next=p+46+u(p+28)+u(p+30)+u(p+32)
  if((total+=d(p+24))>50000000||d(p)!==0x02014b50||u(p+8)&1||![0,8].includes(u(p+10)))throw Error('不支援此活頁簿')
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
async function workbook(file){
 const zip=archive(new Uint8Array(await file.arrayBuffer())),doc=parse(await zip.read('xl/workbook.xml'))
 const sheet=[...doc.querySelectorAll('sheet')].find(s=>['General','Maths'].includes(s.getAttribute('name')))
 if(!sheet)throw Error('找不到 General 或 Maths 工作表')
 const type=sheet.getAttribute('name')==='General'?'g':'m'
 const rel=parse(await zip.read('xl/_rels/workbook.xml.rels')).querySelector('[Id="'+sheet.getAttribute('r:id')+'"]')
 const path=new URL(rel.getAttribute('Target'),'https://local.invalid/xl/').pathname.slice(1)
 const xml=await zip.read(path),data=parse(xml),strings=[...parse(await zip.read('xl/sharedStrings.xml')).querySelectorAll('si')].map(c=>c.textContent)
 const cell=id=>data.querySelector('c[r="'+id+'"]')
 function get(id){let c=cell(id),v=c?.querySelector('v')?.textContent||'';return c?.getAttribute('t')==='s'?strings[v]:c?.querySelector('is')?.textContent||v}
 let rows=[]
 for(let i=8;i<=100;i++){
  if(!cell('F'+i)?.querySelector('f')||!get('E'+i))continue
  if(get('A'+i)!=='1B'||!cell('G'+i)||!get('B'+i)||!get('C'+i))throw Error('只支援 1B 原版表格')
  rows.push({i,id:get('B'+i),name:get('C'+i),sex:get('E'+i),original:get('G'+i)})
 }
 if(!rows.length||new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('請核對 1B 表格及學號')
 return {type,rows,file,output(values){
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
