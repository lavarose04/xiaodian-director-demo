// Store the merchant's choice per template. Never infer an override from the last template.
function endingOn(p){
  if(p.briefVersion!==3)return true;
  return p.endModes?.[p.rhythmId]??['visual-impact','festive'].includes(p.rhythmId);
}
function endingToggle(p){
  return `<label class="ending-toggle"><input type="checkbox" role="switch" aria-label="显示片尾信息" ${endingOn(p)?'checked':''} onchange="toggleEnding(this.checked)"><span>显示片尾信息</span></label>`;
}
function endingFields(p){
  const field=(id,key,label,placeholder,max,required=false)=>`<label>${label} ${required?'<em>*</em>':'<small>选填</small>'}
    <input id="${id}" ${required?'required':''} maxlength="${max}" placeholder="${placeholder}" value="${escapeHtml(p[key]||'')}" oninput="editEnding('${key}',this.value)"></label>`;
  return `<div class="ending-fields">
    ${field('store-name','storeName','店名','南门转角咖啡',100,true)}
    ${p.rhythmId==='festive'?field('festival-date','festivalDate','限定日期','12月24日–25日',36,true):field('drink-price','price','价格','例如 18 元',20)}
    ${field('pickup','pickup','取餐方式','到店自取',36)}
  </div>`;
}
function endingReview(p){
  const on=endingOn(p);
  const open=on&&(p.rhythmId==='festive'||!p.storeName?.trim()||p.endingExpanded);
  return `<section class="card-review ending-review">
    <div class="ending-top">${endingToggle(p)}
      <span class="ending-note">${on?'最后 3 秒 · 文字叠在原画面上':'保留原画面和口播字幕'}</span>
      <button type="button" class="ending-preview-link" onclick="zoomEnding()">预览第三幕</button>
      ${on?`<button type="button" aria-expanded="${!!open}" aria-controls="ending-edit" onclick="expandEnding(this)">${open?'收起':'修改信息'}</button>`:''}
    </div>
    ${on?`<div id="ending-edit" ${open?'':'hidden'}>${endingFields(p)}</div>
     <div id="ending-brief" ${open?'hidden':''}>${escapeHtml(endingSummary(p))}</div>
     <small id="ending-warning" role="status"></small>`:''}
    ${p.copyNeedsReview?'<small>口播已保留，请核对日期、店名和发布文案。</small>':''}
  </section>`;
}
function endingSummary(p){
  const mid=p.rhythmId==='festive'?p.festival+'限定 · '+p.festivalDate:p.price;
  return [p.productName,mid,p.storeName,p.pickup].filter(Boolean).join(' · ');
}
function expandEnding(button){
  const edit=document.getElementById('ending-edit');
  edit.hidden=!edit.hidden;
  document.getElementById('ending-brief').hidden=!edit.hidden;
  state.endingExpanded=!edit.hidden;
  button.setAttribute('aria-expanded',String(!edit.hidden));
  button.textContent=edit.hidden?'修改信息':'收起';
}
function toggleEnding(on){
  const p=pendingDetails();
  const modes={...p.endModes,[p.rhythmId]:on};
  editEnding('endModes',modes);
  if(state.step===1){syncBriefFields();syncPromoActions()}
  else{
    state.endingExpanded=on;
    document.querySelector('.ending-review').outerHTML=endingReview(pendingDetails());
    syncEnding();
  }
  document.querySelector('.ending-toggle input')?.focus({preventScroll:true});
}
function editEnding(key,value){
  if(state.step===1)return editCardField(key,value);
  // A finished video stays playable until the merchant confirms recomposition.
  if(state.composition){
    editCardField(key,value);
  }else{
    if(key==='festivalDate'&&state.festivalDate!==value){
      if(state.festival==='冬至大寒')state.copyNeedsReview=true;
      if(state.creative.filmSettings)state.creative.filmSettings.festivalDate=value;
    }
    state[key]=value;state.briefRevision++;
    if(key==='festivalDate')invalidatePublishBrief(state);
    saveCurrentDraftSilently();
  }
  syncEnding();
}
function endingIssue(p){
  if(!endingOn(p))return '';
  if(!p.storeName?.trim())return '请填写店名，或关闭片尾信息';
  if(p.rhythmId==='festive'&&!p.festivalDate?.trim())return '请填写限定日期，或关闭片尾信息';
  return '';
}
function endingFrame(src,label){
  const url=state.clips?.[2]?.videoUrl;
  const actual=url?.startsWith('/media/')&&!state.creative?.showBoards;
  const still=actual?`<video muted playsinline preload="auto" src="${escapeHtml(url)}#t=${Math.max(0,directorTimeline()[2].duration-1.5)}" aria-label="第三幕原镜头"></video>`:
    `<img src="${escapeHtml(src)}" alt="第三幕 · ${escapeHtml(label)}">`;
  return `<div class="story-frames board-strip ending-strip"><button type="button" onclick="zoomEnding(this)" aria-label="放大第三幕片尾预览">
    <span class="ending-frame">${still}<span class="ending-layer"></span></span>
    <small>${actual?'原镜头 · 片尾预览':escapeHtml(label)}</small></button></div>`;
}
function zoomEnding(button=document.querySelector('.ending-strip button')){
  if(!button)return showToast('请先切换到样片，或生成第三幕预演图');
  const d=boardDialog('<button type="button" aria-label="关闭大图">关闭 ×</button>');
  d.classList.add('ending-zoom');
  d.setAttribute('aria-label','第三幕片尾预览');
  d.append(button.querySelector('.ending-frame').cloneNode(true));
  d.onclick=()=>d.close();
}
let proofTimer, proofRequest, proofUrl, proofKey;
function syncEnding(){
  const target=document.querySelector('.ending-strip .ending-layer');
  const p=pendingDetails(),issue=endingIssue(p);
  const brief=document.getElementById('ending-brief');
  if(brief)brief.textContent=endingSummary(p);
  const warning=document.getElementById('ending-warning');
  if(warning)warning.textContent=issue;
  clearTimeout(proofTimer);proofRequest?.abort();
  if(!target)return;
  const card=cardData(p);
  if(!card||issue){target.replaceChildren();return}
  const detail=card.festivalLabel||(/^[0-9]+(?:\.[0-9]+)?$/.test(card.price)?'¥'+card.price:card.price);
  target.innerHTML=`<span class="ending-copy"><b>${escapeHtml(card.productName)}</b>${detail?'<span>'+escapeHtml(detail)+'</span>':''}<em>${escapeHtml([card.storeName,card.pickup].filter(Boolean).join(' · '))}</em></span>`;
  if(typeof demoData==='function')return;
  const key=JSON.stringify([p.rhythmId,card]);
  const display=url=>{
    for(const layer of document.querySelectorAll('.ending-layer')){
      const img=new Image();img.alt='片尾信息 · '+card.productName;img.src=url;layer.replaceChildren(img);
    }
  };
  if(key===proofKey)return display(proofUrl);
  const controller=proofRequest=new AbortController();
  proofTimer=setTimeout(async()=>{
    try{
      const response=await fetch('/api/end-card/preview?rhythm='+encodeURIComponent(p.rhythmId),{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(card),signal:controller.signal});
      if(!response.ok)throw Error(response.status===422?'片尾信息过长，请精简后再试':'片尾暂用排版示意');
      const blob=await response.blob();
      if(!blob.type.startsWith('image/png'))throw Error('片尾暂用排版示意');
      if(controller.signal.aborted||!target.isConnected)return;
      if(proofUrl)URL.revokeObjectURL(proofUrl);
      proofKey=key;proofUrl=URL.createObjectURL(blob);display(proofUrl);
    }catch(e){if(!controller.signal.aborted&&warning)warning.textContent=e.message}
  },180);
}
