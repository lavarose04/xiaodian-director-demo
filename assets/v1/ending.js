// Store the merchant's choice per template. Never infer an override from the last template.
function endingOn(p){
  if(p.briefVersion!==3)return true;
  return p.endModes?.[p.rhythmId]??['visual-impact','festive'].includes(p.rhythmId);
}
// Match the framing used for the reference shots, in 1080 × 1920 output pixels.
function endingLift(p){
  if(p.endLift===false)return 0;
  return ({'vibe-visit':46,festive:164,'visual-impact':154,'pain-point':96})[p.rhythmId]||0;
}
function endingToggle(p){
  return `<label class="ending-toggle"><span>片尾信息</span><input type="checkbox" role="switch" aria-label="显示片尾信息" ${endingOn(p)?'checked':''} onchange="toggleEnding(this.checked)"></label>`;
}
function endingFields(p,withStore=true){
  const field=(id,key,label,placeholder,max,required=false)=>`<label>${label} ${required?'<em>*</em>':'<small>选填</small>'}
    <input id="${id}" ${required?'required':''} maxlength="${max}" placeholder="${placeholder}" value="${escapeHtml(p[key]||'')}" oninput="editEnding('${key}',this.value)"></label>`;
  return `<div class="ending-fields ${withStore?'':'shop-info'}">
    ${withStore?field('store-name','storeName','店名','南门转角咖啡',100):''}
    ${p.rhythmId==='festive'?'':field('end-label','endLabel','片尾标签','例如 本店招牌',8)}
    ${p.rhythmId==='festive'?field('festival-date','festivalDate','限定日期','12月24日–25日',36,true):field('drink-price','price','价格','例如 18 元',20)}
    ${field('pickup','pickup','取餐方式','到店自取',36)}
  </div>`;
}
const endLayouts = {minimal:'极简留白', paper:'小店来信', cinema:'金线蝴蝶结'};
function layoutPicker(p,compact=false){
  return `<div class="end-layouts${compact?' compact':''}" role="group" aria-label="片尾样式">
    ${Object.entries(endLayouts).map(([id,name])=>`<button type="button" data-layout="${id}"
      aria-pressed="${id===(p.endLayout||'minimal')}" onclick="chooseEndLayout(this)">
      ${compact?'':'<span class="layout-crop" aria-hidden="true"><span class="layout-art"></span></span>'}
      <span>${name}</span></button>`).join('')}</div>`;
}
function chooseEndLayout(button){
  const key=button.dataset.layout;
  const d=document.querySelector('.ending-editor[open]');
  if(d){
    d.endingDraft.endLayout=key;
    previewEndingDraft(d);
  }else if(state.step===1){
    editCardField('endLayout',key);
  }
}
function endingReview(p,first=false){
  const on=endingOn(p);
  return `<section class="${first?'':'card-review '}ending-review">
    <div class="ending-layout ${on?'':'ending-off'}">
      <div class="ending-controls">
        <div class="ending-top">${endingToggle(p)}
          <span class="ending-note">${on?'最后 3 秒显示片尾 · 下载为预录样片':'保留原画面和口播字幕'}</span>
          <a href="static/samples/ending.html" target="_blank" rel="noopener" class="ending-compare">对比片尾样片 ↗</a>
        </div>
        ${on?layoutPicker(p)+endingFields(p,!first):''}
        ${on?`<label class="end-lift"><input type="checkbox" ${p.endLift!==false?'checked':''} onchange="editEnding('endLift',this.checked)">片尾画面上移，给文字留白</label>`:''}
        <small id="ending-warning" role="status"></small>
        ${p.copyNeedsReview?'<small>口播已保留，请核对日期、店名和发布文案。</small>':''}
      </div>
      <button type="button" class="ending-preview-link" onclick="zoomEnding(this)" aria-label="预览第三幕">
        <span class="ending-frame"><span class="ending-layer"></span></span>
        <span class="ending-action">预览第三幕<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M9 2h5v5m0-5L9 7M2 9v5h5m-5 0 5-5"/></svg></span>
      </button>
    </div>
  </section>`;
}
function endingSummary(p){
  return `<div class="ending-summary">
    <span>${endingOn(p)?'片尾已开启 · '+(endLayouts[p.endLayout]||endLayouts.minimal):'片尾已关闭'}</span>
    <button type="button" onclick="openEndingEditor()" aria-haspopup="dialog">编辑片尾</button>
    <small role="status" id="shot-ending-warning"></small>
    ${p.copyNeedsReview?'<small>请核对口播中的店名和日期</small>':''}
  </div>`;
}
function openEndingEditor(){
  const project=state;
  if(project.step!==2||project.isGeneratingCreative||project.voiceRefreshing)return showToast('请等待当前修改完成');
  const draft=pendingDetails();
  const d=boardDialog(`<div class="brief-dialog"><h3>编辑片尾</h3>
    <div class="ending-draft"></div>
    <footer><button type="button" onclick="this.closest('dialog').close()">取消</button>
    <button type="button" class="brief-primary" data-save-ending>保存片尾</button></footer></div>`);
  d.classList.add('ending-editor');
  d.setAttribute('aria-label','编辑片尾');
  d.endingDraft=draft;
  renderEndingDraft(d);
  d.querySelector('[data-save-ending]').onclick=async()=>{
    if(state!==project||state.step!==2)return d.close();
    const issue=endingIssue(draft);
    if(issue){
      d.querySelector('#festival-date')?.focus();
      return;
    }
    if(!await endingFits(d))return;
    const changes={};
    for(const key of ['storeName','price','pickup','festivalDate','endModes','endLayout','endLabel','endLift']){
      if(JSON.stringify(project[key])!==JSON.stringify(draft[key]))changes[key]=draft[key];
    }
    d.close();
    if(project.composition||project.pendingCard||project.pendingPromo!=null){
      project.pendingCard=Object.keys(changes).length?changes:null;
      saveCurrentDraftSilently();
      refreshEndingSummary();
      if(project.pendingCard||project.pendingPromo!=null)return updatePromo(project);
      return;
    }
    if('storeName' in changes||'festivalDate' in changes){
      invalidatePublishBrief(project);
      project.copyNeedsReview=true;
    }
    Object.assign(project,changes);
    if(project.creative.filmSettings)project.creative.filmSettings.festivalDate=project.festivalDate;
    project.briefRevision++;
    rememberStore(project);
    saveCurrentDraftSilently();
    refreshEndingSummary();
  };
}
function refreshEndingSummary(){
  const slot=document.querySelector('.ending-summary');
  if(slot)slot.outerHTML=endingSummary(pendingDetails());
  syncEnding();
  syncDirectorNarration();
  document.querySelector('.ending-summary button')?.focus({preventScroll:true});
}
function renderEndingDraft(d){
  d.querySelector('.ending-draft').innerHTML=endingReview(d.endingDraft);
  refreshEndingMedia(d.querySelector('.ending-frame'));
  previewEndingDraft(d);
}
function previewEndingDraft(d){
  updateProof(d,d.endingDraft);
}
function toggleEnding(on){
  const d=document.querySelector('.ending-editor[open]');
  const p=d?.endingDraft||pendingDetails();
  const modes={...p.endModes,[p.rhythmId]:on};
  if(d){
    p.endModes=modes;
    renderEndingDraft(d);
  }else{
    editCardField('endModes',modes);
    syncBriefFields();
  }
  document.querySelector('.ending-toggle input')?.focus({preventScroll:true});
}
function editEnding(key,value){
  const d=document.querySelector('.ending-editor[open]');
  if(!d)return editCardField(key,value);
  d.endingDraft[key]=value;
  previewEndingDraft(d);
}
function endingIssue(p){
  if(!endingOn(p))return '';
  if(p.rhythmId==='festive'&&!p.festivalDate?.trim())return '请填写限定日期，或关闭片尾信息';
  return '';
}
function endingMedia(src,label){
  const clip=state.clips?.[2]?.videoUrl;
  if(clip?.startsWith('/media/')&&!state.creative?.showBoards){
    const time=Math.max(0,directorTimeline()[2].duration-1.5);
    return {src:clip+'#t='+time,label:'原镜头 · 片尾预览',video:true};
  }
  return {src,label,video:false};
}
function endingMediaTag(media){
  const src=escapeHtml(media.src);
  return media.video?`<video muted playsinline preload="auto" src="${src}" aria-label="第三幕原镜头"></video>`:
    `<img src="${src}" alt="第三幕 · ${escapeHtml(media.label)}">`;
}
function endingFrame(src,label){
  const media=endingMedia(src,label);
  return `<div class="story-frames board-strip ending-strip"><button type="button" onclick="zoomEnding(this)" aria-label="放大第三幕片尾预览">
    <span class="ending-frame" data-source="${escapeHtml(media.label.split(' · ')[0])}">${endingMediaTag(media)}<span class="ending-layer"></span></span>
    <small>${escapeHtml(media.label)}</small></button></div>`;
}
function refreshEndingMedia(thumb){
  const board=document.querySelector('.ending-strip .ending-frame');
  const current=thumb.querySelector(':scope > img,:scope > video');
  if(board){
    const media=board.firstElementChild;
    if(current?.src!==media.src){
      current?.remove();
      const clone=media.cloneNode(true);
      delete clone.dataset.captured;
      thumb.prepend(clone);
    }
    thumb.dataset.source=board.dataset.source;
    return;
  }
  // Product name edits and unfinished boards can change the fallback without a render.
  const sample=typeof demoBoard==='function'?demoBoard(2):boardReference(2,true);
  const record=state.creative?.showBoards?boardRecord(state,2):null;
  const selected=record?.versions[record.pick]?.main;
  const media=endingMedia(selected||sample.images[0],selected?'商品预演':'样片示意');
  if(current?.getAttribute('src')!==media.src){
    current?.remove();
    thumb.insertAdjacentHTML('afterbegin',endingMediaTag(media));
  }
  thumb.dataset.source=media.label.split(' · ')[0];
}
function endingStatus(frame,p){
  const status=!endingOn(p)?'已关闭片尾信息':!p.productName.trim()?'示例品名 · 最后 3 秒':'最后 3 秒';
  return escapeHtml(frame.dataset.source)+' · '+status+' · 下载为预录样片';
}
function zoomEnding(button){
  const frame=button.querySelector('.ending-frame');
  const p=button.closest(".ending-editor")?.endingDraft||pendingDetails();
  const d=boardDialog(`<header><strong>第三幕预览</strong><button type="button" aria-label="关闭大图">关闭 ×</button></header>
    <small>${endingStatus(frame,p)}</small><small class="zoom-warning" role="status"></small>
    ${frame.dataset.source?.startsWith('样片')?eventSampleNote():''}`);
  d.classList.add('ending-zoom');
  d.setAttribute('aria-label','第三幕片尾预览');
  d.proofOwner=button.closest('.ending-editor,#brief-fields,.director-card');
  d.append(frame.cloneNode(true));
  d.querySelector('.zoom-warning').textContent=d.proofOwner?.querySelector('#ending-warning,#shot-ending-warning')?.textContent||'';
  if(endingOn(p)&&(state.step===1||button.closest('.ending-editor'))){
    d.insertAdjacentHTML('beforeend',layoutPicker(p,true));
  }
  d.querySelector('button').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d)d.close()};
}

