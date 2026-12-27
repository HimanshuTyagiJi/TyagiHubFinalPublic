/* TyagiHub Create PDF: independent document editor and local PDF export. */
(function(global){
'use strict';
const SIZES={a4:[595.28,841.89],letter:[612,792]},MARGINS={narrow:28,normal:42,wide:58};
const LABELS={paragraph:'Text',heading:'Heading',list:'List',table:'Table',image:'Image',signature:'Signature line',divider:'Divider',break:'Page break'};
const fontFamilies={sans:'Arial, "Noto Sans Devanagari", sans-serif',serif:'"Times New Roman", "Noto Serif Devanagari", serif',mono:'"Courier New", "Noto Sans Devanagari", monospace'};
const chars=s=>Array.from(s);
const normalize=s=>String(s??'').replace(/\r\n?/g,'\n');
const safeName=s=>(String(s||'').trim().replace(/\.pdf$/i,'').replace(/[<>:"/\\|?*\x00-\x1f]/g,'-').replace(/^[. ]+|[. ]+$/g,'').slice(0,100)||'My document')+'.pdf';
function fresh(type='paragraph'){
 if(type==='table')return {type,cells:[['',''],['','']]};
 if(type==='image')return {type,src:'',width:0,height:0,caption:''};
 if(type==='signature')return {type,text:'Signature',align:'right'};
 if(type==='list')return {type,text:'',ordered:false};
 if(type==='heading')return {type,text:'',align:'left',level:1};
 return {type,text:'',align:'left',bold:false};
}
function hasContent(blocks){return blocks.some(b=>b.type==='table'?b.cells.flat().some(v=>String(v).trim()):b.type==='image'?!!b.src:['signature','divider'].includes(b.type)||String(b.text||'').trim());}
function dimensions(config){const size=SIZES[config.size]||SIZES.a4;return config.orientation==='landscape'?[size[1],size[0]]:[...size];}
function wrapText(value,width,style,measure){
 const result=[];
 const max=Math.max(1,width);
 for(const paragraph of normalize(value).split('\n')){
  if(!paragraph.trim()){result.push('');continue;}
  let line='';
  for(const word of paragraph.trim().split(/\s+/u)){
   const joined=line?line+' '+word:word;
   if(measure(joined,style)<=max){line=joined;continue;}
   if(line){result.push(line);line='';}
   if(measure(word,style)<=max){line=word;continue;}
   // Keep clusters (including Hindi combining marks) together when wrapping long unbroken tokens.
   const units=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word),x=>x.segment):chars(word);
   for(const c of units){if(line&&measure(line+c,style)>max){result.push(line);line=c;}else line+=c;}
  }
  result.push(line);
 }
 return result;
}
function layoutDocument(blocks,config,measure){
 const [width,height]=dimensions(config),margin=MARGINS[config.margin]||42;
 const base=Number(config.fontSize)||12,inner=width-margin*2,bottom=height-margin-(config.number?18:0);
 const pages=[[]];let y=margin;
 function page(){return pages[pages.length-1];}
 function next(){if(!page().length)return;if(pages.length>=100)throw Error('This document exceeds 100 pages. Split it into smaller documents.');pages.push([]);y=margin;}
 function ensure(h){if(y+h>bottom&&page().length)next();}
 function style(size=base,bold=false,color='#182235'){return {size,bold,color,font:config.font||'sans'};}
 function textLine(text,x,top,st){if(text)page().push({type:'text',text,x,y:top,style:st});}
 function lines(value,st,align='left',indent=0){
  const lineHeight=st.size*1.45;
  for(const t of wrapText(value,inner-indent,st,measure)){
   ensure(lineHeight);
   const tw=measure(t,st);let x=margin+indent;
   if(align==='center')x+=(inner-indent-tw)/2;else if(align==='right')x+=inner-indent-tw;
   textLine(t,Math.max(margin,x),y,st);y+=lineHeight;
  }
 }
 for(const b of blocks){
  if(b.type==='break'){next();continue;}
  if(b.type==='heading'&&String(b.text).trim()){
   const st=style(base+(b.level===2?4:9),true,config.color||'#2454a6');ensure(st.size*1.45+base*1.45);lines(b.text,st,b.align);y+=7;
  }else if(b.type==='paragraph'&&String(b.text).trim()){
   lines(b.text,style(base,!!b.bold),b.align);y+=8;
  }else if(b.type==='list'&&String(b.text).trim()){
   const items=normalize(b.text).split('\n').filter(t=>t.trim());
   items.forEach((t,i)=>{const st=style(),prefix=b.ordered?(i+1)+'. ':'• ';const indent=Math.max(20,measure(prefix,st)+5),lh=st.size*1.45;const wrapped=wrapText(t,inner-indent,st,measure);wrapped.forEach((l,j)=>{ensure(lh);if(j===0)textLine(prefix,margin,y,st);textLine(l,margin+indent,y,st);y+=lh;});y+=3;});y+=5;
  }else if(b.type==='table'&&b.cells?.length&&b.cells.flat().some(v=>String(v).trim())){
   const count=b.cells[0].length;if(!count)continue;const cw=inner/count,pad=5,lh=base*1.38;
   for(let rowIndex=0;rowIndex<b.cells.length;rowIndex++){
    const st=style(Math.min(base,12),rowIndex===0),wrapped=Array.from({length:count},(_,i)=>wrapText(b.cells[rowIndex][i]||'',cw-pad*2,st,measure));
    const total=Math.max(...wrapped.map(c=>c.length));let offset=0;
    while(offset<total){
     ensure(lh+pad*2);let capacity=Math.floor((bottom-y-pad*2)/lh);if(capacity<1){next();capacity=Math.floor((bottom-y-pad*2)/lh);}const n=Math.min(total-offset,Math.max(1,capacity)),rh=n*lh+pad*2;
     for(let i=0;i<count;i++){const x=margin+i*cw;page().push({type:'rect',x,y,w:cw,h:rh,fill:rowIndex===0?'#e8eef8':'#ffffff',stroke:'#a8b5c7'});wrapped[i].slice(offset,offset+n).forEach((t,j)=>textLine(t,x+pad,y+pad+j*lh,st));}
     y+=rh;offset+=n;if(offset<total)next();
    }
   }y+=10;
  }else if(b.type==='image'&&b.src&&b.width&&b.height){
   const maxH=bottom-margin-20,scale=Math.min(inner/b.width,maxH/b.height,1);const w=b.width*scale,h=b.height*scale;
   ensure(h+8);page().push({type:'image',x:margin+(inner-w)/2,y,w,h,src:b.src});y+=h+5;
   if(b.caption?.trim())lines(b.caption,style(base-2,false,'#526174'),'center');y+=8;
  }else if(b.type==='signature'){
   const w=Math.min(190,inner),x=b.align==='left'?margin:b.align==='center'?margin+(inner-w)/2:width-margin-w;
   ensure(52);y+=31;page().push({type:'line',x,y,x2:x+w,y2:y,color:'#526174'});y+=5;
   const st=style(base-2);wrapText(b.text||'Signature',w,st,measure).forEach(t=>{ensure(base*1.45);textLine(t,x,y,st);y+=base*1.45;});y+=10;
  }else if(b.type==='divider'){ensure(20);y+=7;page().push({type:'line',x:margin,y,x2:width-margin,y2:y,color:'#a8b5c7'});y+=13;}
 }
 if(pages.length>1&&!pages[pages.length-1].length)pages.pop();
 if(config.number)pages.forEach((commands,i)=>{const label=String(i+1)+' / '+pages.length,st=style(9,false,'#526174');commands.push({type:'text',text:label,x:(width-measure(label,st))/2,y:height-margin+3,style:st});});
 return {width,height,pages};
}
function rgbHex(hex,lib){const h=/^#[a-f\d]{6}$/i.test(hex||'')?hex.slice(1):'182235';return lib.rgb(parseInt(h.slice(0,2),16)/255,parseInt(h.slice(2,4),16)/255,parseInt(h.slice(4,6),16)/255);}
async function fontsFor(doc,lib){const f=lib.StandardFonts;return {sans:[await doc.embedFont(f.Helvetica),await doc.embedFont(f.HelveticaBold)],serif:[await doc.embedFont(f.TimesRoman),await doc.embedFont(f.TimesRomanBold)],mono:[await doc.embedFont(f.Courier),await doc.embedFont(f.CourierBold)]};}
function fontFor(fonts,st){return (fonts[st.font]||fonts.sans)[st.bold?1:0];}
function canEncode(font,t){try{font.encodeText(t);return true;}catch{return false;}}
function makeMeasure(fonts,fallback){return (t,st)=>{const font=fontFor(fonts,st);return canEncode(font,t)?font.widthOfTextAtSize(t,st.size):fallback(t,st);};}
async function exportPDF(lib,model,fonts,doc,rasterize){
 const embedded=new Map();
 for(const commands of model.pages){
  const page=doc.addPage([model.width,model.height]);
  for(const c of commands){
   if(c.type==='text'){
    const f=fontFor(fonts,c.style),size=c.style.size;
    if(canEncode(f,c.text))page.drawText(c.text,{x:c.x,y:model.height-c.y-size,size,font:f,color:rgbHex(c.style.color,lib)});
    else{const raster=await rasterize(c.text,c.style);const img=await doc.embedPng(raster.bytes);page.drawImage(img,{x:c.x,y:model.height-c.y-raster.height,width:raster.width,height:raster.height});}
   }else if(c.type==='line')page.drawLine({start:{x:c.x,y:model.height-c.y},end:{x:c.x2,y:model.height-c.y2},color:rgbHex(c.color,lib),thickness:.75});
   else if(c.type==='rect')page.drawRectangle({x:c.x,y:model.height-c.y-c.h,width:c.w,height:c.h,color:rgbHex(c.fill,lib),borderColor:rgbHex(c.stroke,lib),borderWidth:.5});
   else if(c.type==='image'){if(!embedded.has(c.src))embedded.set(c.src,await doc.embedJpg(c.src));page.drawImage(embedded.get(c.src),{x:c.x,y:model.height-c.y-c.h,width:c.w,height:c.h});}
  }
 }
 return doc.save();
}
function requestBlobDownload(blob,name,env=global){
 const url=env.URL.createObjectURL(blob),a=env.document.createElement('a');a.href=url;a.download=name;a.style.display='none';env.document.body.appendChild(a);a.click();a.remove();
 // Android's WebView reads the Blob asynchronously. Keep it alive for the native handler.
 env.setTimeout(()=>env.URL.revokeObjectURL(url),120000);
}
const api={layoutDocument,wrapText,hasContent,safeName,fontsFor,makeMeasure,exportPDF,requestBlobDownload,fresh};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(!global.document)return;
function start(){
 const root=document.getElementById('create-pdf');if(!root)return;
 const $=s=>root.querySelector(s),canvas=$('#cp-canvas'),measureCanvas=document.createElement('canvas'),mc=measureCanvas.getContext('2d');
 const status=$('#cp-status'),blockArea=$('#cp-blocks');let blocks=[fresh('heading'),fresh('paragraph')],pageIndex=0,model=null,fonts=null,lib=global.PDFLib,renderTimer,renderToken=0,result=null,busy=false;
 const config=()=>({size:$('#cp-size').value,orientation:$('#cp-orientation').value,margin:$('#cp-margin').value,font:$('#cp-font').value,fontSize:+$('#cp-font-size').value,color:$('#cp-color').value,number:$('#cp-number').checked});
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const opts=(values,current)=>values.map(([k,v])=>'<option value="'+k+'"'+(k===current?' selected':'')+'>'+v+'</option>').join('');
 function setStatus(t,error=false){status.textContent=t;status.dataset.error=String(error);}
 function fontCss(st){return (st.bold?'bold ':'')+st.size+'px '+(fontFamilies[st.font]||fontFamilies.sans);}
 function fallback(t,st){mc.font=fontCss(st);return mc.measureText(t).width;}
 function measure(t,st){return fonts?makeMeasure(fonts,fallback)(t,st):fallback(t,st);}
 function button(action,label,i,extra=''){return '<button type="button" class="cp-button '+(action==='delete'?'cp-delete':'')+'" data-cp-action="'+action+'" data-index="'+i+'" '+extra+'>'+label+'</button>';}
 function field(i,key,value,rows=3){return '<textarea rows="'+rows+'" data-index="'+i+'" data-key="'+key+'" maxlength="40000" placeholder="'+(key==='caption'?'Image caption (optional)':'Write here…')+'" aria-label="'+(key==='caption'?'Image caption':'Block text')+'">'+esc(value)+'</textarea>';}
 function align(i,b){return '<label>Alignment<select data-index="'+i+'" data-key="align">'+opts([['left','Left'],['center','Center'],['right','Right']],b.align)+'</select></label>';}
 function renderBlocks(){
  blockArea.innerHTML=blocks.map((b,i)=>{
   let body='';
   if(b.type==='table'){
    const rows=b.cells;body='<div class="cp-table-scroll"><table class="cp-table"><tbody>'+rows.map((row,r)=>'<tr>'+row.map((v,c)=>'<'+(r===0?'th':'td')+'><textarea rows="1" maxlength="3000" data-index="'+i+'" data-cell="'+r+':'+c+'" aria-label="Row '+(r+1)+', column '+(c+1)+'">'+esc(v)+'</textarea></'+(r===0?'th':'td')+'>').join('')+'</tr>').join('')+'</tbody></table></div><div class="cp-table-actions">'+button('row-add','+ Row',i)+button('column-add','+ Column',i)+button('row-remove','− Last row',i)+button('column-remove','− Last column',i)+'</div>';
   }else if(b.type==='image'){
    body='<label>Choose image<input type="file" accept="image/jpeg,image/png,image/webp" data-index="'+i+'" data-key="image"></label>'+(b.src?'<img class="cp-image-preview" src="'+esc(b.src)+'" alt="Selected image">':'<p class="cp-placeholder">Add a JPG, PNG or WebP photo (up to 10 MB).</p>')+field(i,'caption',b.caption,1);
   }else if(b.type==='divider'||b.type==='break'){body='<div class="cp-placeholder">'+(b.type==='break'?'Start the following content on a new page.':'Horizontal line')+'</div>';}
   else{
    body=field(i,'text',b.text,b.type==='heading'||b.type==='signature'?1:3);
    const format=b.type==='list'?'<label>List style<select data-index="'+i+'" data-key="ordered">'+opts([['false','Bullets'],['true','Numbers']],String(b.ordered))+'</select></label>':align(i,b)+(b.type==='heading'?'<label>Heading size<select data-index="'+i+'" data-key="level">'+opts([['1','Title'],['2','Subheading']],String(b.level))+'</select></label>':b.type==='paragraph'?'<label>Weight<select data-index="'+i+'" data-key="bold">'+opts([['false','Regular'],['true','Bold']],String(b.bold))+'</select></label>':'');
    body+='<div class="cp-format">'+format+'</div>';
   }
   return '<section class="cp-block" data-type="'+b.type+'"><div class="cp-block-head"><strong>'+LABELS[b.type]+'</strong><div class="cp-block-actions">'+button('up','↑',i,'aria-label="Move block up"'+(i===0?' disabled':''))+button('down','↓',i,'aria-label="Move block down"'+(i===blocks.length-1?' disabled':''))+button('delete','×',i,'aria-label="Remove block"')+'</div></div>'+body+'</section>';
  }).join('');
 }
 const imageCache=new Map();
 function loadImage(src){if(!imageCache.has(src)){imageCache.set(src,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Could not read image.'));im.src=src;}));}return imageCache.get(src);}
 async function drawPreview(){
  const token=++renderToken;
  try{
   const docModel=layoutDocument(blocks,config(),measure);model=docModel;pageIndex=Math.max(0,Math.min(pageIndex,model.pages.length-1));
   const commands=model.pages[pageIndex],scale=1.5;
   const imgs=new Map();for(const c of commands)if(c.type==='image')imgs.set(c.src,await loadImage(c.src));
   if(token!==renderToken)return;
   canvas.width=Math.ceil(model.width*scale);canvas.height=Math.ceil(model.height*scale);
   const ctx=canvas.getContext('2d');ctx.scale(scale,scale);ctx.fillStyle='#fff';ctx.fillRect(0,0,model.width,model.height);
   for(const c of commands){
    if(c.type==='text'){ctx.font=fontCss(c.style);ctx.fillStyle=c.style.color;ctx.textBaseline='alphabetic';ctx.fillText(c.text,c.x,c.y+c.style.size);}
    else if(c.type==='rect'){ctx.fillStyle=c.fill;ctx.fillRect(c.x,c.y,c.w,c.h);ctx.strokeStyle=c.stroke;ctx.lineWidth=.5;ctx.strokeRect(c.x,c.y,c.w,c.h);}
    else if(c.type==='line'){ctx.strokeStyle=c.color;ctx.lineWidth=.75;ctx.beginPath();ctx.moveTo(c.x,c.y);ctx.lineTo(c.x2,c.y2);ctx.stroke();}
    else if(c.type==='image')ctx.drawImage(imgs.get(c.src),c.x,c.y,c.w,c.h);
   }
   $('#cp-page-count').textContent=(pageIndex+1)+' / '+model.pages.length;
   $('[data-cp-action="prev"]').disabled=pageIndex===0;$('[data-cp-action="next"]').disabled=pageIndex>=model.pages.length-1;
   $('#cp-preview-note').textContent=model.pages.length+' page'+(model.pages.length===1?'':'s')+' · '+(config().size==='letter'?'Letter':'A4')+' · '+config().orientation;
  }catch(e){setStatus(e.message,true);}
 }
 function edited(){result=null;$('[data-cp-action="again"]').hidden=true;clearTimeout(renderTimer);renderTimer=setTimeout(drawPreview,140);}
 function setView(view){$('.cp-workspace').dataset.view=view;root.querySelectorAll('.cp-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cpAction===view)));if(view==='preview')drawPreview();}
 function updateButtons(){root.querySelectorAll('[data-cp-action="download"]').forEach(b=>{b.disabled=busy||!lib;b.textContent=busy?'Creating PDF…':'Download PDF';});}
 function rasterize(text,st){
  const scale=3,w=Math.max(1,Math.ceil(fallback(text,st)+2)),h=Math.ceil(st.size*1.5+2),c=document.createElement('canvas');
  c.width=Math.ceil(w*scale);c.height=Math.ceil(h*scale);const ctx=c.getContext('2d');ctx.scale(scale,scale);ctx.font=fontCss(st);ctx.fillStyle=st.color;ctx.textBaseline='alphabetic';ctx.fillText(text,0,st.size);
  return {bytes:c.toDataURL('image/png'),width:w,height:h};
 }
 async function download(){
  if(busy)return;if(!lib){setStatus('PDF library could not load. Refresh and try again.',true);return;}if(!hasContent(blocks)){setStatus('Add some content before downloading.',true);return;}
  busy=true;updateButtons();setStatus('Creating your PDF…');
  try{
   const snapshot=structuredClone(blocks),settings=config(),name=safeName($('#cp-name').value),pdf=await lib.PDFDocument.create(),pdfFonts=await fontsFor(pdf,lib);
   const next=layoutDocument(snapshot,settings,makeMeasure(pdfFonts,fallback));
   pdf.setTitle(name.replace(/\.pdf$/i,''));pdf.setCreator('TyagiHub Create PDF');
   const bytes=await exportPDF(lib,next,pdfFonts,pdf,rasterize);
   const blob=new Blob([bytes],{type:'application/pdf'});
   result={blob,name};requestBlobDownload(blob,name);
   $('[data-cp-action="again"]').hidden=false;setStatus('PDF ready · '+next.pages.length+' page'+(next.pages.length===1?'':'s')+' · '+Math.max(1,Math.round(blob.size/1024))+' KB. Download requested.');
  }catch(e){setStatus('Could not create PDF: '+(e.message||'Try again.'),true);}
  finally{busy=false;updateButtons();}
 }
 function setBlocks(next,name){blocks=next;$('#cp-name').value=name;pageIndex=0;imageCache.clear();renderBlocks();edited();setStatus('Document ready to edit.');}
 function template(kind){
  const H=text=>({...fresh('heading'),text}),P=text=>({...fresh('paragraph'),text}),T=cells=>({...fresh('table'),cells}),S=text=>({...fresh('signature'),text});
  if(kind==='letter')return [H('Letter'),P('Date: \nTo: \nSubject: '),P('Dear Sir/Madam,\n\n'),S('Sincerely')];
  if(kind==='memo')return [H('Memorandum'),P('To: \nFrom: \nDate: \nSubject: '),P('Write your message here.'),S('Authorized signature')];
  if(kind==='invoice')return [H('Invoice'),P('Invoice no: \nDate: \nBill to: '),T([['Description','Qty','Rate','Amount'],['','','',''],['Total','','','']]),P('Payment details: '),S('Authorized signature')];
  if(kind==='resume')return [H('Your name'),P('Email: \nPhone: '),{...H('Profile'),level:2},P(''),{...H('Education'),level:2},P(''),{...H('Experience'),level:2},P(''),{...H('Skills'),level:2},P('')];
  return [fresh('heading'),fresh('paragraph')];
 }
 function reset(kind=''){if(hasContent(blocks)&&!confirm('Replace the current document? Download it first if needed.'))return false;setBlocks(template(kind),kind?kind[0].toUpperCase()+kind.slice(1):'My document');return true;}
 async function pickImage(el,b){
  const f=el.files?.[0];if(!f)return;
  if(f.size>10*1024*1024||!['image/jpeg','image/png','image/webp'].includes(f.type)){setStatus('Choose a JPG, PNG or WebP image under 10 MB.',true);return;}
  const url=URL.createObjectURL(f);
  try{
   const im=await new Promise((resolve,reject)=>{const n=new Image();n.onload=()=>resolve(n);n.onerror=()=>reject(Error('Unable to decode the photo.'));n.src=url;});
   const scale=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
   c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
   if(!blocks.includes(b))return;
   if(b.src)imageCache.delete(b.src);b.src=c.toDataURL('image/jpeg',.9);b.width=c.width;b.height=c.height;renderBlocks();edited();setStatus('Image added.');
  }catch(e){setStatus(e.message,true);}finally{URL.revokeObjectURL(url);}
 }
 root.addEventListener('click',e=>{
  const el=e.target.closest('[data-cp-action]');if(!el||!root.contains(el))return;const a=el.dataset.cpAction,i=+el.dataset.index,b=blocks[i];
  if(a==='download'){download();return;}if(a==='again'){if(result)requestBlobDownload(result.blob,result.name);return;}
  if(a==='editor'||a==='preview'){setView(a);return;}if(a==='prev'||a==='next'){pageIndex+=a==='prev'?-1:1;drawPreview();return;}
  if(a==='reset'){if(reset())$('#cp-template').value='';return;}
  if(a==='add'){if(blocks.length>=200){setStatus('Maximum 200 blocks per document.',true);return;}blocks.push(fresh($('#cp-add-type').value));renderBlocks();edited();blockArea.lastElementChild?.scrollIntoView({block:'nearest',behavior:'smooth'});return;}
  if(!b)return;
  if(a==='delete'){if(hasContent([b])&&!confirm('Remove this content block?'))return;if(b.src)imageCache.delete(b.src);blocks.splice(i,1);}
  else if(a==='up'&&i>0)[blocks[i-1],blocks[i]]=[b,blocks[i-1]];
  else if(a==='down'&&i<blocks.length-1)[blocks[i+1],blocks[i]]=[b,blocks[i+1]];
  else if(b.type==='table'){
   if(a==='row-add'&&b.cells.length<30)b.cells.push(Array(b.cells[0].length).fill(''));
   if(a==='column-add'&&b.cells[0].length<10)b.cells.forEach(r=>r.push(''));
   if(a==='row-remove'&&b.cells.length>1&&(!b.cells.at(-1).some(v=>v.trim())||confirm('Delete the last row and its contents?')))b.cells.pop();
   if(a==='column-remove'&&b.cells[0].length>1&&(!b.cells.some(r=>r.at(-1).trim())||confirm('Delete the last column and its contents?')))b.cells.forEach(r=>r.pop());
  }
  renderBlocks();edited();
 });
 root.addEventListener('input',e=>{
  const el=e.target,b=blocks[+el.dataset.index];
  if(b&&el.dataset.cell){const [r,c]=el.dataset.cell.split(':').map(Number);b.cells[r][c]=el.value;}
  else if(b&&el.dataset.key&&el.dataset.key!=='image'){const k=el.dataset.key;b[k]=['bold','ordered'].includes(k)?el.value==='true':k==='level'?+el.value:el.value;}
  else if(!['cp-size','cp-orientation','cp-margin','cp-font','cp-font-size','cp-color','cp-number','cp-name'].includes(el.id))return;
  edited();
 });
 root.addEventListener('change',e=>{const el=e.target;if(el.id==='cp-template'){if(!reset(el.value))el.value='';}else if(el.dataset.key==='image'&&blocks[+el.dataset.index])pickImage(el,blocks[+el.dataset.index]);else if(el.id.startsWith('cp-')&&el.id!=='cp-add-type')edited();});
 root.addEventListener('keydown',e=>{const el=e.target;if(!el.dataset.cell||e.shiftKey||!['Enter','Tab'].includes(e.key))return;const i=+el.dataset.index,b=blocks[i];let [r,c]=el.dataset.cell.split(':').map(Number);c++;if(c>=b.cells[0].length){c=0;r++;}if(r>=b.cells.length&&b.cells.length>=30)return;e.preventDefault();if(r>=b.cells.length){b.cells.push(Array(b.cells[0].length).fill(''));renderBlocks();edited();}root.querySelector('[data-index="'+i+'"][data-cell="'+r+':'+c+'"]')?.focus();});
 renderBlocks();updateButtons();drawPreview();
 if(lib)lib.PDFDocument.create().then(d=>fontsFor(d,lib)).then(f=>{fonts=f;drawPreview();}).catch(e=>setStatus('Font engine: '+e.message,true));
 else setStatus('PDF library could not load. Refresh and try again.',true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(typeof globalThis!=='undefined'?globalThis:this);