// Static Pages preview. Draw only in this browser, using the production artwork.
const bowArt = new Image();
bowArt.src = 'assets/v1/bow.png?v=35';
async function bowProof(card) {
  await bowArt.decode();
  const canvas = document.createElement('canvas');
  canvas.width=1080; canvas.height=1920;
  const ctx=canvas.getContext('2d');
  const base=ctx.createLinearGradient(0,1460,0,1750);
  base.addColorStop(0,'rgba(23,19,17,0)');
  base.addColorStop(1,'#171311');
  ctx.fillStyle=base;
  if(card.lift)ctx.fillRect(0,1460,1080,460);
  ctx.drawImage(bowArt,0,0);
  function line(text,y,size,width,ink,weight=600,title=false){
    if(!text)return;
    for(;size>=30;size--){
      ctx.font=weight+' '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
      const m=ctx.measureText(text);
      const height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
      if(m.actualBoundingBoxLeft+m.actualBoundingBoxRight>width||height>size*1.08)continue;
      const x=Math.round(540+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2);
      if(title){
        // Font metrics can miss the antialiased edge by a pixel. Align actual ink
        // to the 35 px gap below the last gold pixel (row 1268).
        const strip=document.createElement('canvas');
        strip.width=1080;strip.height=144;
        const pen=strip.getContext('2d');
        pen.font=ctx.font;pen.fillStyle=ink;
        pen.fillText(text,x,Math.round(20+m.actualBoundingBoxAscent));
        const pixels=pen.getImageData(0,0,strip.width,strip.height).data;
        let i=3;
        while(i<pixels.length&&!pixels[i])i+=4;
        const first=Math.floor(i/(4*strip.width));
        ctx.drawImage(strip,0,1269+35+dy-first);
      }else{
        ctx.fillStyle=ink;
        ctx.fillText(text,x,Math.round(y-height/2+m.actualBoundingBoxAscent));
      }
      return;
    }
    throw Error('片尾信息过长，请精简后再试');
  }
  const price=/^\d+(\.\d+)?$/.test(card.price)?'¥'+card.price:card.price;
  const detail=card.festivalLabel?.replace(' · ','   /   ')||[card.endLabel,price].filter(Boolean).join('   /   ');
  const shop=[card.storeName,card.pickup].filter(Boolean).join(' · ');
  const dy=(shop?0:24)+(detail?0:24);
  line(card.productName,1348+dy,94,662,'#fffaf0',600,true);
  line(detail,1434+dy,44,660,'#ffe0a4');
  line(shop,detail?1500:1476,39,658,'#fffaf0',400);
  return canvas.toDataURL();
}
const endArt=new Map();
function loadEndArt(name){
  if(!endArt.has(name)){
    const img=new Image();
    img.src='assets/v1/endings/'+name+'.png';
    endArt.set(name,img);
  }
  return endArt.get(name);
}
async function drawProof(rhythm,card){
  if(card.layout==='cinema')return bowProof(card);
  const paper=card.layout==='paper';
  const tone=rhythm==='festive'?'festive':card.productName.includes('玫瑰')?'rose':'green';
  const art=loadEndArt(paper?tone:'minimal');
  const pin=card.storeName&&!paper?loadEndArt('pin'):null;
  await Promise.all([art.decode(),pin?.decode()]);
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1920;
  const ctx=canvas.getContext('2d');
  if(card.lift){
    const g=ctx.createLinearGradient(0,1460,0,1750);
    g.addColorStop(0,'rgba(23,19,17,0)');g.addColorStop(1,'#171311');
    ctx.fillStyle=g;ctx.fillRect(0,1460,1080,460);
  }
  ctx.drawImage(art,0,0);
  const shop=[card.storeName,card.pickup].filter(Boolean).join(' · ');
  let label=card.endLabel,value=/^\d+(\.\d+)?$/.test(card.price)?'¥'+card.price:card.price;
  if(rhythm==='festive'){
    const parts=card.festivalLabel.split(' · ');
    value=parts.pop();label=parts.join(' · ');
  }
  const detail=[label,value].filter(Boolean).join('  ·  ');
  function line(text,x,y,size,width,color,weight=600){
    if(!text)return 0;
    for(let px=Math.round(size*2);px>=30;px--){
      ctx.font=weight+' '+px+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
      const m=ctx.measureText(text);
      const w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
      if(w>width*2||h>size*2.16)continue;
      const left=Math.round(x*2+m.actualBoundingBoxLeft);
      ctx.fillStyle=color;
      ctx.fillText(text,left,Math.round(y*2-h/2+m.actualBoundingBoxAscent));
      return w/2;
    }
    throw Error('片尾信息过长，请精简后再试');
  }
  if(paper){
    ctx.translate(-20,1236);ctx.rotate(-Math.PI/120);
    const dy=(shop?0:20)-(detail?0:21);
    line(detail,52,34+dy,19,269,({festive:'#9c3022',rose:'#a03345',green:'#375837'})[tone]);
    line(card.productName,51,77+dy,42,278,'#36231b');
    if(shop){
      ctx.fillStyle='#bf9c80';ctx.fillRect(104,216+dy*2,536,2);
      line(shop,52,129+dy,18.7,270,'#58382b',500);
    }
  }else{
    const dy=(shop?0:19)-(detail?0:22);
    if(label&&value){
      const x=Math.round(61+line(label,41,623+dy,19,150,'#fffefa',500));
      ctx.fillRect(x*2,1230+dy*2,2,32);
      line(value,x+20,623+dy,20,410-x,'#fffefa',500);
    }else line(label||value,41,623+dy,19,380,'#fffefa',500);
    line(card.productName,39,680+dy,55,391,'#ffffff');
    if(pin)ctx.drawImage(pin,76,1458+dy*2);
    line(shop,pin?69:41,741+dy,20,360,'#ffce92',500);
  }
  return canvas.toDataURL();
}
const endProofs=new Map();
const endTimers=new WeakMap();
function previewCard(p){
  const sample={'visual-impact':'千目抹茶','pain-point':'生椰拿铁','vibe-visit':'玫瑰拿铁','festive':'太妃糖榛果拿铁'};
  return cardData({...p,productName:p.productName.trim()||sample[p.rhythmId]});
}
async function proofImage(rhythm,card){
  const key=JSON.stringify([rhythm,card]);
  if(endProofs.has(key))return endProofs.get(key);
  const task=drawProof(rhythm,card);
  endProofs.set(key,task);
  if(endProofs.size>12)endProofs.delete(endProofs.keys().next().value);
  try{return await task}catch(e){endProofs.delete(key);throw e}
}
// Validate the selected artwork even when the user clicks before the debounce ends.
async function endingFits(dialog=null){
  const owner=state, step=owner.step;
  const details=()=>dialog?.endingDraft||pendingDetails();
  const project=details();
  if(project.briefVersion!==3||!endingOn(project))return true;
  const card=cardData(project);
  const current=()=>owner===state&&state.step===step&&(!dialog||dialog.open)&&
    JSON.stringify(cardData(details()))===JSON.stringify(card);
  try{
    await proofImage(project.rhythmId,card);
    return current();
  }catch(e){
    if(current())showToast(e.message||'片尾暂时无法预览，请再试一次');
    return false;
  }
}
function updateCropSource(frame,choices){
  const media=frame?.querySelector(':scope > img,:scope > video');
  if(!media||!choices.length)return;
  const copy=src=>{
    for(const button of choices){
      const crop=button.querySelector('.layout-crop');
      let image=crop.querySelector('.backdrop');
      if(!image){
        image=new Image();image.alt='';image.className='backdrop';crop.prepend(image);
      }
      if(image.src!==src)image.src=src;
    }
  };
  if(media.tagName==='IMG')return copy(media.src);
  if(media.dataset.captured)return;
  // Use a single still from the video instead of loading three more players.
  media.dataset.captured='true';
  const capture=()=>{
    if(!media.isConnected||!media.videoWidth)return;
    const canvas=document.createElement('canvas');
    canvas.width=320;canvas.height=569;
    canvas.getContext('2d').drawImage(media,0,0,320,569);
    copy(canvas.toDataURL('image/jpeg',.88));
  };
  if(media.readyState>=2)capture();
  else media.addEventListener('loadeddata',capture,{once:true});
  media.addEventListener('seeked',capture,{once:true});
}
function updateProof(scope,p){
  const layer=scope.querySelector('.ending-layer');
  if(!layer)return;
  clearTimeout(endTimers.get(scope));
  const token=Symbol();
  scope.proofToken=token;
  const current=()=>scope.isConnected&&scope.proofToken===token;
  const card=previewCard(p),issue=endingIssue(p),rhythm=p.rhythmId;
  const warning=scope.querySelector('#ending-warning,#shot-ending-warning');
  const save=scope.querySelector('[data-save-ending]');
  const report=(msg,invalid=false)=>{
    if(warning)warning.textContent=msg||issue;
    const enlarged=document.querySelector('.ending-zoom[open]');
    if(enlarged?.proofOwner===scope)enlarged.querySelector('.zoom-warning').textContent=msg||issue;
    if(save)save.disabled=!!issue||invalid;
  };
  const zoom=document.querySelector('.ending-zoom[open]');
  const zoomHere=zoom?.proofOwner===scope;
  const choices=Array.from(scope.querySelectorAll('[data-layout]'));
  const frame=scope.querySelector('.ending-frame');
  const offset=-(card?.lift||0)/1920*100+'%';
  for(const el of [frame,...choices,zoomHere&&zoom.querySelector('.ending-frame')]){
    if(el)el.style.setProperty('--end-offset',offset);
  }
  updateCropSource(frame,choices);
  const select=btn=>btn.setAttribute('aria-pressed',String(btn.dataset.layout===card?.layout));
  choices.forEach(select);
  if(zoomHere)zoom.querySelectorAll('[data-layout]').forEach(select);
  report('');
  if(!card){layer.replaceChildren();return}
  const show=(slot,src)=>{
    if(!slot||slot.firstElementChild?.src===src)return;
    const img=new Image();img.alt='片尾信息 · '+card.productName;img.src=src;slot.replaceChildren(img);
  };
  const activeLayers=()=>{
    const big=document.querySelector('.ending-zoom[open]');
    const confirm=document.querySelector('.confirm-ending .ending-layer');
    return [layer,big?.proofOwner===scope&&big.querySelector('.ending-layer'),
      scope.matches('#brief-fields,.director-card')&&confirm].filter(Boolean);
  };
  const paint=async layout=>{
    const chosen=layout===card.layout;
    const art=choices.find(b=>b.dataset.layout===layout)?.querySelector('.layout-art');
    try{
      const src=await proofImage(rhythm,{...card,layout});
      if(!current())return;
      show(art,src);
      if(chosen)activeLayers().forEach(slot=>show(slot,src));
    }catch(e){
      if(!current())return;
      art?.replaceChildren();
      if(chosen){
        activeLayers().forEach(slot=>slot.replaceChildren());
        report(e.message||'暂时无法预览片尾',e.message?.includes('过长'));
      }
    }
  };
  const render=()=>{
    paint(card.layout);
    for(const btn of choices)if(btn.dataset.layout!==card.layout)paint(btn.dataset.layout);
  };
  if(endProofs.has(JSON.stringify([rhythm,card])))render();
  else endTimers.set(scope,setTimeout(render,160));
}
function syncEnding(){
  const link=document.querySelector('#brief-fields .ending-preview-link,.ending-strip');
  if(!link)return;
  if(state.step===1)refreshEndingMedia(link.querySelector('.ending-frame'));
  const scope=link.closest('#brief-fields')||document.getElementById('shot-ending-warning')?.closest('.director-card')||link.parentElement;
  updateProof(scope,pendingDetails());
}
