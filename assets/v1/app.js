const RHYTHM_TEMPLATES = [
      {id:'pain-point',name:'日常种草',why:'约朋友喝一杯',flow:'① 日常场景 → ② 饮品特写 → ③ 好友碰杯',productShotIndex:1,photoLabel:'镜头 2 实拍图',durations:[4,6,5],roles:['日常场景', '饮品特写', '好友碰杯'],sceneTypes:['campus','product','cheers']},
      {id:'visual-impact',name:'新品招牌',why:'展示用料和口感',flow:'① 饮品制作 → ② 细节特写 → ③ 品尝',productShotIndex:0,photoLabel:'镜头 1 实拍图',durations:[3,8,4],roles:['倒入', '细节特写', '喝一口'],sceneTypes:['product','detail','cheers']},
      {id:'vibe-visit',name:'氛围大片',why:'慢镜头拍出质感',flow:'① 环境空镜 → ② 细节慢镜 → ③ 人物品尝',productShotIndex:2,photoLabel:'镜头 3 主体参考',durations:[5,4,6],roles:['光穿过纱帘', '慢动作特写', '喝一口'],sceneTypes:['campus','detail','cheers']},
      {id:'festive',name:'节日限定',why:'介绍限定款或优惠',flow:'① 节日场景 → ② 饮品特写 → ③ 人物品尝',productShotIndex:0,photoLabel:'三镜主体参考',durations:[4,5,6],roles:['节日开场', '热气细节', '人物暖手'],sceneTypes:['product','detail','cheers']}
    ];
    const STILL_TEMPLATES = [
      {id:'pain-point',name:'场景种草',why:'没有新品和活动的日常',flow:'① 场景与饮品 → ② 商品微距 → ③ 静置尾卡',productShotIndex:1,photoLabel:'镜头 2 实拍图',durations:[4,6,5],roles:['日常场景与饮品','饮品分层微距','静置饮品与尾卡'],sceneTypes:['campus','product','cheers']},
      {id:'visual-impact',name:'上新亮相',why:'有新品或招牌时用',flow:'① 液体动力学 → ② 商业微距 → ③ 新品尾卡',productShotIndex:0,photoLabel:'镜头 1 实拍图',durations:[3,8,4],roles:['液体动力学钩子','商业微距大片','饮品与门店尾卡'],sceneTypes:['product','detail','cheers']},
      {id:'vibe-visit',name:'节点活动',why:'有活动或节日时用',flow:'① 节点光影 → ② 饮品微距 → ③ 活动尾卡',productShotIndex:2,photoLabel:'镜头 3 主体参考',durations:[5,4,6],roles:['节点饮品近景','饮品极近微距','活动信息尾卡'],sceneTypes:['campus','detail','cheers']}
    ];
    const BGM_TRACKS=[{id:'lofi',name:'轻拍 Lo-fi',sub:'轻快放松'},{id:'guitar',name:'咖啡馆木吉他',sub:'温暖治愈'},{id:'jazz',name:'午后暖调',sub:'慵懒校园'},{id:'funky',name:'活力鼓点 Funky',sub:'明亮有弹性 · 新品招牌推荐'},{id:'christmas',name:'雪夜暖灯',sub:'钢琴与铃声 · 圣诞限定'}];
    const VOICE_STYLES=[{id:'energetic',label:'元气种草'},{id:'friendly',label:'朋友安利'},{id:'gentle',label:'温柔治愈'}];
    const RHYTHM_VOICES={'visual-impact':'energetic','pain-point':'friendly','vibe-visit':'gentle','festive':'gentle'};
    const TWEAK_OPTIONS=['镜头更近','光线更亮','节奏更快','换个角度'];
    const classicLayout = () => false;
    const pendingShotUrl = index => sampleSegment(state,index);
    const STEP_NAMES=['填写信息','确认分镜','生成素材','预览导出'];
    const PRESET_VIDEOS=[];
    let SAMPLE_TEMPLATES = [];
    const samplePlayer = typeof SamplePreviewController === 'function' ? new SamplePreviewController(updateSampleIndicators) : null;
    let homeSamplePreviewId = null;

    function sampleAssetUrl(item,key) {
      return new URL(item[key],document.baseURI).href+(item.version?'?v='+encodeURIComponent(item.version):'');
    }
    function renderSampleTemplates(context) {
      return `<div class="sample-template-grid" data-sample-context="${context}">${SAMPLE_TEMPLATES.map(item => {
        const rhythm=getRhythm(item.rhythmId),product=PRODUCTS.find(p=>p.id===item.productId),home=context==='home',active=!home&&state.rhythmId===item.rhythmId;
        return `<article class="sample-template ${active?'is-selected':''}" data-sample-id="${item.rhythmId}" ${home&&classicLayout()?`onpointerenter="previewHomeSample('${item.rhythmId}',event)" onpointerleave="leaveHomeSample('${item.rhythmId}',event)" onfocusin="previewHomeSample('${item.rhythmId}',event)" onfocusout="leaveHomeSample('${item.rhythmId}',event)"`:''}>
          <div class="sample-media" style="--sample-poster:url('${escapeHtml(sampleAssetUrl(item,'poster'))}')">
            <button type="button" class="sample-select-surface" ${classicLayout()?`onclick="${home?'previewHomeSample':'selectSampleTemplate'}('${item.rhythmId}',event)"`:''} aria-label="预览${rhythm.name}样片" aria-pressed="${active}">
              ${item.available?`<video data-sample-video="${item.rhythmId}" src="${escapeHtml(sampleAssetUrl(item,'videoUrl'))}" poster="${escapeHtml(sampleAssetUrl(item,'poster'))}" muted loop playsinline preload="none" aria-label="${item.productName||product?.name||'饮品'}样片"></video>`:`<img src="${escapeHtml(sampleAssetUrl(item,'poster'))}" alt="${item.productName||product?.name||'饮品'}样片封面" />`}
              ${home&&item.available?`<img class="sample-static-poster" src="${escapeHtml(sampleAssetUrl(item,'poster'))}" alt="" aria-hidden="true" />`:''}
              ${sampleStrip(item)}<span class="sample-product-label">${escapeHtml(item.productName||product?.name||'饮品')}</span>
              <span class="sample-play-state">${item.available?'▶ 样片':'样片待补齐'}</span>
            </button>
            ${item.available?`<button type="button" class="sample-audio-button" aria-label="开启声音" aria-pressed="false" onclick="event.stopPropagation();toggleSampleAudio()" ${active?'':'hidden'}>${renderMuteSvg(true)}</button>`:''}
          </div>
          <div class="sample-footer"><div><h3>${rhythm.name}</h3><p>${escapeHtml(rhythm.why||item.subtitle)}</p></div>
            <button type="button" class="sample-use-button" onclick="${context==='home'?`useSampleTemplate('${item.rhythmId}')`:`selectSampleTemplate('${item.rhythmId}')`}">${context==='step1'&&active?'使用中':'选这个'}</button>
          </div>
        </article>`;
      }).join('')}</div>`;
    }
    function updateSampleIndicators({id,playing,muted}) {
      const card=document.querySelector(`[data-sample-id="${id}"]`);if(!card)return;
      const label=card.querySelector('.sample-play-state');if(label&&SAMPLE_TEMPLATES.find(t=>t.rhythmId===id)?.available)label.textContent=playing?'播放预览中':'▶ 样片';
      card.classList.toggle('is-playing',playing&&(!card.closest('[data-sample-context=home]')||homeSamplePreviewId===id));
      const button=card.querySelector('.sample-audio-button');
      if(!classicLayout()){
        if(button)button.hidden=!playing;
        card.querySelector('.sample-select-surface').setAttribute('aria-pressed',String(playing));
      }
      if(button){button.setAttribute('aria-label',muted?'开启声音':'静音');button.setAttribute('aria-pressed',String(!muted));button.innerHTML=renderMuteSvg(muted)}
    }
    function syncHomeSampleCards(id) {
      document.querySelectorAll('[data-sample-context="home"] [data-sample-id]').forEach(card=>{
        const active=card.dataset.sampleId===id;
        card.classList.toggle('is-previewing',active);
        card.classList.remove('is-playing');
        card.querySelector('.sample-select-surface')?.setAttribute('aria-pressed',String(active));
        const audio=card.querySelector('.sample-audio-button');if(audio)audio.hidden=!active;
        updateSampleIndicators({id:card.dataset.sampleId,playing:false,muted:true});
      });
    }
    function previewHomeSample(id,event) {
      if(state.step!==0||document.hidden||!samplePlayer||!SAMPLE_TEMPLATES.find(item=>item.rhythmId===id)?.available)return;
      if(event?.type==='pointerenter'&&(event.pointerType!=='mouse'||!window.matchMedia('(hover: hover)').matches))return;
      if(event?.type==='focusin'&&!event.target.matches(':focus-visible'))return;
      if(event?.type!=='click'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      if(homeSamplePreviewId===id&&samplePlayer.activeId===id&&(event?.type!=='click'||!samplePlayer.videos.get(id)?.paused))return;
      homeSamplePreviewId=id;
      syncHomeSampleCards(id);
      void samplePlayer.select(id,true);
    }
    function leaveHomeSample(id,event) {
      if(state.step!==0||(id&&homeSamplePreviewId!==id))return;
      if(event?.type==='pointerleave'){
        if(event.pointerType!=='mouse')return;
        if(event.currentTarget.contains(document.activeElement)&&document.activeElement?.matches(':focus-visible'))return;
      }
      if(event?.type==='focusout'){
        if(event.currentTarget.contains(event.relatedTarget))return;
        if(window.matchMedia('(hover: hover)').matches&&event.currentTarget.matches(':hover'))return;
      }
      homeSamplePreviewId=null;
      samplePlayer?.stop();
      syncHomeSampleCards(null);
    }
    // Playback is transient. Only the footer button commits a rhythm.
let sampleHoverTimer;
function stopSamplePreview(){
 clearTimeout(sampleHoverTimer);
 homeSamplePreviewId=null;
 samplePlayer?.stop();
 document.querySelectorAll('[data-sample-id]').forEach(card=>{
   updateSampleIndicators({id:card.dataset.sampleId,playing:false,muted:true});
 });
}
function bindSamplePreviews(){
 stopSamplePreview();
 const grid=document.querySelector('.sample-template-grid');
 if(!grid)return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 grid.onscroll=()=>{if(!matchMedia('(hover: hover)').matches)stopSamplePreview()};
 grid.querySelectorAll('[data-sample-id]').forEach(card=>{
   const id=card.dataset.sampleId;
   const surface=card.querySelector('.sample-select-surface');
   const play=()=>{
     if(!card.isConnected||document.hidden||!samplePlayer?.videos.has(id))return;
     homeSamplePreviewId=id;
     samplePlayer.videos.get(id).playbackRate=1;
     void samplePlayer.select(id,true);
   };
   card.onfocusout=e=>{if(!card.contains(e.relatedTarget)&&!card.matches(':hover')&&homeSamplePreviewId===id)stopSamplePreview()};
   card.onpointerenter=e=>{
     if(e.pointerType!=='mouse'||reduce.matches||homeSamplePreviewId===id)return;
     stopSamplePreview();
     sampleHoverTimer=setTimeout(play,150);
   };
   card.onpointerleave=e=>{if(e.pointerType==='mouse')stopSamplePreview()};
   surface.onclick=e=>{
     if(e.detail&&e.pointerType!=='touch'&&matchMedia('(hover: hover)').matches&&!reduce.matches)return;
     const wasPlaying=homeSamplePreviewId===id&&!samplePlayer.videos.get(id)?.paused;
     stopSamplePreview();
     if(!wasPlaying)play();
   };
 });
}

    function syncSamplePlayers(allowMotion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if(typeof disposeHome==="function")disposeHome();samplePlayer?.bind([...document.querySelectorAll('[data-sample-video]')].map(video=>[video.dataset.sampleVideo,video]));
      homeSamplePreviewId=null;
      if(!classicLayout()){bindSamplePreviews();if(!state.step)homeCards(document.querySelector(".home-inspiration .sample-template-grid"));return}
      if(state.step===0)syncHomeSampleCards(null);
      else if(state.step===1)samplePlayer?.select(state.rhythmId,allowMotion&&!document.hidden);
    }
    function selectSampleTemplate(id) {
      if(state.rhythmId===id){if(classicLayout())samplePlayer?.select(id,true);return}
      if(state.step===1&&document.getElementById('purpose-controls')){
        if(!preserveDirection())return;
        if(state.briefVersion===2 && (id==='vibe-visit')!==(state.rhythmId==='vibe-visit'))
          [state.storePromo,state.alternatePromo]=[state.alternatePromo||'',state.storePromo];
        state.rhythmId=getRhythm(id).id;applyRhythmAudioDefaults();invalidateBrief();
        document.querySelectorAll('[data-purpose]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.purpose===id)));
        document.getElementById('purpose-controls').innerHTML=purposeOptions();
        syncProductImageDOM();syncBriefFields();saveCurrentDraftSilently();return;
      }
      state.rhythmId=getRhythm(id).id;if(state.step===1){applyRhythmAudioDefaults();invalidateBrief();syncProductImageDOM();syncBriefFields();saveCurrentDraftSilently()}
      document.querySelectorAll('[data-sample-id]').forEach(card=>{
        const active=card.dataset.sampleId===id;card.classList.toggle('is-selected',active);
        if(!classicLayout()){
          card.querySelector('.sample-use-button').textContent=active?'使用中':'选这个';
          return;
        }
        card.querySelector('.sample-select-surface')?.setAttribute('aria-pressed',String(active));
        const audio=card.querySelector('.sample-audio-button');if(audio)audio.hidden=!active;
        const label=card.querySelector('.sample-play-state');if(label)label.textContent=SAMPLE_TEMPLATES.find(t=>t.rhythmId===card.dataset.sampleId)?.available?'▶ 样片':'样片待补齐';
        if(state.step===1)card.querySelector('.sample-use-button').textContent=active?'使用中':'选这个';
      });
      if(classicLayout())samplePlayer?.select(id,true);
    }
    function toggleSampleAudio(){samplePlayer?.toggleMute()}
    function useSampleTemplate(id) {
      const sample=SAMPLE_TEMPLATES.find(t=>t.rhythmId===id);if(!sample)return;
      const product=PRODUCTS.find(p=>p.id===sample.productId);if(!product)return;
      if(!classicLayout())return adoptStyle(id);enterWithProduct(state.heroInput||'',id,true);state.rhythmId=id;applyRhythmAudioDefaults();render();
    }

    function purposePicker(){
      if(state.briefVersion===3)return templateChoices(true);
      const items=[
        ['visual-impact','拍新品或招牌','<path d="M8 12h15l-2 15H10zM6 9h18m-9 0 2-6h5M10 17q4-2 6 0t6 0M26 12v6m-3-3h6"/>'],
        ['pain-point','选个日常时刻','<path d="M5 15h18v3a9 9 0 0 1-18 0zM23 16h2a4 4 0 1 1-4 6M4 28h22M10 11c4-4-3-4 1-8m5 8c4-4-3-4 1-8"/>'],
        ['vibe-visit','宣传限时优惠','<rect x="4" y="6" width="24" height="22" rx="4"/><path d="M10 3v6m12-6v6M4 12h24m-9 5-6 6m0-6h.1m5.9 6h.1"/>']
      ];
      return `<div class="purpose-picker"  role="group" aria-label="选择拍摄模板">${items.map(([id,sub,shape])=>
        `<button type="button" data-purpose="${id}" aria-pressed="${state.rhythmId===id}" onclick="selectSampleTemplate(this.dataset.purpose)">
          <svg viewBox="0 0 32 32" aria-hidden="true">${shape}</svg>
          <span><strong>${getRhythm(id).name}</strong><small>${sub}</small></span>
          <i aria-hidden="true"></i>
        </button>`).join('')}</div>`;
    }
    function syncTemperature(){
      if(state.rhythmId!=='festive')return;
      const ice=/冰|冷萃|冷泡|iced|cold/i.test(state.productName);
      if(ice&&state.temperature==='hot')state.temperature='auto';
      const controls=document.getElementById('purpose-controls');
      if(controls)controls.innerHTML=purposeOptions();
    }
    function filmLabel(project){
      if(project.rhythmId!=='festive')return '';
      const name=project.festival;
      return FestivalCalendar.known(name)?name+'限定':name;
    }
    function festivalName(name){
      return ({'冬至大寒':'冬至 / 大寒','元旦跨年':'元旦 / 跨年','圣诞':'圣诞节'})[name]||name;
    }
    function customFestival(){
      const project=state,review=state.step===2;
      const existing=FestivalCalendar.known(project.festival)?'':project.festival;
      const dateField=review&&endingOn(pendingDetails());
      const d=boardDialog(`<form class="brief-dialog">
        <h3>自定义节日或活动</h3>
        <label>活动名称<input autofocus required id="custom-event" maxlength="18" value="${escapeHtml(existing)}" placeholder="例如 三周年店庆、七夕、毕业季"></label>
        ${dateField?`<label>片尾限定日期<input required id="custom-date" maxlength="36" placeholder="例如 6月18日–20日" value="${escapeHtml(existing?pendingDetails().festivalDate:'')}"></label>`:''}
        <p>${review?'更换活动会重新生成分镜和口播，可撤回。':'日期在片尾信息中填写。演示版使用预录样片。'}</p>
        <footer><button type="button" onclick="this.closest('dialog').close()">取消</button><button class="brief-primary">${review?'更新分镜':'使用这个活动'}</button></footer>
      </form>`);
      d.setAttribute('aria-label','自定义节日或活动');
      const field=d.querySelector('#custom-event');
      field.oninput=()=>field.setCustomValidity('');
      d.querySelector('form').onsubmit=e=>{
        e.preventDefault();
        const name=field.value.trim(),date=d.querySelector('#custom-date');
        if(!/^[\p{L}\p{N}_ ·&+、/（）()！!—-]+$/u.test(name)||!/[\p{L}\p{N}]/u.test(name)){
          field.setCustomValidity('请用文字或数字填写活动名称');field.reportValidity();return;
        }
        if(date&&!date.value.trim()){date.value='';date.reportValidity();return}
        d.close();
        if(project!==state)return;
        const settings=FestivalCalendar.known(name)?FestivalCalendar.pick(state.shopType,name):
          {festival:name,festivalDate:name===existing?pendingDetails().festivalDate:'',festivalYear:null};
        if(date)settings.festivalDate=date.value.trim();
        if(review)return switchRhythmInStep2('festive',settings);
        if(!preserveDirection())return;
        invalidateBrief();
        Object.assign(state,settings,{draftStarted:true});
        applyRhythmAudioDefaults();render();saveCurrentDraftSilently();
        document.getElementById('festival-date')?.focus();
      };
    }
    function purposeOptions(){
      if(state.briefVersion===3){
        const template=getRhythm(state.rhythmId);
        if(state.rhythmId!=='festive')return `<div class="film-line"><span>${template.flow}</span></div>`;
        const custom=!FestivalCalendar.known(state.festival);
        const names=FestivalCalendar.suggestions(state.shopType);
        if(!custom&&!names.includes(state.festival))names.push(state.festival);
        const group=(name,title,options)=>`<div class="purpose-choice" role="radiogroup" aria-label="${title}"><strong>${title}</strong>
          ${options.map(([v,label])=>`<label><input type="radio" name="${name}" value="${v}" ${state[name]===v?'checked':''} onchange="chooseBriefOption(this.name,this.value)"><span>${label}</span></label>`).join('')}</div>`;
        return `<div class="film-choices"><div class="event-picks">${group('festival','节日 / 活动',names.map(v=>[v,festivalName(v)]))}
          <button class="custom-event" aria-haspopup="dialog" aria-pressed="${custom}" type="button" onclick="customFestival()">${custom?escapeHtml(state.festival)+' · 编辑':'＋ 自定义'}</button></div>
          ${group('temperature','饮品温度',[['auto','自动识别'],['hot','热饮'],['cold','冰饮']])}</div>
          <div class="film-line"><span>${template.flow}</span></div>`;
      }
      const [key,label,choices]={
        'visual-impact':['productKind','主推饮品',['新品','招牌']],
        'pain-point':['scene','饮用场景',['早八','饭后','熬夜复习']],
        'vibe-visit':['occasion','活动节点',['元旦','期末周']]
      }[state.rhythmId];
      return `<div class="purpose-choice" role="radiogroup" aria-label="${label}"><strong>${label}</strong>
        ${choices.map(v=>`<label><input type="radio" name="${key}" value="${v}" ${state[key]===v?'checked':''} onchange="chooseBriefOption(this.name,this.value)"><span>${v}</span></label>`).join('')}
      </div>`;
    }
    // A change in direction starts a new draft. Keep existing jobs, edits and footage with their original draft.
    function preserveDirection(){
      if(!state.creative)return true;
      if(state.autoSaveStatus==='error'){showToast('原稿还没保存，请先检查浏览器存储空间');return false}
      state=copyBrief(state);
      showToast('已另存新草稿，原分镜可在草稿箱找回');
      return true;
    }
    function copyBrief(source){
      const copy=createInitialState();
      for(const k of ['briefVersion','endModes','endLayout','endLabel','showOffer','endLift','season','shopType','festival','festivalDate','festivalYear','temperature','productName','tags','customTags','suggestedTags','nameEdited','tagsEdited','storeName','price','pickup','productKind','scene','occasion','storePromo','alternatePromo','rhythmId','voiceStyle','desiredBgm','productImageUrl','imageSource','imageCropCenter','imageCropSource','imageQuality','imageAutofillApplied','isSampleImage'])
        if(k in source)copy[k]=structuredClone(source[k]);
      Object.assign(copy,source.pendingCard,{storePromo:source.pendingPromo??source.storePromo,step:1,maxStep:1,draftStarted:true});
      copy.shopType=normalizeShopType(source.shopType);
      copy.player.bgm=source.player.bgm;
      return copy;
    }
    function cardData(project){
      if(!endingOn(project)||(project.briefVersion!==3&&!project.storeName?.trim()))return undefined;
      if(project.briefVersion===3)return {style:'light',layout:project.endLayout||'minimal',
        lift:endingLift(project),endLabel:project.rhythmId==='festive'?'':project.endLabel?.trim()||'',productName:project.productName.trim(),storeName:project.storeName?.trim()||'',
        pickup:project.pickup?.trim()||'',price:project.price?.trim()||'',
        offer:project.showOffer?project.storePromo?.trim()||'':'',
        festivalLabel:project.rhythmId==='festive'?[filmLabel(project),project.festivalDate?.trim()].filter(Boolean).join(' · '):''};
      const event=project.rhythmId==='vibe-visit';
      return {productName:project.productName.trim(),storeName:project.storeName.trim(),
        price:event?'':project.price?.trim()||'',pickup:project.pickup?.trim()||'',
        productKind:project.rhythmId==='visual-impact'?project.productKind||'新品':'新品',
        scene:project.rhythmId==='pain-point'?project.scene||'饭后':'',
        storePromo:event?project.storePromo?.trim()||'':''};
    }
    function cardText(project){
      if(!endingOn(project))return '<small>不显示片尾信息</small>';
      const card=cardData(project.briefVersion===3?project:{...project,storeName:project.storeName?.trim()||'店名'});
      const prefix=project.briefVersion===3?'':project.rhythmId==='visual-impact'?card.productKind+' · ':card.scene?card.scene+'来一杯 · ':'';
      const detail=card.festivalLabel|| (project.briefVersion!==3&&project.rhythmId==='vibe-visit'?card.storePromo||'活动内容':/^\d+(\.\d+)?$/.test(card.price)?'¥'+card.price:card.price);
      return `<strong>${escapeHtml(prefix+(card.productName||'饮品名'))}</strong>${detail?'<span>'+escapeHtml(detail)+'</span>':''}<small>${escapeHtml([card.storeName,card.pickup].filter(Boolean).join(' · '))}</small>`;
    }
    function cardPreview(project){
      if(project.briefVersion===3)return '';
      if(!cardData(project))return '';
      return `<section class="card-review"><div class="card-review-title"><b>第三幕尾卡</b><small>最后 ${getRhythm(project.rhythmId).durations[2]} 秒</small></div>
        <div class="card-review-text">${cardText(project)}</div>
        <button type="button" onclick="editPromo()">修改信息</button>
        ${project.copyNeedsReview?'<p class="copy-warning">已保留原口播和字幕，开拍前请核对店名和优惠。</p>':''}</section>`;
    }
    function pendingDetails(){
      return {...state,...state.pendingCard,storePromo:state.pendingPromo??state.storePromo};
    }
    // The creative flow only has a distinct campus branch. Keep legacy values
    // readable in old drafts, but present one clear non-campus option here.
    const SHOP_TYPES=[['general','普通门店'],['campus','校园店']];
    function normalizeShopType(value){return value==='campus'?'campus':'general'}
    function selectShopType(value){
      value=normalizeShopType(value);
      if(value===normalizeShopType(state.shopType)||!preserveDirection())return;
      state.shopType=value;
      if(!state.festival)Object.assign(state,FestivalCalendar.pick(value));
      state.draftStarted=true;invalidateBrief();render();saveCurrentDraftSilently();
      document.querySelector('[data-shop][aria-pressed="true"]')?.focus({preventScroll:true});
    }
    function briefFields(){
      const event=state.briefVersion===2&&state.rhythmId==='vibe-visit',draft=pendingDetails();
      const promo=`<div class="brief-wide"><label for="store-promo-input">${event?'活动内容 <em>*</em>':'活动内容 <span>仅用于发布文案</span>'}</label>
        <input id="store-promo-input" ${event?'required':''} maxlength="36" value="${escapeHtml(draft.storePromo||'')}" oninput="onStorePromoInput(this.value)" placeholder="第二杯半价，1 月 1 日–3 日">
        ${event?'<small>用逗号隔开优惠和日期，口播会分两句读出。</small>':''}</div>`;
      if(state.briefVersion===3)return `<div id="brief-fields">
        <div class="brief-heading"><b>门店信息</b><small>校园店会使用校园场景表达</small></div>
        <div class="shops" role="group" aria-label="门店场景">${SHOP_TYPES.map(([key,label])=>`<button type="button" data-shop="${key}" aria-pressed="${normalizeShopType(draft.shopType)===key}" onclick="selectShopType(this.dataset.shop)">${label}</button>`).join('')}</div>
        <div class="ending-fields merchant-fields">
          ${shopField(draft,'store-name','storeName','店名','例如 南门转角咖啡',100)}
          ${shopField(draft,'drink-price','price','商品售价','例如 18 元',20)}
          <label>活动优惠 <small>选填</small>
            <input id="store-promo-input" maxlength="36" aria-describedby="offer-hint" value="${escapeHtml(draft.storePromo||'')}" placeholder="例如 第二杯半价" oninput="onStorePromoInput(this.value)">
            <small id="offer-hint">${draft.rhythmId==='vibe-visit'?'用于发布文案，口播不提优惠':'可用于口播和发布文案'}</small>
          </label>
        </div>
        ${endingReview(draft,true)}
        <p id="promo-impact" hidden></p></div>`;
      return `<div id="brief-fields">
        <div class="brief-heading"><b>片尾信息</b><small>店名会在确认后自动记住</small></div>
        <div class="brief-grid">
          <div><label for="store-name">店名 <em>*</em></label><input id="store-name" required maxlength="100" value="${escapeHtml(draft.storeName||'')}" oninput="editCardField('storeName',this.value)" placeholder="南门转角咖啡"></div>
          ${state.rhythmId==='festive'?`<div><label for="festival-date">限定日期 <em>*</em></label><input id="festival-date" required maxlength="36" value="${escapeHtml(draft.festivalDate)}" oninput="editCardField('festivalDate',this.value)"></div>`:event?'':`<div><label for="drink-price" >价格 <span>选填</span></label><input id="drink-price" maxlength="20" value="${escapeHtml(draft.price||'')}" oninput="editCardField('price',this.value)" placeholder="例如 18 元"></div>`}
          <div class="${event?'':'brief-wide'}"><label for="pickup">取餐方式 <span>选填</span></label><input id="pickup" maxlength="36" value="${escapeHtml(draft.pickup||'')}" oninput="editCardField('pickup',this.value)" placeholder="到店自取"></div>
          ${event?promo:`<details class="brief-wide" ${draft.storePromo?'open':''}><summary>补充活动文案（选填）</summary>${promo}</details>`}
        </div><p id="promo-impact" hidden></p></div>`;
    }
    function syncBriefFields(){
      const slot=document.getElementById('brief-fields');
      if(slot){slot.outerHTML=briefFields();syncPromoActions()}
    }
    function chooseBriefOption(key,value){
      if(!preserveDirection()){render();return}
      if(key==='festival'){
        invalidateBrief();Object.assign(state,FestivalCalendar.pick(state.shopType,value),{draftStarted:true});applyRhythmAudioDefaults();
        document.getElementById('purpose-controls').innerHTML=purposeOptions();syncBriefFields();saveCurrentDraftSilently();return;
      }
      if(key==='temperature'&&value==='hot'&&/冰|冷萃|冷泡|iced|cold/i.test(state.productName)){
        value='cold';showToast('品名中有冰饮标记，已使用冰饮镜头');
      }
      state[key]=value;
      if(key==='temperature'&&value==='cold')document.querySelector('#purpose-controls input[value="cold"]').checked=true;
      state.draftStarted=true;invalidateBrief();saveCurrentDraftSilently();syncDraftBadge();
    }
    function rememberStore(project){
      preferences.shopType=normalizeShopType(project.shopType);
      if(project.storeName?.trim()){preferences.storeName=project.storeName.trim();preferences.confirmedShop=true}
      try{localStorage.setItem('xd_preview_v1_settings_v5',JSON.stringify(preferences))}catch{showToast('本次店名仅在当前页面生效')}
    }
    function editCardField(key,value){
      state.draftStarted=true;
      if(state.creative){
        const pending={...state.pendingCard,[key]:value};
        state.pendingCard=Object.keys(pending).some(k=>pending[k]!==state[k])?pending:null;
      }else{state[key]=value;invalidateBrief()}
      syncPromoActions();saveCurrentDraftSilently();
    }
    function validateBriefForm(project){
      const store=project.pendingCard?.storeName??project.storeName;
      const promo=(project.pendingPromo??project.storePromo??'').trim();
      const issue=!endingOn({...project,...project.pendingCard})?null:project.briefVersion!==3&&!store?.trim()?['store-name','请先填写店名']:
        project.rhythmId==='festive'&&!(project.pendingCard?.festivalDate??project.festivalDate)?.trim()?['festival-date','请填写限定日期']:
        project.briefVersion===2&&project.rhythmId==='vibe-visit'&&(!promo||promo.length>36)?['store-promo-input','请填写活动内容和时段，最多 36 个字符']:null;
      if(!issue)return true;
      if(project.step!==1)goToStep(1);
      const input=document.getElementById(issue[0]);
      if(input){
        input.setAttribute('aria-invalid','true');input.focus();
        input.addEventListener('input',()=>input.removeAttribute('aria-invalid'),{once:true});
      }
      showToast(issue[1]);return false;
    }

    function onStorePromoInput(value){
      value=value.slice(0,100);
      if(state.creative)state.pendingPromo=value===state.storePromo?null:value;
      else {state.storePromo=value;invalidateBrief()}
      if(state.briefVersion===3&&!value.trim()&&pendingDetails().showOffer){
        editCardField('showOffer',false);
        return;
      }
      syncPromoActions();
      saveCurrentDraftSilently();
    }
    function applyImageSuggestions(project, quality) {
      if(!['pass','warn'].includes(quality.status)||quality.fallback)return;
      let changed=false;
      if(!project.nameEdited&&quality.suggested_name){project.productName=quality.suggested_name;changed=true;const input=state===project?document.getElementById('step1-product-input'):null;if(input){input.value=project.productName;pulseAutofill(input)}}
      const tags=normalizeImageTags(quality.suggested_tags).slice(0,2);
      if(!project.tagsEdited&&tags.length){project.suggestedTags=tags;changed=true;if(state===project&&project.step===1)syncSellingTags()}
      if(changed){if(state===project)syncTemperature();project.imageAutofillApplied=true;if(state===project){const hint=document.getElementById('image-autofill-hint');if(hint)hint.hidden=false;const tags=document.getElementById('selling-tag-group');if(tags)pulseAutofill(tags)}}
    }
    function normalizeImageTags(tags){
      if(!Array.isArray(tags))return [];
      const clean=tags.filter(tag=>typeof tag==='string'&&tag.trim()).map(tag=>tag.trim().slice(0,24));
      return [...new Set(clean.map(tag=>tag==='冰爽清爽'?'冰爽清凉':tag))];
    }
    function pulseAutofill(node){node=node.closest?.('.autofill-field')||node;node.classList.add('is-autofilled');setTimeout(()=>node.classList.remove('is-autofilled'),900)}

    function publishOffer(project){
      const label=project.rhythmId==='festive'?[filmLabel(project),project.festivalDate].filter(Boolean).join(' · '):'';
      return [label,project.storePromo].filter(Boolean).join('，');
    }
    function publishBriefKey(project){return JSON.stringify([project.productName,project.tags,project.rhythmId,publishOffer(project)])}
    function publishCopyKey(project){return JSON.stringify([publishBriefKey(project),project.creative?.voiceover||''])}
    function invalidatePublishBrief(project){
      if(project.copyNeedsReview)return;
      if(project.publishSourceBrief&&project.publishSourceBrief!==publishBriefKey(project)){
        Object.assign(project,{publishCopy:null,publishKey:null,publishEdited:false,publishSourceBrief:null,publishMessage:'',publishFailedKey:null,publishCopied:false});
        project.publishEditVersion=(project.publishEditVersion||0)+1;
      }
    }
    function publishCopyText(project=state){const c=project.publishCopy;return c?`${c.body}\n\n${c.tags.join(' ')}`:''}
    function renderPublishCopy(project=state) {
      const copy=project.publishCopy;
      return `<section id="publish-copy-card" class="publish-copy-card" aria-busy="${Boolean(project.publishRefreshing)}">
        ${project.copyNeedsReview?'<p class="copy-warning">此前仅更新了片尾信息，发布前请核对口播、字幕和文案里的店名及优惠。</p>':''}
        <div class="publish-copy-heading"><h3>通用发布文案</h3><span>已单独编辑的平台不受影响</span><button type="button" onclick="ensurePublishCopy(state,true)" ${project.publishRefreshing?'disabled':''}>${project.publishRefreshing?'生成中…':'换一条'}</button></div>
        ${copy?`<textarea aria-label="平台发布文案" oninput="editPublishCopy(this.value)" maxlength="300">${escapeHtml(copy.body)}</textarea><div class="publish-copy-tags">${copy.tags.map(tag=>`<span>${escapeHtml(tag)}</span>`).join('')}</div>`:`<p class="publish-copy-placeholder" role="status">${project.publishMessage?escapeHtml(project.publishMessage):'正在写一段适合发布的文案…'}</p>`}
        <div class="publish-copy-actions"><span role="status">${project.publishCopied?'✓ 已复制，可直接去发布':escapeHtml(project.publishMessage||'')}</span><button type="button" onclick="copyPublishCopy()" ${!copy?'disabled':''}>${project.publishCopied?'✓ 已复制':'一键复制文案'}</button></div>
      </section>`;
    }
    function syncPublishCopy(project) {
      if(state!==project||project.step!==4)return;const node=document.getElementById('publish-copy-card');if(!node)return;
      const editor=node.querySelector('textarea'),focused=editor&&document.activeElement===editor,selection=focused?[editor.selectionStart,editor.selectionEnd,editor.scrollTop]:null;
      const holder=document.createElement('template');holder.innerHTML=renderPublishCopy(project);node.replaceWith(holder.content.firstElementChild);
      if(selection){const next=document.querySelector('#publish-copy-card textarea');next?.focus({preventScroll:true});next?.setSelectionRange(selection[0],selection[1]);if(next)next.scrollTop=selection[2]}
      updateExportState(project);
    }
    async function ensurePublishCopy(project,force=false) {
      invalidatePublishBrief(project);
      if(!project.creative||project.publishRefreshing||(!force&&project.copyNeedsReview&&project.publishCopy))return;
      const key=publishCopyKey(project),brief=publishBriefKey(project);
      if(!force&&((project.publishCopy&&project.publishKey===key)||(project.publishEdited&&(!project.publishSourceBrief||project.publishSourceBrief===brief))||project.publishFailedKey===key))return;
      project.publishSourceBrief=brief;
      const version=project.publishEditVersion||0;project.publishRefreshing=true;project.publishMessage='';syncPublishCopy(project);
      try {
        const copy=await demoData('/publish-copy',{productName:project.productName,sellingPoints:project.tags.filter(tag=>!SCENE_TAGS.includes(tag)),rhythmId:project.rhythmId,voiceover:project.creative.voiceover,storePromo:publishOffer(project)||undefined});
        if(key!==publishCopyKey(project))return;
        if((project.publishEditVersion||0)!==version){project.publishMessage='已保留你刚修改的文案';return}
        project.publishCopy=copy;project.publishKey=key;project.publishEdited=false;project.publishCopied=false;project.publishFailedKey=null;
        saveCurrentDraftSilently(project);
      }catch(error){project.publishMessage=error.message;project.publishFailedKey=key}
      finally{project.publishRefreshing=false;syncPublishCopy(project);if(project.creative&&key!==publishCopyKey(project)&&project.step===4)void ensurePublishCopy(project)}
    }
    function editPublishCopy(value){state.publishCopied=false;state.publishCopy.body=value;state.publishEdited=true;state.publishSourceBrief=publishBriefKey(state);state.publishKey=publishCopyKey(state);state.publishEditVersion=(state.publishEditVersion||0)+1;saveCurrentDraftSilently()}
    async function copyPublishCopy(){
      const project=state,text=publishCopyText(project);if(!text)return;
      try{await navigator.clipboard.writeText(text);project.publishCopied=true;syncPublishCopy(project);showToast('文案已复制');setTimeout(()=>{project.publishCopied=false;syncPublishCopy(project)},1800)}catch{showToast('复制未完成，请选中文案后复制')}
    }

    let templateSaving = false;
    let runLoadVersion = 0;
    let preferences=loadSettings();
    const overlayFocus=new Map();
    let savePulseTimer;


    const delayDemo=async ms=>{await new Promise(resolve=>setTimeout(resolve,ms));await window.demoNotesHold};
const matchaLines=["谁懂这杯清新的劲儿！", "千目抹茶清爽，奶层顺滑，茶香清冽，冰感解腻。", "下课拐进校园小店，来一杯！"];
const demoFilms={
 '珍珠奶茶':['pearl_milk_tea','焦糖碎落在奶油上','沿着杯壁看黑糖与珍珠','下课后捧杯喝一口','这杯料也太足了吧！','珍珠奶茶，焦糖脆，奶油滑，黑珍珠越嚼越香。','下午茶就选它，下课一起冲！'],
 '生椰拿铁':['coconut_latte','午后伏案，揉揉眉心','椰奶和浓缩咖啡交融','和同学举杯休息','下午满课又犯困？','来杯生椰拿铁，椰香清甜，冰咖啡刚好醒神。','下课约上搭子，一起喝一杯！'],
 '太妃糖榛果拿铁':['xmas','圣诞树旁，镜头缓缓推向热拿铁','镜头沿杯壁上移，聚焦奶泡上的太妃糖细纹与榛果碎','女生双手捧杯，抬眼望向窗外飘雪','下雪的平安夜，来杯热的。','太妃糖混着烘烤榛果。','圣诞快乐，给自己留一杯暖。'],
 '热黑糖珍珠奶茶':['festive','节日灯光下，热奶茶轻轻落在桌上','沿着杯壁拍珍珠与黑糖的层次','窗边捧起奶茶，轻啜一口','节日里，来点热乎的。','黑糖裹着珍珠，每一口都暖暖的。','一起喝杯热奶茶吧！'],
 '玫瑰拿铁':['rose_cinema','纱帘轻轻掠过，暖阳照亮木桌上的玫瑰拿铁。','一片玫瑰花瓣缓缓落在奶泡上。','女生在窗边轻啜一口，闭上眼微笑。','午后的光，慢一点。','玫瑰香落进奶咖，清甜不腻。','一杯玫瑰拿铁，给自己放个小假。'],
 '千目抹茶':['matcha','暖阳照进吧台，镜头迅速推近抹茶与牛乳的分层','冰块落入抹茶奶泡，镜头沿着水珠滑下，再拉回杯口，吸管轻搅','女生笑着端起抹茶，迎着阳光喝下一口',...matchaLines]
};
function demoName(p){
 return {'pain-point':'生椰拿铁','visual-impact':'千目抹茶','vibe-visit':'玫瑰拿铁','festive':'太妃糖榛果拿铁'}[p.rhythmId];
}
function demoMovie(p){
 const name=demoName(p);
 if(name==='千目抹茶' && p.briefVersion===3 && endingOn(p)){
   const layout=['minimal','paper','cinema'].includes(p.endLayout)?p.endLayout:'minimal';
   return 'static/samples/matcha-'+layout+'.mp4?v=ending115';
 }
 return 'static/samples/'+demoFilms[name][0]+'.mp4'+(name==='千目抹茶'?'?v=7c1f1799':name==='玫瑰拿铁'?'?v=d66f7fe3':'');
}
const isDemoMovie=url=>/^static\/samples\/[a-z0-9_-]+\.mp4(?:\?v=[a-z0-9]+)?$/.test(url);
let openingBoardExample=false;
function openBoardExample(){
 const params=new URLSearchParams(location.search);
 const example=params.get('storyboard')||params.get('brief');
 if(example==='christmas'){
   openingBoardExample=true;
   try{
     enterWithProduct('太妃糖榛果拿铁','festive');
     chooseProductImage('toffee-hazelnut');
     Object.assign(state,FestivalCalendar.pick(state.shopType,'圣诞'),{storeName:'南门转角咖啡',pickup:'到店自取',festivalDate:'12月24日–25日',temperature:'hot',step:2,maxStep:2});
     applyRhythmAudioDefaults();
     if(!params.has('storyboard')){
       state.step=state.maxStep=1;render();
       if(location.hash==='#brief-fields')requestAnimationFrame(()=>document.getElementById('brief-fields')?.scrollIntoView({block:'center'}));
       return;
     }
     state.creative=demoStory(state);
     state.voiceoverDraft=state.creative.voiceover;
     render();
   }finally{openingBoardExample=false}
   if(location.hash==='#voiceover-card')requestAnimationFrame(()=>document.getElementById('voiceover-card')?.scrollIntoView({block:'center'}));
   return;
 }
 if(example==='matcha'){
   openingBoardExample=true;
   try{
     enterWithProduct('千目抹茶','pain-point');
     chooseProductImage('matcha-latte');
     Object.assign(state,{storeName:'南门转角咖啡',pickup:'到店自取',tags:['茶香浓郁'],step:2,maxStep:2});
     state.creative=demoStory(state);
     state.voiceoverDraft=state.creative.voiceover;
     render();
   }finally{openingBoardExample=false}
   return;
 }
 if(example!=='americano')return;
 openingBoardExample=true;
 enterWithProduct('美式咖啡','visual-impact');
 chooseProductImage('americano');
 openingBoardExample=false;
 state.boardExample=true;
 state.creative=demoStory(state);
 state.creative.showBoards=true;
 const img=n=>'assets/scenes/americano-'+n+'.jpg';
 state.creative.boardImages=state.creative.clips.map((shot,i)=>({
   scene:directorSummary(shot),pick:0,versions:[{main:img(i),direction:'',...(i===1?{start:img(3),end:img(4)}:{})}]
 }));
 state.voiceoverDraft=state.creative.voiceover;
 state.step=state.maxStep=2;
 render();
 requestAnimationFrame(()=>document.getElementById('board-tools')?.scrollIntoView({block:'start',behavior:'instant'}));
}
async function requestBoard(p,part){
 const refs=demoBoard(p.index).images;
 const image=p.productName.includes('美式')?'assets/scenes/americano-'+(part==='main'?p.index:part==='start'?3:4)+'.jpg':
   demoName(state)==='千目抹茶'&&p.index===0?'assets/scenes/seedream-matcha.jpg':
   refs[part==='main'?Math.floor(refs.length/2):part==='start'?0:refs.length-1];
 await delayDemo(550);
 return {is_mock:true,image_url:image};
}
// Offline examples share the same controls as the model, never a generated soundtrack.
function demoTake(p){
 const product=p.productName.trim(),short=product.length<=9?product:'这杯';
 const holiday=({'元旦跨年':'跨年','冬至大寒':p.festivalDate?.startsWith('1月')?'大寒':'冬至'})[p.festival]||p.festival||'节日';
 const cold=p.temperature==='cold'||/冰|冷萃|冷泡|iced|cold/i.test(product);
 const pearl=product==='珍珠奶茶',coco=product==='生椰拿铁',rose=product==='玫瑰拿铁',matcha=product==='千目抹茶';
 const xmas=product==='太妃糖榛果拿铁'&&holiday==='圣诞'&&!cold;
 const school=p.shopType==='campus';
 const sets={
  'visual-impact':[
   pearl?['这杯，先别搅。','尝一口上面的焦糖碎和奶油，再把吸管插到底。','这口，才轮到珍珠。']:['先猜猜这是什么？','再靠近一点，看看杯子里的纹路。',short+'，猜对了吗？'],
   ['给你出道选择题。',pearl?'先吃珍珠，还是先偷吃一口奶油？':'先拍一张，还是先喝一口？','我已经开喝了。'],
   ['每次都说只尝一口。','可这杯'+short+'，刚递到我手上，','我就有点不想还了。'],
   ['今天想喝点什么？',pearl?'喜欢嚼珍珠的，试试这杯珍珠奶茶。':'我会选'+short+'，趁刚做好。','先尝一小口。'],
   ['有人说，就尝一口。','我把'+short+'递过去，数了三秒。','好嘛，又得点一杯。'],
   ['别急，等它转个圈。','杯子里还在打着旋儿，旁边的人已经开始催了。','好啦，这杯归你。'],
   ['这杯有个小秘密。',pearl?'奶油藏在焦糖碎下面，珍珠在杯底排队。':'换个角度看，杯子里的颜色也跟着变。','第一口，交给你。']
  ],
  'pain-point':[
   [school?'这道题，先放一放。':'下午三点，谁先坐不住了？',coco?'椰奶和咖啡，倒是先碰了头。':matcha?'我点了杯千目抹茶。':'桌上多了杯'+short+'。','你看，对面也举杯了。'],
   ['脑子说，今天就到这儿吧。','手倒是挺忙，已经点好了'+short+'。','来，为这五分钟碰个杯。'],
   ['同一行字，看了三遍。',coco?'看椰奶和咖啡慢慢混在一起，':'看着手边的'+short+'，','突然，想跟你聊点别的。'],
   ['要不要出来坐会儿？',matcha?'喜欢茶香，试试千目抹茶。':coco?'想喝椰香浓一点的，试试生椰拿铁。':'我今天选了'+short+'。','你的那杯，想好了吗？'],
   ['本来只想歇五分钟。','你问我，这杯'+short+'怎么样。','结果我们聊了一个下午。'],
   ['有些话，一个眼神就够了。','比如我看了你一眼，','你就知道，该去喝一杯了。'],
   ['把手里的事暂停一下。','眼前这杯'+short+'，','比聊天框里的表情包更适合碰杯。']
  ],
  'vibe-visit':[
   ['阳光挪了半张桌子。',rose?'玫瑰落在奶泡上。':'杯子里，光也晃了一下。','这个下午，什么安排都没有。真好。'],
   ['今天的太阳，挺会挑座位。','偏偏坐进了我的杯子里。','喝一口，算不算晒过太阳了？'],
   ['好久没这样坐着了。','看一点光，落进杯里。','不回消息，也不用想下一件事。'],
   ['如果你也喜欢靠窗的位置，','带上'+short+'。','这一小段时间，可以全留给自己。'],
   ['进门的时候，光还在窗台上。',rose?'花瓣轻轻一落，':'杯里起了一圈小波纹，','再抬头，阳光已经坐到了对面。'],
   ['有一张桌子，下午才属于我。','光从杯沿慢慢滑过去。','我在这里，把今天分成了两半。'],
   ['刚才那阵风，把窗帘掀开了。','桌上多了一小片晴天。','再坐一会儿，等它走。']
  ],
  festive:[
   xmas?['小时候，圣诞袜里总有颗太妃糖。','长大以后，多加了一份浓缩。','原来大人的圣诞节，是这个味道。']:[holiday+'，你最想和谁过？',cold?'水珠沿着杯壁，慢慢滑下来。':'热气绕着杯口，打了个转。','想到谁，就约谁吧。'],
   xmas?['今年圣诞，礼物装错地方了。','太妃糖、榛果，全装进拿铁里了。','这份不用拆，趁热喝。']:[holiday+'，猜猜我带了什么？','一杯'+short+'。','猜对了给你，猜错了也给你。'],
   cold?[holiday+'，我还是想喝冰的。','连杯子都挂上了一层小水珠。','你也是一年四季都选冰的那种人吗？']:['每到'+holiday+'，我都有个小习惯。','捧着刚做好的'+short+'，','先暖一会儿手，再喝第一口。'],
   [holiday+'，挑一杯送给谁？',xmas?'太妃糖的甜，烘烤榛果的香。':'今天我选'+short+'。',cold?'给那个总说要加冰的人。':'给那个一到冬天就手凉的人。'],
   xmas?['说好只出来坐五分钟。','太妃糖榛果拿铁才喝了两口。','窗外下雪了。要不，再坐五分钟？']:['去年'+holiday+'，我们隔着屏幕。','今年，一杯'+short+'，','终于能当面递给你了。'],
   [holiday+'，先许个小愿望。',cold?'等杯壁这颗水珠滑下去，':'等这缕热气慢慢散开，','就把那句想说的话，亲口告诉你。'],
   ['今天的仪式感，有多大？','刚好一杯'+short+'那么大。','两只手，就能捧得住。']
  ]
 };
 const set=sets[p.rhythmId];
 const ids=['auto','fun','relatable','recommend','story','story','fun'];
 // The public page can match directions locally, but never sends a free-text request to an AI service.
 let requested=p.voiceAngle||'auto';
 if(requested==='custom'){
   const instruction=(p.voiceRequest||'').replace(/(?:不要|不提|别提|别用|不用|避免|去掉)[^，。；,;]*/g,'');
   const directions=[
     [/简短|短点|短一|精简|简洁|简练|少点字|短句|简约/,'short'],
     [/幽默|有趣|俏皮|趣味|搞笑|活泼|好玩/,'fun'],
     [/共鸣|治愈|温柔|暖心|走心|安慰/,'relatable'],
     [/故事|叙事|回忆|情节/,'story'],
     [/聊天|熟客|朋友|口语|随意|日常/,'chat'],
     [/推荐|自然|安利|种草/,'recommend']
   ];
   requested=directions.find(([pattern])=>pattern.test(instruction))?.[1];
   if(!requested)throw Error('演示版没有匹配的示例，原稿已保留。可试试“简短一点”或手动修改整段。');
   if(requested==='short'||requested==='chat'){
     const options=requested==='short'?[
       ['歇一会儿。',short+'，','刚刚好。'],
       ['来一杯？','今天喝'+short+'。','一起吧。']
     ]:[
       ['你到哪儿啦？','我点了杯'+short+'。','靠窗这桌，给你留了个位子。'],
       ['你先别走。','我刚点的'+short+'，','要不要尝一口？']
     ];
     for(const acts of options){set.push(acts);ids.push(requested)}
   }
 }
 const recent=p.recentVoices||[];
 const start=requested==='auto'?(recent.length||p.variantIndex||0)%set.length:ids.indexOf(requested);
 const order=Array.from(set.keys()).map(i=>(i+Math.max(0,start))%set.length);
 const promo=p.storePromo?.trim();
 if(promo&&promo.length<=getRhythm(p.rhythmId,p).durations[2]*4&&p.rhythmId!=='vibe-visit')set[3][2]=promo.replace(/[。！]$/,'')+'。';
 if(requested!=='auto'){
   order.sort((a,b)=>Number(ids[b]===requested)-Number(ids[a]===requested));
   const alternatives={
     fun:['先说好，只看一眼。',short+'一出现，','眼睛答应了，嘴没答应。'],
     relatable:['有时候就想停一下。','拿起手边的'+short+'，','等自己慢慢跟上来。'],
     recommend:['想换个口味的话，','试试这杯'+short+'。','先尝尝，再告诉我喜不喜欢。'],
     story:['出门前，我看了眼时间。','还够喝杯'+short+'。','于是，今天有了最喜欢的十分钟。']
   };
   if(requested==='recommend'&&promo&&promo.length<=getRhythm(p.rhythmId,p).durations[2]*4&&p.rhythmId!=='vibe-visit')alternatives.recommend[2]=set[3][2];
   if(alternatives[requested]){
     const pos=set.push(alternatives[requested])-1;ids.push(requested);
     order.splice(order.findIndex(i=>ids[i]!==requested),0,pos);
   }
 }
 const available=order.filter(i=>requested==='auto'||ids[i]===requested);
 const i=available.find(i=>!recent.includes(set[i].join('')))??available.sort((a,b)=>recent.indexOf(set[b].join(''))-recent.indexOf(set[a].join('')))[0];
 return {voiceoverActs:set[i],voiceover:set[i].join(''),voiceAngle:p.voiceAngle==='custom'?'custom':ids[i],recycled:recent.includes(set[i].join(''))};
}

function demoStory(p){
 const coffee=p.productName?.includes('美式');
 const name=p.productName.trim(), rhythm=getRhythm(p.rhythmId,p);
 const film=coffee?['americano',...["午后暖阳下，侧逆光照亮冰美式，低机位近景，一只手将咖啡轻放在浅木吧台。", "镜头从杯口俯拍晶莹的冰块，移向杯壁凝水与咖啡的深琥珀色层次，最后拉远回到完整的冰美式。", "校园咖啡店窗边，一位成年女大学生手握冰美式，微笑着自然举杯，人物半身中景。"],'午后，来点清爽。','冰美式的醇香，在冰块间散开。','轻轻一口，醒醒神。']:Object.hasOwn(demoFilms,name)?demoFilms[name]:[
   '', '午后课间，镜头移向手中的'+name, '近看'+name+'的杯口和饮品色泽', '举杯轻尝，露出微笑',
   '课间想喝点什么？', '今天试试'+name+((p.sellingPoints||[]).length?'，'+p.sellingPoints.join('、'):'')+'。','下课一起去看看吧。'
 ];
 const standard=name==='千目抹茶'&&p.rhythmId==='visual-impact';
 const durations=rhythm.durations;
 const acts=film.slice(4);
 const scenes=standard||coffee?film.slice(1,4):rhythm.roles.map((role,i)=>role+' · '+[film[1],film[2],film[3]][i]);
 let summary=standard?'从杯口推近，用微距串起落冰、奶泡和杯壁水珠，最后以女生举杯轻啜收尾。':rhythm.flow;
 const variant=p.variantIndex%2;
 if(p.briefVersion===3){
   if(p.rhythmId==='pain-point'){
     summary='从课间犯困拍起，拉近看饮品的层次，最后和朋友碰杯。';
     scenes.splice(0,3,'午后自习室，女生放下笔，揉了揉眉心。','镜头推近'+name+'，沿杯壁拍出饮品的层次。','窗边，两位朋友相视一笑，轻轻碰杯。');
     acts.splice(0,3,'下午满课又犯困？','歇一会儿，来杯'+name+'。','下课一起碰个杯吧！');
   }else if(p.rhythmId==='vibe-visit'){
     summary='逆光穿过窗帘，慢镜头沿杯口移动，最后停在独自喝饮品的侧影上。';
     scenes.splice(0,3,'暖金色的阳光穿过纱帘，照在桌上的'+name+'。','慢镜头贴近杯口，光斑在细小的涟漪里晃动。','窗边，女生侧身捧杯，轻啜一口，闭眼放松。');
     acts.splice(0,3,'把午后慢下来。','让阳光落进杯子里。','一杯'+name+'，给自己放个小假。');
     if(name==='玫瑰拿铁'){
       scenes.splice(0,3,...film.slice(1,4));
       acts.splice(0,3,...film.slice(4));
       summary='纱帘掠过窗边的玫瑰拿铁，花瓣落在奶泡上，最后停在轻啜后的微笑。';
     }
   }else if(p.rhythmId==='festive'){
     const cold=p.temperature==='cold'||/冰|冷萃|冷泡|iced|cold/i.test(name);
     const holiday=p.festival||'节日', detail=cold?'杯壁上的水珠':'杯口的热气';
     summary=holiday+'限定，从节日布景切到'+detail+'，再拍窗边捧杯的瞬间。';
     scenes.splice(0,3,holiday+'的装饰映入画面，一杯'+name+'轻轻落在桌上。','镜头推近，逆光拍出'+detail+'。','窗边，女生捧杯小啜，画面留出限定日期的位置。');
     acts.splice(0,3,holiday+'到了。','来杯'+(cold?'清凉的':'暖暖的')+name+'。','把这一天留在心里。');
     if(name==='太妃糖榛果拿铁'&&p.festival==='圣诞'&&!cold){
       scenes.splice(0,3,...film.slice(1,4));
       acts.splice(0,3,...film.slice(4));
       summary='从窗边热拿铁推近到榛果碎，最后定格在捧杯看雪的微笑。';
     }
   }else if(p.rhythmId==='visual-impact'){
     // Match the 2.0 storyboard. Playback still uses the original recorded sample.
     const pearl=name==='珍珠奶茶' && p.imageUrl==='assets/presets/pearl-milk-tea.jpg';
     summary='前两幕敞口制作，不装杯盖和吸管。第三幕再展示顾客手里的成品。';
     scenes.splice(0,3,
       pearl?'俯拍敞开的透明杯口，奶茶倒入杯中，液面逐渐升高。':'从斜上方拍饮品倒入敞口杯，液面漾开细小波纹。',
       pearl?'焦糖碎落在敞口杯的奶泡上，镜头沿黑糖纹路移向杯底珍珠。':
         standard?'从敞开的杯口向下拍，沿着杯壁看抹茶与牛乳的分层。':'杯口保持敞开，镜头从液面沿杯壁下移，停在杯身下半部。',
       pearl?'窗边的顾客捧起盖好黑盖的奶茶，用米白色粗吸管轻吸一口。':'顾客在窗边接过做好的饮品，举杯轻尝一口。');
   }
   if(variant){
     scenes[0]=({'pain-point':'下课铃响，女生合上笔记本，困倦地伸了个懒腰。','vibe-visit':'树影在桌面上摇曳，一只手把饮品移进光里。','visual-impact':'从正上方俯拍饮品落进敞口杯，液面荡开一圈涟漪。','festive':'镜头从节日灯串摇向桌上刚刚摆好的限定饮品。'})[p.rhythmId];
     acts[0]=({'pain-point':'下课啦，去透透气？','vibe-visit':'有光的地方，坐一会儿。','visual-impact':'看这一杯！','festive':'节日的灯亮起来了。'})[p.rhythmId];
     summary=scenes[0]+scenes[1];
   }
 }
 if(p.briefVersion===3)acts.splice(0,3,...demoTake(p.storePromo&&p.rhythmId!=='vibe-visit'?{...p,voiceAngle:'recommend'}:p).voiceoverActs);
 const stageRules=p.briefVersion===3&&p.rhythmId==='visual-impact'?[
   '保持参考图的杯型、材质和饮品颜色。倒入时不装杯盖、封口膜或吸管，杯口和液面清晰可见。',
   '制作特写全程敞口，不出现杯盖、吸管或搅拌工具。只展示已确认的配料。',
   '品尝时再展示成品。杯盖和吸管按对应商品搭配，保持杯型和饮品颜色不变。'
 ]:null;
 const copy={title:name,body:acts.join(''),tags:'#下午茶 #饮品推荐'};
 return {title:variant?'换个角度看'+name:name,styleTag:rhythm.name,summary,rhythmId:p.rhythmId,durations,voiceoverActs:acts,voiceover:acts.join(''),socialCopy:{xhs:copy,douyin:copy},clips:scenes.map((scene,i)=>({id:'shot-'+i,stage_title:rhythm.roles[i],role:rhythm.roles[i],summary:scene,sceneDesc:stageRules?scene+'\n'+stageRules[i]:scene,duration:durations[i],visual_tags:[[standard?'产品推近':'场景近景','饮品微距','人物中景'][i],'自然光']}))}
}
let copyVariant=0;
async function demoData(path,p){
 if(path==='/samples')return (await fetch('assets/v1/catalog.json?v=ending115')).json();
 await delayDemo(350);
 if(path==='/creative')return demoStory(p);
 if(path.split('?')[0]==='/images/quality')return {status:'pass',checked:false,fallback:false,message:'图片仅在本机预览，演示版不做云端质检'};
 if(path==='/polish-image')return {is_mock:true,uses_example:true,before_url:'assets/presets/matcha-latte.jpg',image_url:'assets/scenes/seedream-matcha.jpg',message:'仅展示抹茶示例，不会上传或更改你的原图'};
 if(path==='/shots/refine')return {summary:p.summary,sceneDesc:p.summary};
 if(path==='/voiceover'&&p.briefVersion===3)return demoTake(p);
 if(path==='/voiceover'){const a=demoStory(p).voiceoverActs;if(p.storePromo)a[2]=p.storePromo+'。';if(a.join('')===state.creative.voiceover)a[0]='下午茶时间到了！';return {voiceover:a.join(''),voiceoverActs:a}}
 if(path==='/publish-copy'||path==='/social-copy')return {body:(copyVariant++%2?'今天的下午茶留给':'约个朋友一起喝')+p.productName+(p.sellingPoints.length?'，'+p.sellingPoints.join('、'):'')+'。忙了一上午，给自己留几分钟歇一歇。'+(p.storePromo||''),tags:['#'+p.productName,'#小店日常','#下午茶','#饮品分享']};
 throw Error('此功能仅在正式版提供')
}
const playback={
 async generateCreative(p){await delayDemo(550);return demoStory(p)},
 async generateVideoBatch(p,update,signal){
  const clips=[0,1,2].map(i=>({videoUrl:sampleSegment(p,i)}));
  for(const count of [1,2,3]){
   if(p.clips[count-1])continue;
   await delayDemo(880);signal.throwIfAborted();
   update({message:'流程演示 · 准备样片 '+count+'/3',children:clips.map((result,index)=>({index,result,status:p.clips[index]||index<count?'succeeded':'filming',message:p.clips[index]||index<count?'样片已就绪':'准备中'}))})
  }
  return {clips}
 },
 async updateVoiceover(text,signal,p){await delayDemo(500);return {text,voicePreset:p.voiceStyle}},
 async regenerateClip(shot,tags,p,i){await delayDemo(750);return {...p.clips[i],adjustTags:tags}},
 async compose(clips,voice,bgm,cb,signal,p){await delayDemo(600);const videoUrl=demoMovie(p);return {videoUrl,previewUrl:videoUrl,bgm,duration:15,durations:p.creative.durations}}
};

function sampleSegment(p,i){
 const act=directorTimeline(p)[i];
 return demoName(p)==='千目抹茶'?'static/samples/matcha-'+i+'.mp4?v=7c1f1799':demoMovie(p)+'#t='+act.start+','+act.end;
}
function demoBoard(index){
 const film=demoFilms[demoName(state)][0];
 return boardFrames(film,index,'样片画面');
}

function imageArgs(project,index){return {productName:project.productName,imageUrl:project.productImageUrl,useSampleImage:project.isSampleImage,cropCenter:project.imageCropSource===project.productImageUrl?(project.imageCropCenter??.5):.5,rhythmId:project.rhythmId,...boardVideoArgs(project,index)}}


    const DRAFT_STORAGE_KEY = 'xd_preview_v1_director_drafts_v2';
    const STEP_LABELS = ['填写信息', '确认分镜', '生成素材', '预览导出'];
    const SCENE_TAGS = ['早八续命','午后解馋','闺蜜打卡','期末周自习','秋日暖饮'];
    const ALL_TAGS = ['早八续命', '午后解馋', '清爽解腻', '颜值出片', '闺蜜打卡', '焦糖奶香', '椰香浓郁', '花香轻盈', '冰爽清透'];
    const TWEAK_CHIPS = ['镜头更近', '节奏更快', '光线更亮', '换个角度'];
    const BGM_LIST = BGM_TRACKS.map(track=>track.name);
    const BGM_ALIASES = {'活力鼓点':'活力鼓点 Funky','轻快 Funk':'活力鼓点 Funky','校园 Pop':'活力鼓点 Funky'};
    function findBgm(value){const name=BGM_ALIASES[value]||value;return BGM_TRACKS.find(track=>track.id===name||track.name===name)}
    function normalizeBgm(value) {
      return findBgm(value)?.name || BGM_LIST[0];
    }

    async function loadBgmCatalog(){
      const response=await fetch('assets/v1/audio.json',{cache:'no-store'});
      if(!response.ok)throw new Error('配乐资源未加载，请刷新页面重试');
      const catalog=await response.json();
      if(!Array.isArray(catalog)||catalog.length!==BGM_TRACKS.length||new Set(catalog.map(track=>track.id)).size!==BGM_TRACKS.length||
        catalog.some(track=>!BGM_TRACKS.some(known=>known.id===track.id&&known.name===track.name)||!/^[a-z0-9-]+\.wav$/.test(track.file)||!/^[a-f0-9]{64}$/.test(track.sha256)))
        throw new Error('配乐资源配置有误，请恢复配乐目录');
      for(const entry of catalog){const track=findBgm(entry.id);Object.assign(track,entry,{url:'assets/audio/'+entry.file+'?v='+entry.sha256.slice(0,16)})}
    }

    function saveCurrentAsTemplate(){saveCurrentDraftSilently();feedback(document.getElementById('save-template-btn'),'仅存草稿')}
function playerAudioMuted(project=state){return project.player.isMuted||bgmPreviewSession?.project===project}

    function syncBgmPreviewButton(){
      const button=document.getElementById('bgm-preview-btn');if(!button)return;
      const playing=bgmPreviewSession?.project===state;
      button.textContent=playing?'停止试听':'试听配乐';button.setAttribute('aria-pressed',String(Boolean(playing)));
      const track=getBgm(playing?bgmPreviewSession.trackId:state.desiredBgm);
      button.setAttribute('aria-label',`${playing?'停止试听':'试听'}${track.name}`);
    }

    function stopBgmPreview(){
      ++bgmPreviewVersion;
      const audio=document.getElementById('bgm-preview-audio');if(audio){audio.pause();audio.removeAttribute('src');audio.load()}
      bgmPreviewSession=null;
      if(activeVideo)activeVideo.muted=state.player.isMuted;
      syncBgmPreviewButton();
    }

    async function playBgmPreview(track){
      const audio=document.getElementById('bgm-preview-audio');if(!audio)return;
      if(!track?.url){stopBgmPreview();showToast('这首配乐尚未加载，请刷新后重试');return}
      const version=++bgmPreviewVersion;
      audio.pause();audio.src=track.url;audio.volume=.6;
      bgmPreviewSession={project:state,trackId:track.id};
      if(activeVideo)activeVideo.muted=true;
      syncBgmPreviewButton();
      audio.onended=()=>{if(version===bgmPreviewVersion)stopBgmPreview()};
      audio.onerror=()=>{if(version===bgmPreviewVersion){stopBgmPreview();showToast('配乐加载失败，请检查对应音频文件')}};
      try{await audio.play()}catch(error){if(version===bgmPreviewVersion){stopBgmPreview();if(error.name!=='AbortError')showToast('配乐暂时无法试听，请重试')}}
    }

    function toggleBgmPreview(){
      if(bgmPreviewSession?.project===state)return stopBgmPreview();
      return playBgmPreview(getBgm(state.desiredBgm));
    }

    let PRODUCTS = [];
    let CAMPUS_TEMPLATES = [];
    let DEFAULT_RECENT_PROJECTS = [];

    /**
     * 系统智能推荐卖点标签（系统能判断的，不留给用户）
     */
    function inferSmartTags(name) {
      return findProduct(name)?.tags || [];
    }

    /**
     * ============================================================================
     * 全局状态与草稿持久化
     * ============================================================================
     */
    function createInitialState() {
      return attachViewState({
        draftId: 'draft-' + crypto.randomUUID(),
        step: 0,
        maxStep: 0,
        heroInput: '',
        productName: '',
        productImageUrl: null,
        imageCropCenter: .5,
        imageCropSource: null,
        isSampleImage: false,
        imageSource: 'auto',
        briefVersion:3,endModes:{},endLayout:'minimal',endLabel:'',showOffer:false,endLift:true,season:preferences.season,shopType:normalizeShopType(preferences.shopType),temperature:'auto',...FestivalCalendar.pick(normalizeShopType(preferences.shopType)),
        nameEdited:false, tagsEdited:false, imageAutofillApplied:false, storePromo:'', alternatePromo:'',productKind:'新品',pendingCard:null, storeName:preferences.storeName||'', price:'',pickup:'',scene:'饭后',occasion:'元旦',
        publishCopy:null, publishKey:null, publishSourceBrief:null, publishEdited:false, publishEditVersion:0, publishRefreshing:false, publishMessage:'',
        imagePolish: null, imagePolishVersion: 0, imagePolishController: null,
        imageQuality: null,
        imageQualityVersion: 0,
        imageFileReadVersion: 0,
        imageQualityController: null,
        removedProductId: null,
        tags: [],
        customTags: [],
        isSmartInferred: false,
        variantIndex: 0,
        briefRevision: 0,
        isGeneratingCreative: false,
        creative: null,
        isGeneratingVideo: false,
        genStatuses: ['pending', 'pending', 'pending'],
        genProgress: 0, taskState:'', composeJobId:null,
        genMessage: '',
        genMessages: ['', '', ''],
        genStartedAt: 0,
        clipBatchId: null,
        clipBatchSubmission: null,
        generation: null,
        clips: [null, null, null],
        clipJobs: [null, null, null],
        clipJobIds: [null, null, null],
        composition: null,
        composeRevision: 0,
        appliedRevision: 0,
        composePromise: null,
        mediaError: '',
        desiredBgm: getBgm(preferences.defaultBgm).name,
        voiceTrack: null,
        voiceoverDraft: '',
        voiceUpdating: false,
        voiceSuccess: false,
        voiceRequestVersion: 0,
        voiceMessage: '',
        undoingSet: {},
        player: {
          isPlaying: false,
          isMuted: false,
          currentTime: 0,
          bgm: getBgm(preferences.defaultBgm).name
        },
        openTweakIndex: null,
        selectedTweaks: [],
        regeneratingSet: {}, // 支持非阻塞单镜头重拍 { 0: true }
        promoTab: 'xhs',
        copySuccess: false,
        rhythmId: 'pain-point', customTagInput: '', voiceRefreshing: false, voiceStyle: 'friendly', draftStarted: false, socialEdits: {}, socialRefreshing: false, autoSaveStatus: 'saved', accountOpen: false
      });
    }

    let state = createInitialState();
    const liveProjects = new Map();
    let exportReturnFocus = null;

    let activeVideo = null;
    let lastSyncedShotIdx = -1;
    let bgmPreviewSession = null;
    let bgmPreviewVersion = 0;

    function loadDrafts() {
      try {
        const drafts = JSON.parse(localStorage.getItem(DRAFT_STORAGE_KEY) || '[]');
        return Array.isArray(drafts) ? drafts.filter(draft =>
          draft && /^draft-[\w-]+$/.test(draft.id) && typeof draft.productName === 'string' &&
          Array.isArray(draft.tags)
        ).slice(0, 12) : [];
      } catch {
        return [];
      }
    }

    function saveCurrentDraftSilently(project = state) {
      if(project.boardExample||openingBoardExample)return;

      if(project.deleted || (!project.draftStarted && !project.productName.trim() && !project.productImageUrl && !project.storePromo && !project.tags.length))return;
      project.draftStarted=true;
      untouchedSwitches.delete(project);
      project.autoSaveStatus='syncing';
      liveProjects.set(project.draftId, project);
      const targetStep = project.isGeneratingVideo ? 3 : project.composition ? 4 : project.creative ? 2 : 1;
      const now = new Date();
      const snapshot = {
        id: project.draftId,
        title: project.productName.trim() + (project.tags[0] ? ' · ' + project.tags[0] : ''),
        status: targetStep === 4 ? '已完成' : '自动草稿',
        duration: '15s',
        updatedAt: '刚刚 ' + now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }),
        targetStep,
        productName: project.productName.trim(),
        storeName:project.storeName,price:project.price,pickup:project.pickup,scene:project.scene,occasion:project.occasion,
        briefVersion:project.briefVersion,endModes:project.endModes,endLayout:project.endLayout,endLabel:project.endLabel,showOffer:project.showOffer,endLift:project.endLift,season:project.season,shopType:project.shopType,temperature:project.temperature,
        festival:project.festival,festivalDate:project.festivalDate,festivalYear:project.festivalYear,
        productKind:project.productKind,alternatePromo:project.alternatePromo,copyNeedsReview:project.copyNeedsReview,pendingCard:project.pendingCard,pendingPromo:project.pendingPromo, suggestedTags:project.suggestedTags,
        nameEdited:project.nameEdited, tagsEdited:project.tagsEdited, imageAutofillApplied:project.imageAutofillApplied, storePromo:project.storePromo,
        publishCopy:project.publishCopy, publishKey:project.publishKey, publishSourceBrief:project.publishSourceBrief, publishEdited:project.publishEdited,
        productImageUrl: project.productImageUrl,
        imageCropCenter: project.imageCropSource===project.productImageUrl?(project.imageCropCenter??.5):.5,
        isSampleImage: project.isSampleImage,
        tags: project.tags,
        customTags: project.customTags || [],
        isSmartInferred: project.isSmartInferred,
        creative: project.creative,
        voiceTrack: project.voiceTrack,
        voiceoverDraft: project.voiceoverDraft,
        imageSource: project.imageSource,
        imageQuality: ['checking','background'].includes(project.imageQuality?.status) ? qualityUnavailable() : project.imageQuality,
        imagePolish: serializeImagePolish(project),
        removedProductId: project.removedProductId,
        clips: project.clips,
        clipJobIds: project.clipJobIds,
        clipBatchId: project.clipBatchId,
        genStartedAt: project.genStartedAt,
        taskState:project.taskState, composeJobId:project.composeJobId, genMessage:project.genMessage,
        genStatuses: project.genStatuses,
        genMessages: project.genMessages,
        composition: project.composition,
        mediaError: project.mediaError,
        needsComposition: project.appliedRevision < project.composeRevision,
        player: { ...project.player, isPlaying: false },
        desiredBgm: project.desiredBgm, rhythmId: project.rhythmId, voiceStyle: project.voiceStyle, socialEdits: project.socialEdits, draftStarted: true
      };
      const url=snapshot.composition?.videoUrl;
      if(url && !snapshot.needsComposition && !snapshot.mediaError && !project.isGeneratingVideo &&
        !voiceIsDirty(project) && (!snapshot.composition.voiceover || snapshot.composition.voiceover===project.voiceTrack?.text)){
        const key=JSON.stringify([url,snapshot.voiceTrack,snapshot.desiredBgm,snapshot.storePromo,cardData(snapshot),snapshot.creative.clips.map(c=>c.summary),snapshot.publishCopy,snapshot.socialEdits]);
        if(project.archiveKey!==key){
          project.archiveKey=key;
          DraftStore.archive({...snapshot,demoVersion:key}).catch(()=>{
            project.archiveKey=null;
            notifyProject(project,'历史版本未保存，请及时下载成片');
          });
        }
      }

      // Do not let a delayed image write overwrite a newer edit or resurrect a deleted draft.
      const current=()=>liveProjects.get(snapshot.id)===project && project.lastSave===snapshot;
      project.lastSave=snapshot;
      function failed(){
        if(!current())return;
        project.autoSaveStatus='error';
        if(!project.storageWarning){project.storageWarning=true;notifyProject(project,'草稿未保存，请检查浏览器存储空间')}
        if(state===project)syncDraftBadge();
      }
      function commit(item){
        if(!current())return;
        const list=[item,...loadDrafts().filter(d=>d.id!==snapshot.id)];
        localStorage.setItem(DRAFT_STORAGE_KEY,JSON.stringify(list.slice(0,12)));
        for(const old of list.slice(12))DraftStore.remove(old.id).catch(()=>{});
        project.autoSaveStatus='saved';
        project.storageWarning=false;
        if(state===project)syncDraftBadge();
      }
      try{
        if(JSON.stringify(snapshot).length<180000){commit(snapshot);return}
      }catch{ /* Retry with just the index in localStorage. */ }
      const {id,title,status,duration,updatedAt,productName,tags,rhythmId,pendingPromo,pendingCard,taskState}=snapshot;
      if(state===project)syncDraftBadge();
      DraftStore.put(structuredClone(snapshot)).then(()=>commit({
        id,title,status,duration,updatedAt,targetStep,productName,tags,rhythmId,pendingPromo,pendingCard,taskState,large:true
      })).catch(failed);
    }

    function getMergedRecentProjects() {
      const saved = loadDrafts();
      const combined = [...saved, ...DEFAULT_RECENT_PROJECTS];
      return combined.slice(0, 12);
    }

    /**
     * ============================================================================
     * 通用工具函数
     * ============================================================================
     */
    function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }



    function triggerInputShake(el) {
      if (!el) return;
      el.classList.remove('is-shake');
      void el.offsetWidth;
      el.classList.add('is-shake');
      const input = el.tagName === 'INPUT' ? el : el.querySelector('input');
      if (input) input.focus();
      setTimeout(() => el.classList.remove('is-shake'), 650);
    }

    function goHome() {
      ++runLoadVersion;
      saveCurrentDraftSilently();
      stopPlayer();
      closeExportModal();
      state.step = 0;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function goToStep(target) {
      if (target === state.step || target < 1 || target > 4) return;
      if (target === 4 && !state.composition) return;
      if(state.step===2 && state.taskState && target===1)return editTaskCopy(1);
      if (target === 3 && !state.isGeneratingVideo && !state.composition) return;
      if (state.step===1 && (state.pendingPromo!=null||state.pendingCard) && target!==1)showToast(target===2&&state.briefVersion===3&&state.pendingCard?'片尾已按修改预览，开拍前请确认更新':'仍显示原版，待更新信息已保存在填写页');
      if (state.step === 4 && target < 4 && hasPendingMedia(state)) {
        showToast('正在保存修改，可继续预览或返回首页');
        return;
      }
      if (state.step === 3 && target !== 3 && target!==4) return cancelGeneration();
      saveCurrentDraftSilently();
      stopPlayer();
      closeExportModal();
      state.step = target;
      state.maxStep = Math.max(state.maxStep, target);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function updateHeaderFrost(){}

    /**
     * ============================================================================
     * 内置矢量咖啡与分镜画面（支持重拍变体）
     * ============================================================================
     */








    /**
     * ============================================================================
     * 顶部导航栏渲染（无重复新建按钮，内页右侧仅 4 步进度指示器）
     * ============================================================================
     */


    /**
     * ============================================================================
     * Step 0：首页（极简瘦身 + 深蓝旋转弥散背景）
     * ============================================================================
     */


    /**
     * ============================================================================
     * Step 1：填信息（系统智能预填卖点，不传图也能直接走）
     * ============================================================================
     */


    /**
     * ============================================================================
     * Step 2：核分镜（只聚焦 3 张镜头卡片，隐藏宣发文案）
     * ============================================================================
     */


    /**
     * ============================================================================
     * Step 3：拍素材（状态自解释 + scaleX 进度条）
     * ============================================================================
     */
    function getGenHeadline() {
      const doneCount = state.genStatuses.filter(s => s === 'done').length;
      const filmingIdx = state.genStatuses.indexOf('filming');
      const hasImg = Boolean(state.productImageUrl || state.isSampleImage);
      if (doneCount === 3) return '3 段素材已全部拍好，正在合成 15 秒成片...';
      if (filmingIdx >= 0) return '正在拍摄镜头 '+(filmingIdx+1)+' · '+getRhythm(state.rhythmId).roles[filmingIdx];
      if (filmingIdx === 1) return `镜头 1/3 已拍好 · 正在${hasImg ? '结合商品图' : ''}拍摄镜头 2`;
      if (filmingIdx === 2) return '镜头 2/3 已拍好 · 正在拍摄镜头 3';
      return '正在调度 Seedance 2.5 Flash 开始拍摄...';
    }



    /**
     * ============================================================================
     * Step 4：零闪烁 Descript 图文联动微调 + 居中磨砂导出浮层
     * ============================================================================
     */
    function getActiveShotIdx() {
      const ranges = directorTimeline(state);
      return ranges.findIndex(act => state.player.currentTime < act.end) < 0 ? 2 :
        ranges.findIndex(act => state.player.currentTime < act.end);
    }

    function formatTimecode(sec) {
      const s = Math.min(15, Math.floor(sec));
      return `00:${String(s).padStart(2, '0')}`;
    }









    /**
     * 严格零闪烁局部同步：只更新进度条 scaleX、时间码、opacity 叠化、高亮类
     */
    function updateMiniPlayer(){
      const panel=document.querySelector('.preview-player-panel');
      if(!panel)return;
      const mobile=matchMedia('(max-width:760px)').matches && !classicLayout();
      const compact=mobile && panel.getBoundingClientRect().bottom <= document.getElementById('app-header').offsetHeight+(document.getElementById('demo-note')?.offsetHeight||0)+84;
      panel.classList.toggle('is-mini',compact);
      if(compact)panel.style.setProperty('--mini-top',document.getElementById('app-header').offsetHeight+(document.getElementById('demo-note')?.offsetHeight||0)+'px');
    }

    let miniFrame=0;
    function scheduleMiniPlayer(){
      if(state.step!==4 || miniFrame)return;
      miniFrame=requestAnimationFrame(()=>{miniFrame=0;updateMiniPlayer()});
    }
    window.addEventListener('scroll',scheduleMiniPlayer,{passive:true});
    window.addEventListener('resize',scheduleMiniPlayer);

    function expandPlayer(){
      window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
    }

    function syncRhythm(time,index){
      if(classicLayout())return;
      const acts=directorTimeline();
      const strip=document.querySelector('.mini-strip');
      if(strip)strip.style.setProperty('--progress',Math.min(1,time/15));
      document.querySelectorAll('.preview-workspace .rhythm-segment').forEach((node,i)=>{
        const progress=Math.min(1,Math.max(0,(time-acts[i].start)/acts[i].duration));
        node.style.setProperty('--played',progress);
        node.toggleAttribute('data-current',i===index);
        const card=document.getElementById('scene-card-'+i);
        if(card)card.toggleAttribute('data-current',i===index);
      });
    }
    function syncPlayerDOM(){
      if(state.step!==4)return;const t=state.player.currentTime,index=getActiveShotIdx();
      syncRhythm(t,index);
      for(let i=0;i<3;i++){const fill=document.getElementById('seg-fill-'+i);if(fill)fill.style.transform=`scaleX(${Math.max(0,Math.min(1,(t-directorTimeline(state)[i].start)/directorTimeline(state)[i].duration))})`}
      const mini=document.getElementById('mini-label');
      if(mini)mini.textContent=`镜头 ${index+1} · ${getRhythm(state.rhythmId).roles[index]}`;
      const label=document.getElementById('player-clip-label');if(label)label.textContent=`镜头 ${index+1} · ${getRhythm(state.rhythmId).roles[index]}`;
      const time=document.getElementById('player-timecode');if(time)time.textContent=formatTimecode(t)+' / 00:15';
      const sub=document.getElementById('player-subtitle');if(sub)sub.textContent=subtitleAtTime(t);
      if(index!==lastSyncedShotIdx){lastSyncedShotIdx=index;document.querySelectorAll('.scene-card').forEach((card,i)=>{card.classList.toggle('bg-white',i===index);card.classList.toggle('border-blue-600',i===index);card.classList.toggle('bg-slate-50',i!==index);card.classList.toggle('border-slate-200',i!==index)})}
    }



    function refreshSingleShotCardDOM(idx) {
      const card = document.getElementById('scene-card-' + idx);
      if (!card || !state.creative) return;
      const wrap = document.createElement('div');
      wrap.innerHTML = renderStep4ShotCard(state.creative.clips[idx], idx, idx === getActiveShotIdx()).trim();
      card.replaceWith(wrap.firstElementChild);
      syncRhythm(state.player.currentTime,getActiveShotIdx());
    }



    /**
     * ============================================================================
     * 居中磨砂导出浮层
     * ============================================================================
     */


    function openExportModal(){if(!state.composition)return;saveCurrentDraftSilently();state.copySuccess=false;renderExportModalContent();openDialog('export-modal')}

    function closeExportModal(){closeDialog('export-modal')}

    /**
     * ============================================================================
     * 核心交互函数
     * ============================================================================
     */


    function enterWithProduct(name,style,exampleOnly=false){
      const value=(name||'').trim();if(!value&&!style)return triggerInputShake(document.getElementById('hero-capsule'));
      stopPlayer();state=createInitialState();state.productName=value;state.nameEdited=!!value;
      if(!style && findProduct(value)?.id==='matcha-latte')style='visual-impact';
      if(style){state.rhythmId=style;applyRhythmAudioDefaults()}
      state.exampleOnly=exampleOnly;state.heroInput=exampleOnly?'':value;
      state.step=state.maxStep=1;saveCurrentDraftSilently();render();scrollTo({top:0,behavior:'smooth'});
    }

    function handleHeroSubmit(e) {
      e.preventDefault();
      if(!state.heroInput.trim()){stopPlayer();state=createInitialState();state.step=state.maxStep=1;render();return}
      enterWithProduct(state.heroInput);
    }

    function applyTemplate(id) {
      const product = PRODUCTS.find(product => product.id === id);
      if (product) enterWithProduct(product.name);
    }

    async function openRecentProject(id,version=null) {
      let saved = version || getMergedRecentProjects().find(project => project.id === id);
      const existing = !version && liveProjects.get(id);
      if(saved?.large && !existing){
        const owner=state;
        try{saved=await DraftStore.get(id)}catch{saved=null}
        if(state!==owner)return;
        if(!saved)return showToast('浏览器无法读取这份草稿，请检查存储权限');
      }
      if (!saved) return;
      stopPlayer();
      closeExportModal();

      const project = existing || createInitialState();
      if (!existing) {
        project.draftId = id.startsWith('draft-') ? id : project.draftId;
        project.productName = saved.productName;
        project.pendingPromo=saved.pendingPromo;
        project.storeName=saved.storeName??(saved.creative?'':preferences.storeName||'');
        project.price=saved.price||'';project.pickup=saved.pickup||'';
        project.pendingCard=saved.pendingCard||null;
        project.alternatePromo=saved.alternatePromo||'';
        project.copyNeedsReview=Boolean(saved.copyNeedsReview);
        project.briefVersion=saved.briefVersion??(saved.scene||saved.occasion||saved.creative?.clips?.[2]?.seedance_prompt?.includes('35%')?2:3);
        project.endLayout=saved.endLayout||"minimal";
        project.endLabel=saved.endLabel||'';
        project.showOffer=saved.showOffer===true;
        if(saved.showOffer==null&&saved.rhythmId==='festive'&&project.price&&project.briefVersion===3)
          showToast('旧草稿含商品售价，请核对节日片尾中的价格');
        project.endLift=saved.endLift??true;
        project.endModes=saved.endModes??(saved.creative&&project.briefVersion===3?{[saved.rhythmId]:!!saved.storeName}:{});
        project.season=saved.season||'auto';
        for(const key of ['season','shopType','temperature','festival','festivalDate','festivalYear'])
          if(saved[key]!=null)project[key]=key==='shopType'?normalizeShopType(saved[key]):saved[key];
        project.productKind=saved.productKind==='招牌'?'招牌':'新品';
        project.scene=['早八','饭后','熬夜复习'].includes(saved.scene)?saved.scene:'饭后';
        project.occasion=saved.occasion==='期末周'?'期末周':'元旦';
        project.suggestedTags=normalizeImageTags(saved.suggestedTags);
        Object.assign(project,{nameEdited:saved.nameEdited??Boolean(saved.productName),tagsEdited:saved.tagsEdited??Boolean(saved.tags?.length),imageAutofillApplied:Boolean(saved.imageAutofillApplied),storePromo:saved.storePromo||'',publishCopy:saved.publishCopy||null,publishKey:saved.publishKey||null,publishSourceBrief:saved.publishSourceBrief||null,publishEdited:Boolean(saved.publishEdited)});
        project.rhythmId=getRhythm(saved.rhythmId,project).id;project.voiceStyle=saved.voiceStyle||'xiaoxiao';project.socialEdits=saved.socialEdits||{};project.draftStarted=true;
        project.productImageUrl = PRODUCTS.some(product => product.imageUrl === saved.productImageUrl) ||
          /^data:image\/(jpeg|png|webp);base64,/.test(saved.productImageUrl || '') ? saved.productImageUrl : null;
        const previousPreset = PRODUCTS.find(product => product.legacyImageUrl && product.legacyImageUrl === saved.productImageUrl);
        if (previousPreset) project.productImageUrl = previousPreset.imageUrl;
        project.isSampleImage = Boolean(saved.isSampleImage);
        project.imageCropCenter = !previousPreset && Number.isFinite(saved.imageCropCenter) ? Math.max(0,Math.min(1,saved.imageCropCenter)) : .5;
        project.imageCropSource = project.productImageUrl;
        project.tags = saved.tags.filter(tag => typeof tag === 'string');
        if(saved.suggestedTags?.includes('冰爽清爽')&&!saved.customTags?.includes('冰爽清爽')){
          project.tags=[...new Set(project.tags.map(tag=>tag==='冰爽清爽'?'冰爽清凉':tag))];
        }
        project.customTags = (saved.customTags || project.tags.filter(tag => !ALL_TAGS.includes(tag))).filter(tag => typeof tag === 'string' && tag.length <= 24);
        project.isSmartInferred = Boolean(saved.isSmartInferred);
        project.creative = migrateCreative(saved.creative);
        project.clipJobIds=(saved.clipJobIds||[null,null,null]).map(id=>/^[a-f0-9]{32}$/.test(id||'')?id:null);
        project.clipBatchId=/^[a-f0-9]{32}$/.test(saved.clipBatchId||'')?saved.clipBatchId:null;
        project.genStartedAt=Number(saved.genStartedAt)||0;
        project.taskState=saved.taskState||'';
        project.genStatuses=saved.genStatuses||project.genStatuses;
        project.genMessage=saved.genMessage||'';
        project.composeJobId=/^[a-f0-9]{32}$/.test(saved.composeJobId||'')?saved.composeJobId:null;
        project.genMessages=saved.genMessages||['','',''];
        project.voiceTrack = saved.voiceTrack || null;
        project.voiceoverDraft = saved.voiceoverDraft ?? project.creative?.voiceover ?? '';
        const stalePromoWarning = promoClaimWarning(project.voiceoverDraft, project);
        if(stalePromoWarning) project.voiceMessage = stalePromoWarning;
        project.desiredBgm = normalizeBgm(saved.desiredBgm || saved.player?.bgm || project.desiredBgm);
        project.player.bgm = project.desiredBgm;
        project.imageSource = saved.imageSource || (saved.productImageUrl?.startsWith('assets/') ? 'preset' : 'auto');
        if(project.isSampleImage || (project.selectedPresetId && (project.imageSource==='auto'||project.selectedPresetId!==findProduct(project.productName)?.id))){
          project.productImageUrl=null;project.imageCropSource=null;project.isSampleImage=false;
        }
        if(saved.isSmartInferred&&!saved.tagsEdited&&!saved.creative)project.tags=[];
        project.imageQuality = ['pass','warn','reject'].includes(saved.imageQuality?.status) ? saved.imageQuality : null;
        project.imagePolish = restoreImagePolish(saved.imagePolish, project);
        project.removedProductId = saved.removedProductId || null;
        if(project.publishCopy&&!project.publishSourceBrief)project.publishSourceBrief=publishBriefKey(project);
        const localMedia=url=>/^static\/samples\/[a-z0-9_-]+\.mp4/.test(url||'');
        if (saved.clips?.length === 3) {
          project.clips = saved.clips.map(clip => clip && localMedia(clip.videoUrl, 'mp4') ? clip : null);
        }
        if (project.creative && project.clips.every(clip => clip) &&
            localMedia(saved.composition?.previewUrl, 'mp4') && localMedia(saved.composition?.videoUrl, 'mp4') &&
            project.creative.socialCopy?.xhs && project.creative.socialCopy?.douyin) {
          project.composition = saved.composition;
          project.player = { ...project.player, ...saved.player, isPlaying: false };
          project.player.currentTime = Math.max(0, Math.min(14.99, Number(project.player.currentTime) || 0));
          project.player.bgm = normalizeBgm(project.player.bgm);
          project.desiredBgm = normalizeBgm(saved.desiredBgm || project.player.bgm);
          if (saved.mediaError || saved.needsComposition ||
              (project.composition.voiceover && project.composition.voiceover !== project.voiceTrack?.text) ||
              project.desiredBgm !== project.player.bgm) {
            project.mediaError = saved.mediaError || '上次修改尚未合成';
            project.voiceMessage = '上次修改尚未合成，点击更新配音继续';
          }
        }
      }
      const previous=state;
      project.step = project.isGeneratingVideo ? 3 : project.composition ? 4 : project.creative ? 2 : 1;
      project.maxStep = project.step;
      if (project.composition) {
        const response = await fetch(project.composition.previewUrl, { headers: { Range: 'bytes=0-0' } }).catch(() => null);
        if (state !== previous) return;
        if (!response?.ok) {
          if(version){showToast('历史视频已失效，当前草稿未改变');render();return}
          if(response?.status===404||response?.status===410){
            project.composition = null;
            project.step = project.maxStep = 2;
            showToast('成片已失效，分镜与镜头记录已保留');
          }else showToast('暂时无法加载预览，已保留成片记录，请检查网络');
        }
      }
      state=project;
      if(project.composition)saveCurrentDraftSilently(project);
      if((project.pendingPromo!=null||project.pendingCard)&&!project.taskState)project.step=1;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (!existing && saved.targetStep === 3 && project.creative && !project.composition && project.clipBatchId) {
        startVideoGeneration(true);
      }
    }

    function onStep1ProductInput(value){if(state.creative&&!preserveDirection()){render();return}state.nameEdited=true;state.productName=value;syncTemperature();matchProductImage();state.suggestedTags=[];state.imageAutofillApplied=false;const hint=document.getElementById('image-autofill-hint');if(hint)hint.hidden=true;invalidateBrief();syncProductImageDOM();syncSellingTags();saveCurrentDraftSilently()}

    function toggleTag(tag){if(state.creative&&!preserveDirection())return;state.tagsEdited=true;state.isSmartInferred=false;state.tags=state.tags.includes(tag)?state.tags.filter(value=>value!==tag):[...state.tags,tag];invalidateBrief();syncSellingTags();saveCurrentDraftSilently()}

    function presetImageUrl(product) {
      return product.imageUrl;
    }

    function chooseProductImage(id) {
      const product = PRODUCTS.find(product => product.id === id);
      if (!product) return;
      if(state.productName.trim() && findProduct(state.productName)!==product)
        return showToast('这是'+product.name+'的示例图。请上传自己的商品图，或先修改品名');
      if(state.productImageUrl===presetImageUrl(product))return;
      if(state.productImageUrl &&
         !confirm('用示例图替换当前商品图？'))return;
      if(state.creative&&!preserveDirection())return;
      resetImageQuality(state);
      state.productName = product.name;
      state.nameEdited=true;
      state.productImageUrl = presetImageUrl(product);
      state.imageCropCenter = .5;
      state.imageCropSource = state.productImageUrl;
      state.imageSource = 'preset';
      state.removedProductId = null;
      state.isSampleImage = false;
      invalidateBrief();
      saveCurrentDraftSilently();
      render();
    }



    function handleImageUpload(e) {
      const file = e.target.files && e.target.files[0];
      return readImageFile(file);
    }

    function handleImageDrop(e) {
      e.preventDefault();
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      readImageFile(file);
    }

    function clearProductImage() {
      resetImageQuality(state);
      state.productImageUrl = null;
      state.isSampleImage = false;
      state.removedProductId = findProduct(state.productName)?.id || null;
      state.imageSource = 'removed';
      invalidateBrief();
      saveCurrentDraftSilently();
      render();
    }

    async function submitStep1() {
      if (!state.productName.trim()) return triggerInputShake(document.getElementById('step1-product-input'));
      if(!validateBriefForm(state)||!await endingFits())return;
      if(state.pendingPromo!=null||state.pendingCard)return updatePromo(state);
      if(state.creative)return goToStep(state.composition?4:2);
      return requestCreative(false);
    }

    function refreshCreative() {
      return requestCreative(true);
    }

    function updateShotField(idx, field, value) {
      const shot = state.creative?.clips[idx];
      if (!shot || shot[field] === value) return;
      shot[field] = value;
      state.briefRevision+=1;
      state.composition = null;
      state.maxStep = 2;
      if (field === 'sceneDesc') {
        state.clips[idx] = null;
        state.clipJobs[idx] = null;
        state.clipJobIds[idx] = null;
        shot.prevSnapshot = null;
        state.clipBatchId = null;
        state.clipBatchSubmission = null;
        state.genStartedAt = 0;
      }
      renderHeader();
      saveCurrentDraftSilently();
    }

    async function startVideoGeneration(resumeOnly = false) {
      if (state.isGeneratingVideo || state.isGeneratingCreative) return;
      if (Object.values(state.shotEdits || {}).some(Boolean)) return showToast('正在同步画面修改，请稍候');
      if (state.creative.clips.some(clip => !clip.sceneDesc.trim() || clip.sceneDesc.trim().length > 5000) ||
          !state.creative.voiceover.trim()) {
        showToast('请填写画面描述与整片口播');
        return;
      }
      const project = state;
      const controller = new AbortController();
      const signal = controller.signal;
      project.taskState='running';
      project.generation = controller;
      project.isGeneratingVideo = true;
      project.genStartedAt ||= Date.now();
      project.genStatuses = project.clips.map(clip => clip ? 'done' : 'pending');
      project.genMessages = project.clips.map(clip => clip ? '已复用素材' : resumeOnly?'正在查询原任务':'等待加载样片');
      project.genProgress = 0;
      project.genMessage = '正在准备拍摄';
      if(project.step===3)syncGenerationDOM();else goToStep(3);
      const queueTimer = setInterval(() => {
        if (state === project && project.step === 3) syncGenerationDOM();
      }, 1000);

      function report(percent, message) {
        if (signal.aborted) return;
        project.genProgress = Math.max(project.genProgress, percent);
        project.genMessage = message;
        if (state === project && project.step === 3) syncGenerationDOM();
      }

      try {
        if (!project.creative.socialCopy) {
          const creative = await demoData('/creative', creativeParams(project), signal);
          project.creative.socialCopy = creative.socialCopy;
        }
        const batch = project.clips.every(Boolean) ? {clips:project.clips} : await playback.generateVideoBatch(project, job => {
          if (signal.aborted) return;
          for (const child of job.children || []) {
            const i = child.index;
            project.clipJobIds[i] = child.jobId || project.clipJobIds[i];
            project.genMessages[i] = child.message;
            project.genStatuses[i] = child.status === 'succeeded' ? 'done'
              : ['failed','interrupted'].includes(child.status) ? 'failed'
              : child.status === 'queued' ? 'queued' : 'filming';
            if (child.status === 'succeeded' && child.result?.videoUrl) {
              project.clips[i] = { videoUrl: child.result.videoUrl };
            }
          }
          const weights = {pending:0,queued:3,filming:10,done:24,failed:0};
          report(project.genStatuses.reduce((sum,status)=>sum+(weights[status]||0),0), job.message);
          saveCurrentDraftSilently(project);
        }, signal, resumeOnly);
        if (signal.aborted) return;
        if (batch.clips?.length !== 3 || batch.clips.some(clip=>!clip?.videoUrl)) throw new Error('三幕素材尚未全部保存，可继续生成');
        project.clips = batch.clips.map(clip=>({videoUrl:clip.videoUrl}));
        project.genStatuses = ['done','done','done'];
        saveCurrentDraftSilently(project);

        report(76, '演示 · 配音与字幕对齐');
        const text=project.creative.voiceover.trim();
        const track=project.voiceTrack;
        if(!track || track.text!==text || track.voicePreset!==project.voiceStyle){
          const voiceTrack=await playback.updateVoiceover(text,signal,project);
          if(signal.aborted)return;
          project.voiceTrack=voiceTrack;
          project.composeJobId=null;
          saveCurrentDraftSilently(project);
        }
        report(85, '演示 · 配乐与成片预览');
        const onCompose=job=>{if(!signal.aborted && job.message!==project.genMessage)report(90,job.message)};
        const result=await playback.compose(project.clips,project.voiceTrack,project.player.bgm,onCompose,signal,project);
        if(signal.aborted)return;
        project.composeJobId=null;
        project.taskState='';
        project.desiredBgm = project.player.bgm;
        project.composition = result;
        project.genProgress = 100;
        project.genMessage = '成片已就绪';
        project.isGeneratingVideo = false;
        project.player.currentTime = 0;
        saveCurrentDraftSilently(project);
        if (state === project && project.step === 3) {
          syncGenerationDOM();
          enterPreview();
        } else if (state.step === 0) refreshRecentSection();
      } catch (error) {
        if (signal.aborted) return;
        project.isGeneratingVideo = false;
        const complete=project.clips.every(Boolean);
        if((error.jobFailed||error.jobInterrupted||error.jobMissing)&&complete)project.composeJobId=null;
        project.taskState=complete?'finish':error.jobMissing?'missing':error.jobFailed||error.jobInterrupted?'failed':'unknown';
        project.genMessage = error.message || '暂时无法确认任务进度';
        saveCurrentDraftSilently(project);
        if (state === project && project.step === 3) {
          syncGenerationDOM();
        } else if (state.step === 0) refreshRecentSection();
      } finally {
        clearInterval(queueTimer);
        if (project.generation === controller) {
          project.generation = null;
          project.isGeneratingVideo = false;
        }
      }
    }

    function bindPlayer(video) {
      function sync() {
        if (video !== activeVideo) return;
        state.player.currentTime = video.currentTime;
        syncPlayerDOM();
      }
      function syncPlayState() {
        if (video !== activeVideo) return;
        state.player.isPlaying = !video.paused;
        syncPlayButtonsDOM();
      }
      let frame;
      function tick(){
        if(video!==activeVideo || video.paused || !video.isConnected)return;
        const t=video.currentTime;
        if(!classicLayout()){
          state.player.currentTime=t;
          const index=getActiveShotIdx();
          if(index!==lastSyncedShotIdx)syncPlayerDOM();
          else syncRhythm(t,index);
        }
        frame=requestAnimationFrame(tick);
      }
      video.addEventListener('playing',()=>{cancelAnimationFrame(frame);tick()});
      video.addEventListener('pause',()=>{cancelAnimationFrame(frame);sync()});
      video.addEventListener('seeking',sync);
      video.addEventListener('timeupdate', sync);
      video.addEventListener('seeked', sync);
      video.addEventListener('play', syncPlayState);
      video.addEventListener('pause', syncPlayState);
    }

    async function replacePreview(url, shotIndex) {
      const project = state;
      const previous = activeVideo;
      const candidate = document.getElementById(previous.id.endsWith('0') ? 'preview-video-1' : 'preview-video-0');
      // Keep the visible video mounted and playing while its replacement buffers and seeks.
      await new Promise((resolve, reject) => {
        let sought = false;
        const timeout = setTimeout(fail, 20000);
        function cleanup() {
          clearTimeout(timeout);
          for (const event of ['loadedmetadata', 'loadeddata', 'seeked', 'canplay', 'error']) {
            candidate.removeEventListener(event, event === 'error' ? fail : ready);
          }
        }
        function fail() {
          cleanup();
          reject(new Error('新版视频加载失败，请重试'));
        }
        function ready() {
          if (!sought && candidate.readyState >= 1) {
            sought = true;
            candidate.currentTime = shotIndex === undefined ? previous.currentTime : directorTimeline(project)[shotIndex].start;
          }
          if (sought && !candidate.seeking && candidate.readyState >= 2) {
            // Re-align after buffering, including a user's seek while the new source loaded.
            const latest = shotIndex === undefined ? previous.currentTime : directorTimeline(project)[shotIndex].start;
            if (Math.abs(candidate.currentTime - latest) > .12) {
              candidate.currentTime = latest;
              return;
            }
            cleanup();
            resolve();
          }
        }
        for (const event of ['loadedmetadata', 'loadeddata', 'seeked', 'canplay', 'error']) {
          candidate.addEventListener(event, event === 'error' ? fail : ready);
        }
        candidate.muted = playerAudioMuted();
        candidate.src = url;
        candidate.load();
      });
      if (state !== project || project.step !== 4 || activeVideo !== previous) return;
      const resume = !previous.paused;
      previous.pause();
      previous.style.opacity = '0';
      previous.setAttribute('aria-hidden', 'true');
      activeVideo = candidate;
      candidate.style.opacity = '1';
      candidate.removeAttribute('aria-hidden');
      candidate.setAttribute('aria-label', '15 秒短视频预览');
      candidate.muted = playerAudioMuted();
      state.player.currentTime = candidate.currentTime;
      syncPlayerDOM();
      state.player.isPlaying = false;
      if (resume) void togglePlay();
    }



    function stopPlayer() {
      stopBgmPreview();
      activeVideo?.pause();
      activeVideo = null;
      state.player.isPlaying = false;
    }

    async function togglePlay() {
      const video = activeVideo;
      if (!video) return;
      if (video.paused) {
        try {
          await video.play();
        } catch (error) {
          if (video === activeVideo && error.name !== 'AbortError') showToast('视频加载失败，请重试');
        }
      } else {
        video.pause();
      }
    }

    function toggleMute() {
      stopBgmPreview();
      state.player.isMuted = !state.player.isMuted;
      if (activeVideo) activeVideo.muted = state.player.isMuted;
      syncPlayButtonsDOM();
    }

    function jumpToShot(idx) {
      if (!activeVideo) return;
      state.player.currentTime = directorTimeline(state)[idx].start;
      activeVideo.currentTime = state.player.currentTime;
      lastSyncedShotIdx = -1;
      syncPlayerDOM();
    }



    function toggleTweakDrawer(idx) {
      if (state.regeneratingSet[idx] || state.undoingSet[idx]) return;
      const moving = [...document.querySelectorAll('.scene-card, #voiceover-card, .editor-export')];
      const positions = new Map(moving.map(element => [element, element.getBoundingClientRect().top]));
      moving.forEach(element => element.getAnimations().filter(animation => animation.id === 'drawer-shift').forEach(animation => animation.cancel()));
      const previous = state.openTweakIndex;
      state.openTweakIndex = previous === idx ? null : idx;
      state.selectedTweaks = [];
      document.querySelectorAll('.drawer-grid').forEach((drawer, i) => {
        drawer.classList.toggle('is-open', i === state.openTweakIndex);
        const card = document.getElementById('scene-card-' + i);
        const button = card.querySelector('[data-tweak-button]');
        button.setAttribute('aria-expanded', String(state.openTweakIndex === i));
        card.querySelectorAll('.chip-btn').forEach(chip => { chip.classList.remove('is-active'); chip.setAttribute('aria-pressed', 'false'); });
      });
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        moving.forEach(element => {
          const offset = positions.get(element) - element.getBoundingClientRect().top;
          if (Math.abs(offset) > .5) {
            const animation = element.animate([
              { transform: `translateY(${offset}px)` }, { transform: 'translateY(0)' }
            ], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' });
            animation.id = 'drawer-shift';
          }
        });
      }
    }

    function toggleTweakChip(chip) {
      const idx = state.selectedTweaks.indexOf(chip);
      if (idx >= 0) state.selectedTweaks.splice(idx, 1);
      else state.selectedTweaks.push(chip);
      document.querySelectorAll('#tweak-drawer-' + state.openTweakIndex + ' .chip-btn').forEach(button => {
        const selected = state.selectedTweaks.includes(button.textContent.trim());
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
    }

    /**
     * 非阻塞单镜头重拍：仅在该镜头卡片和顶部进度段展示 Shimmer，支持撤回上一版
     */
    async function confirmRegenerateShot(idx) {
      const project = state;
      if (project.regeneratingSet[idx] || project.undoingSet[idx] || project.shotEdits?.[idx]) return;
      const shot = project.creative.clips[idx];
      const tags = project.selectedTweaks.length ? [...project.selectedTweaks] : ['优化画面'];
      const previous = { videoUrl: project.clips[idx].videoUrl, tweakNote: shot.tweakNote || '', sceneDesc: shot.sceneDesc, summary: shot.summary, seedance_prompt: shot.seedance_prompt, visual_tags: shot.visual_tags, pendingVisualEdit: Boolean(shot.pendingVisualEdit) };
      project.regeneratingSet[idx] = true;
      project.mediaError = '';
      project.openTweakIndex = null;
      refreshProjectCard(project, idx);
      updateExportState(project);
      try {
        const result = await playback.regenerateClip(shot, tags, project, idx);
        project.clips[idx] = { ...project.clips[idx], videoUrl: result.videoUrl };
        await requestComposition(project);
        shot.prevSnapshot = previous;
        shot.tweakNote = (Array.isArray(result.adjustTags)&&result.adjustTags.length?result.adjustTags:tags).join(' · ');
        shot.pendingVisualEdit = false;
        notifyProject(project, '镜头 ' + (idx + 1) + ' 已重拍完成，可撤回上一版');
      } catch (error) {
        // Preserve the playable previous render and the original source on failure.
        project.clips[idx] = { ...project.clips[idx], videoUrl: previous.videoUrl };
        notifyProject(project, error.message);
      } finally {
        delete project.regeneratingSet[idx];
        refreshProjectCard(project, idx);
        saveCurrentDraftSilently(project);
        updateExportState(project);
      }
    }

    async function undoShotRegenerate(idx) {
      const project = state;
      const shot = project.creative.clips[idx];
      if (!shot.prevSnapshot || project.regeneratingSet[idx] || project.undoingSet[idx] || project.shotEdits?.[idx]) return;
      const previous = shot.prevSnapshot;
      const currentUrl = project.clips[idx].videoUrl;
      project.undoingSet[idx] = true;
      refreshProjectCard(project, idx);
      updateExportState(project);
      try {
        project.clips[idx] = { ...project.clips[idx], videoUrl: previous.videoUrl };
        await requestComposition(project);
        shot.sceneDesc = previous.sceneDesc;
        if (previous.summary) shot.summary = previous.summary;
        if (previous.seedance_prompt) shot.seedance_prompt = previous.seedance_prompt;
        if (previous.visual_tags) shot.visual_tags = previous.visual_tags;
        shot.pendingVisualEdit = Boolean(previous.pendingVisualEdit);
        shot.tweakNote = previous.tweakNote;
        shot.prevSnapshot = null;
        notifyProject(project, '镜头 ' + (idx + 1) + ' 已恢复上一版画面');
      } catch (error) {
        project.clips[idx] = { ...project.clips[idx], videoUrl: currentUrl };
        notifyProject(project, error.message);
      } finally {
        delete project.undoingSet[idx];
        refreshProjectCard(project, idx);
        saveCurrentDraftSilently(project);
        updateExportState(project);
      }
    }

    async function selectBgm(value){
      const track=findBgm(value);
      if(!track)return showToast('这首配乐暂不可用，请重新选择');
      if(bgmPreviewSession&&bgmPreviewSession.trackId!==track.id)void playBgmPreview(track);
      const pending=selectBgmName(track.name);syncBgmCards();await pending;syncBgmCards();
    }

    function switchPromoTab(tab) {
      state.promoTab = tab;
      state.copySuccess = false;
      renderExportModalContent();
    }

    function downloadVideo() {
      if (hasPendingMedia(state) || voiceIsDirty() || state.mediaError) return showToast('请等待最新修改合成完成后下载');
      const fileName = `${demoName(state)}_15s短视频.mp4`;
      const link = document.createElement('a');

      link.href=state.composition.videoUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      feedback(document.querySelector('[data-modal-action=download]'),'已开始下载');
    }

    async function copyPromoCopy() {
      const project = state;
      const current = project.creative.socialCopy[project.promoTab];
      const text = current.title + '\n\n' + current.body + '\n\n' + current.tags;
      try {
        await navigator.clipboard.writeText(text);
        if (state !== project) return;
        project.copySuccess = true;
        renderExportModalContent();
        setTimeout(() => {
          project.copySuccess = false;
          updateExportState(project);
        }, 2000);
      } catch {
        showToast('复制失败，请手动选中复制');
      }
    }

    /**
     * ============================================================================
     * 主渲染函数与初始化
     * ============================================================================
     */
    function invalidateBrief() {
      if(state.pendingCard){Object.assign(state,state.pendingCard);state.pendingCard=null}
      if(state.pendingPromo!=null){state.storePromo=state.pendingPromo;state.pendingPromo=null}
      state.mediaError='';
      state.appliedRevision=state.composeRevision;
      creativeHistory.delete(state);
      invalidatePublishBrief(state);
      state.briefRevision += 1;
      state.creative = null;
      state.voiceTrack = null;
      state.voiceoverDraft = '';
      state.composition = null;
      state.clips = [null, null, null];
      state.clipJobs = [null, null, null];
      state.clipJobIds = [null, null, null];
      state.clipBatchId = null;
      state.clipBatchSubmission = null;
      state.genStartedAt = 0;
      state.maxStep = 1;
      renderHeader();
      syncPromoActions();
    }

    function creativeParams(project) {
      const sceneTags = SCENE_TAGS;
      if(project.briefVersion===3){
        const festive=project.rhythmId==='festive';
        return {briefVersion:3,productName:project.productName,imageUrl:project.productImageUrl,
          sellingPoints:project.tags.filter(tag=>!sceneTags.includes(tag)),scenes:[],rhythmId:project.rhythmId,
          variantIndex:project.variantIndex,productKind:project.rhythmId==='visual-impact'?project.productKind||'新品':undefined,
          storeName:project.storeName?.trim()||undefined,
          season:project.creative?.filmSettings?.season||project.season,shopType:project.shopType,storePromo:project.storePromo?.trim()||undefined,
          ...(festive?{festival:project.festival,festivalDate:project.festivalDate,festivalYear:project.festivalYear,temperature:project.temperature}:{})};
      }
      return {
        productName: project.productName,
        imageUrl: project.productImageUrl,
        briefVersion:project.storeName?.trim()?2:1,
        scenes: project.rhythmId==='pain-point'?[project.scene||'饭后']:[],
        occasion:project.rhythmId==='vibe-visit'?project.occasion||'元旦':undefined,
        price:project.rhythmId==='vibe-visit'?'':project.price||'',pickup:project.pickup||'',
        productKind:project.rhythmId==='visual-impact'?project.productKind:undefined,
        sellingPoints: project.tags.filter(tag => !sceneTags.includes(tag)),
        variantIndex: project.variantIndex, rhythmId: project.rhythmId, storeName:project.storeName?.trim()||undefined, storePromo:project.storePromo?.trim()||undefined
      };
    }

    async function requestCreative(refresh, candidate=null) {
      if (state.isGeneratingCreative) return;
      const imageProblem = imageQualityProblem(state);
      if (imageProblem) return showToast(imageProblem);
      const source=state, project=candidate||source;
      // Older non-festive drafts may have no store card.
      if (!candidate && !validateBriefForm(project)) return;
      const revision = ++source.briefRevision;
      const step = source.step;
      const snapshot=refresh&&project.creative&&project.creative.rhythmId===project.rhythmId
        ?Object.fromEntries(['creative','variantIndex','voiceoverDraft','voiceTrack','socialEdits','clips','clipJobs','clipJobIds','clipBatchId','clipBatchSubmission','genStartedAt','composition','maxStep'].map(k=>[k,project[k]])):null;
      if (refresh) project.variantIndex += 1;
      source.isGeneratingCreative = true;
      source.switchingTo=candidate?.rhythmId;
      render();
      try {
        const creative = await playback.generateCreative(creativeParams(project));
        if (state !== source || source.step !== step || source.deleted) return;
        if (revision !== source.briefRevision) return showToast('资料已修改，请重新生成分镜');
        if(candidate && (creative.rhythmId!==candidate.rhythmId || creative.clips?.length!==3))
          throw Error('未收到完整的新模板分镜，已保留原稿');
        if (imageQualityProblem(project)) return showToast(imageQualityProblem(project));
        creative.clips.forEach((shot, idx) => {
          shot.label = '镜头 ' + (idx + 1);
          shot.prevSnapshot = null;
        });
        if(snapshot)creativeHistory.set(project,snapshot);else creativeHistory.delete(project);
        project.creative = creative;rememberStore(project);project.copyNeedsReview=false;
        project.draftStarted=true;project.socialEdits={};
        project.voiceoverDraft = creative.voiceover;
        project.voiceTrack = null;
        project.clips = [null, null, null];
        project.clipJobs = [null, null, null];
        project.clipJobIds = [null, null, null];
        project.clipBatchId = null;
        project.clipBatchSubmission = null;
        project.genStartedAt = 0;
        project.composition = null;
        project.maxStep = 2;
        project.isGeneratingCreative = false;
        if(candidate){
          // Commit only after all three new shots arrive. The source keeps its edits and paid assets.
          if(untouchedSwitches.has(source))project.draftId=source.draftId;
          previousTemplate.delete(source);
          previousTemplate.set(project,source);
          project.step=2;
          state=project;
        }else if(!refresh)goToStep(2);
        saveCurrentDraftSilently(project);
        if(candidate)untouchedSwitches.add(project);
      } catch (error) {
        notifyProject(source, error.message);
      } finally {
        source.isGeneratingCreative = false;
        delete source.switchingTo;
        if ((state === source || state === candidate) && state.step <= 2){
          render();
          if(candidate&&state.step===2){
            const button=document.querySelector('[data-rhythm][aria-pressed=true]');
            button?.focus({preventScroll:true});

          }
        }
      }
    }

    function notifyProject(project, message) {
      if (state === project && state.step !== 0) showToast(message);
    }

    function generationQueueHint(project = state) {
      return project.isGeneratingVideo && project.autoSaveStatus === 'saved' && Date.now()-project.genStartedAt >= 120000 &&
        project.genStatuses.some(status=>status==='queued'||status==='filming');
    }

    function generationStatusMarkup(status) {
      if(!classicLayout()){
        const labels={unknown:'待查询',done:'已完成',failed:'可重试',queued:'排队中',filming:'生成中'};
        const check=status==='done'?'<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" pathLength="1"/></svg>':'';
        return `<span class="shot-status">${check}${labels[status]||'等待生成'}</span>`;
      }
      const text = status==='done'?'✓ 已完成':status==='failed'?'可重试':status==='queued'?'生成中 · 云端排队':status==='filming'?'生成中':'等待生成';
      const colors = status==='done'?'bg-blue-600 text-white':status==='failed'?'bg-amber-50 text-amber-700':'bg-blue-50 text-blue-600';
      return `<span class="inline-flex px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${colors}">${text}</span>`;
    }

    function syncGenerationDOM(){
      if(state.step!==3)return;
      const title=document.getElementById('gen-headline'),fill=document.getElementById('gen-progress-fill');
      const done=state.clips.filter(Boolean).length;
      document.getElementById('gen-count').textContent=done+' / 3 镜头完成';
      document.getElementById('gen-explain').textContent=taskExplanation();
      document.getElementById('gen-leave').textContent=state.isGeneratingVideo?'停止等待，返回分镜':'返回分镜';
      document.getElementById('gen-home').hidden=!state.isGeneratingVideo;
      if(title)title.textContent=getGenStatusHeadline();

      if(fill)fill.style.transform=`scaleX(${done/3})`;
      document.querySelector('[role=progressbar]')?.setAttribute('aria-valuenow',String(done));
      const hint=document.getElementById('gen-queue-hint');
      if(hint){hint.classList.toggle('opacity-0',!generationQueueHint());hint.setAttribute('aria-hidden',String(!generationQueueHint()));}
      const retry=document.getElementById('gen-retry');
      if(retry){retry.hidden=state.isGeneratingVideo;retry.textContent=taskAction();}
      document.querySelectorAll('.gen-card').forEach((card,index)=>{
        const status=!state.isGeneratingVideo&&['queued','filming','pending'].includes(state.genStatuses[index])?'unknown':state.genStatuses[index];
        if(card.dataset.genStatus!==status){
          card.dataset.genStatus=status;
          card.querySelector('.gen-status-slot').innerHTML=generationStatusMarkup(status);
        }
        const active=state.isGeneratingVideo&&(status==='queued'||status==='filming');
        for(const [name,enabled] of [['is-shimmer',active],['border-blue-600',status==='done'],
          ['ring-2',active||status==='done'],['ring-blue-600/15',status==='done'],
          ['border-blue-300',active],['ring-blue-600/10',active],['border-slate-200/80',!active&&status!=='done']]){
          card.classList.toggle(name,enabled);
        }
        const message=card.querySelector('.gen-status-message');if(message)message.textContent=state.genMessages[index]||'';
        const visual=card.querySelector('.gen-visual-inner');
        if(visual && !classicLayout()){
          const url=state.clips[index]?.videoUrl;
          if(status==='done' && url && visual.querySelector('video')?.getAttribute('src')!==url)
            visual.innerHTML=shotFrame(index);
          const video=visual.querySelector('video');
          if(video && status==='done' && video.readyState>=2) revealFrame(video);
        }else if(visual){
          visual.classList.toggle('opacity-40',status!=='done');visual.classList.toggle('grayscale',status!=='done');
          visual.classList.toggle('scale-[1.02]',status!=='done');
          if(status==='done'&&state.clips[index]&&!visual.querySelector('video'))visual.innerHTML=getShotVisualHtml(getCurrentDirection().clips[index]);
        }
      });
    }

    function hasPendingMedia(project) {
      return Boolean(project.voiceUpdating || project.voiceRefreshing || project.composePromise || Object.keys(project.regeneratingSet).length ||
        Object.keys(project.undoingSet).length || Object.values(project.shotEdits || {}).some(Boolean));
    }

    function updateExportState(project) {
      if (state === project && document.getElementById('export-modal').classList.contains('is-open')) {
        renderExportModalContent();
      }
    }



    async function requestComposition(project) {
      project.composeRevision += 1;
      project.mediaError = '';
      if (!project.composePromise) {
        project.composePromise = (async () => {
          while (project.appliedRevision < project.composeRevision) {
            const revision = project.composeRevision;
            if (!project.voiceTrack) project.voiceTrack = await playback.updateVoiceover(project.creative.voiceover, undefined, project);
            const clips = structuredClone(project.clips);
            const voiceTrack = project.voiceTrack;
            const bgm = project.desiredBgm;
            const result = await playback.compose(clips, voiceTrack, bgm, undefined, undefined, project);
            // A newer edit supersedes this render. Compose the latest complete snapshot.
            if (revision !== project.composeRevision) continue;
            if (state === project && project.step === 4 && activeVideo) showToast('已演示修改流程，样片画面与声音保持原版');
            project.composition = result;
            project.player.bgm = bgm;
            project.appliedRevision = revision;
            void ensurePublishCopy(project);
            if (state === project && project.step === 4) {
              const text = document.getElementById('player-bgm-text');
              if (text) text.textContent = bgm;
              lastSyncedShotIdx = -1;
              syncPlayerDOM();
              syncPlayButtonsDOM();
            }
            saveCurrentDraftSilently(project);
          }
        })().catch(error => {
          project.mediaError = error.message;
          throw error;
        }).finally(() => {
          project.composePromise = null;
          syncVoiceCard(project);
          saveCurrentDraftSilently(project);
          updateExportState(project);
        });
      }
      updateExportState(project);
      return project.composePromise;
    }



    function refreshProjectCard(project, idx) {
      if (state !== project || state.step !== 4) return;
      refreshSingleShotCardDOM(idx);
      document.getElementById('seg-track-' + idx)?.classList.toggle('is-shimmer',
        Boolean(project.regeneratingSet[idx] || project.undoingSet[idx]));
    }

    function findProduct(name) {
      const value = (name || '').trim();
      return PRODUCTS.find(product => value!=='' && value===product.name);
    }

    function matchProductImage() {
      if (!state.selectedPresetId || state.selectedPresetId===findProduct(state.productName)?.id) return;
      resetImageQuality(state);
      state.productImageUrl=null;
      state.imageCropSource=null;
      state.imageSource='removed';
      state.isSampleImage=false;
    }

    function migrateCreative(creative) {
      if (!creative) return null;
      if (creative.clips?.length === 3 && typeof creative.voiceover === 'string') return structuredClone(creative);
      if (creative.shots?.length !== 3) return null;
      return {
        title: creative.title, styleTag: creative.styleTag, summary: creative.summary,
        clips: creative.shots.map(({ subtitle, ...visual }) => visual),
        voiceover: creative.shots.map(shot => shot.subtitle || '').join(''),
        socialCopy: creative.promo,
        legacyCues: creative.shots.map((shot, idx) => ({ start: idx * 5, end: (idx + 1) * 5, text: shot.subtitle || '' }))
      };
    }

    function voiceLength(value) {
      return (value.match(/[\p{L}\p{N}]/gu) || []).length;
    }

    function voiceIsDirty(project = state) {
      return project.voiceoverDraft.trim() !== (project.voiceTrack?.text || project.creative?.voiceover || '').trim() ||
        Boolean(project.voiceTrack && project.voiceTrack.voicePreset !== project.voiceStyle);
    }

    function voiceCountText(value) {
      const count = voiceLength(value);
      return count + '字 · 约' + Math.ceil(count / 3) + '秒';
    }



    function renderVoiceButton(){
      const dirty=voiceIsDirty(),visible=dirty||state.voiceUpdating||state.voiceSuccess||Boolean(state.voiceMessage||state.mediaError);
      const label=state.voiceUpdating?'合成中…':state.voiceSuccess&&!dirty?'✓ 已更新':state.mediaError&&!dirty?'重新合成':'更新配音';
      return `<button id="update-voice-button" type="button" onclick="updateVoiceover()" class="voice-update inline-flex items-center gap-1 min-h-[34px] px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold ${visible?'is-visible':''}" ${state.voiceUpdating||state.voiceRefreshing||!state.voiceoverDraft.trim()?'disabled':''} ${visible?'':'tabindex="-1" aria-hidden="true"'}>${label}</button>`;
    }

    function syncVoiceCard(project=state){
      if(state!==project||project.step!==4)return;
      syncVoicePresets(project);
      const card=document.getElementById('voiceover-card');card?.classList.toggle('is-loading',project.voiceUpdating||project.voiceRefreshing);
      syncTalk();
      const slot=document.getElementById('voice-action-slot');if(slot){const t=document.createElement('template');t.innerHTML=renderVoiceButton();const next=t.content.firstElementChild,current=slot.firstElementChild;if(current){current.className=next.className;current.textContent=next.textContent;current.disabled=next.disabled;current.tabIndex=next.tabIndex;if(next.hasAttribute('aria-hidden'))current.setAttribute('aria-hidden','true');else current.removeAttribute('aria-hidden')}else slot.append(next)}
      const message=document.getElementById('voice-message');if(message)message.textContent=project.voiceMessage||project.mediaError;
      updateExportState(project);
    }

    function editVoiceover(value) {
      if (state.step === 2) {
        state.creative.voiceover = value;
        state.voiceoverDraft = value;
        state.voiceTrack = null;
        state.composition = null;
        state.maxStep = 2;
        renderHeader();
      } else {
        state.voiceoverDraft = value;
        state.voiceSuccess = false;
        syncVoiceCard();
      }
      const counter = document.getElementById('voice-count');
      if (counter) {
        counter.classList.toggle('is-long', voiceLength(value) > 45);
        counter.querySelectorAll('span').forEach(span => { span.textContent = voiceCountText(value); });
      }
      syncVoiceStats();
      saveCurrentDraftSilently();
    }

    function voicePresetId(value) {
      return ({xiaoyi:'energetic',xiaoxiao:'friendly',yunxi:'friendly'})[value] || (VOICE_STYLES.some(v=>v.id===value)?value:'friendly');
    }

    function applyRhythmAudioDefaults(project=state) {
      project.voiceStyle=RHYTHM_VOICES[project.rhythmId] || 'friendly';
      let bgm=project.rhythmId==='visual-impact'?'funky':preferences.defaultBgm;
      if(project.rhythmId==='festive'){
        const event=project.festival||'';
        bgm=/圣诞/.test(event)?'christmas':/七夕|情人|告白|中秋/.test(event)?'jazz':
          /店庆|周年|开业|跨年|春节|派对/.test(event)?'funky':/万圣|期末|夜市/.test(event)?'lofi':'guitar';
      }
      project.desiredBgm=project.player.bgm=getBgm(bgm).name;
    }

    function renderVoicePresets() {
      return `<div class="voice-presets" role="group" aria-label="口播音色">${VOICE_STYLES.map(preset=>`<button type="button" data-voice-preset="${preset.id}" onclick="selectVoicePreset('${preset.id}')" aria-pressed="${voicePresetId(state.voiceStyle)===preset.id}" ${state.voiceUpdating||state.voiceRefreshing?'disabled':''}>${preset.label}</button>`).join('')}</div>`;
    }

    function syncVoicePresets(project=state) {
      if(state!==project)return;
      document.querySelectorAll('[data-voice-preset]').forEach(button=>{
        button.setAttribute('aria-pressed',String(button.dataset.voicePreset===voicePresetId(project.voiceStyle)));
        button.disabled=project.voiceUpdating||project.voiceRefreshing;
      });
    }

    async function selectVoicePreset(id) {
      const project=state;
      if(project.voiceUpdating||project.voiceRefreshing||!VOICE_STYLES.some(v=>v.id===id))return;
      if(project.voiceStyle===id&&project.voiceTrack?.voicePreset===id&&!voiceIsDirty(project))return;
      const previousStyle=project.voiceStyle,previousTrack=project.voiceTrack;
      project.voiceStyle=id;
      syncVoicePresets(project);
      const success=await updateVoiceover(project);
      if(success===false){project.voiceStyle=previousStyle;project.voiceTrack=previousTrack;}
      syncVoicePresets(project);
      saveCurrentDraftSilently(project);
    }

    async function updateVoiceover(project = state) {
      const text = project.voiceoverDraft.trim();
      if (project.voiceUpdating || project.voiceRefreshing || !text) return;
      const warning = promoClaimWarning(text, project);
      if(warning){
        project.voiceMessage = warning;
        syncVoiceCard(project);
        return false;
      }
      project.voiceUpdating = true;
      project.voiceSuccess = false;
      project.voiceMessage = '';
      const version = ++project.voiceRequestVersion;
      syncVoiceCard(project);
      try {
        const track = project.mediaError && !voiceIsDirty(project) && project.voiceTrack ? project.voiceTrack : await playback.updateVoiceover(text, undefined, project);
        if (version !== project.voiceRequestVersion) return;
        project.voiceTrack = track;
        project.creative.voiceover = track.text;
        await requestComposition(project);
        project.voiceSuccess = true;
        project.voiceMessage = '';
        setTimeout(() => {
          project.voiceSuccess = false;
          syncVoiceCard(project);
        }, 2000);
        return true;
      } catch (error) {
        project.voiceMessage = '配音更新未完成，可再次点击重试';
        notifyProject(project, error.message);
        return false;
      } finally {
        project.voiceUpdating = false;
        syncVoiceCard(project);
        saveCurrentDraftSilently(project);
      }
    }

    function subtitleAtTime(time) {
      const cues = state.composition?.cues || state.creative?.legacyCues || [];
      return cues.find(cue => time >= cue.start && time < cue.end)?.text || '';
    }













    function brandMark() {
      return `<svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <path d="M5 11V7.5C5 6.11929 6.11929 5 7.5 5H11" stroke="#1E3A8A" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M27 21V24.5C27 25.8807 25.8807 27 24.5 27H21" stroke="#1E3A8A" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M11 27H7.5C6.11929 27 5 25.8807 5 24.5V21" stroke="#1E3A8A" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M13.5 11.8C13.5 11.1 14.28 10.68 14.86 11.06L21.1 15.26C21.62 15.61 21.62 16.39 21.1 16.74L14.86 20.94C14.28 21.32 13.5 20.9 13.5 20.2V11.8Z" fill="#1E3A8A"/>
        <path d="M24.5 3.5L25.55 6.45L28.5 7.5L25.55 8.55L24.5 11.5L23.45 8.55L20.5 7.5L23.45 6.45L24.5 3.5Z" fill="#FF7A00"/>
      </svg>`;
    }

    function renderSellingTags() {
      const tags=[...new Set([...ALL_TAGS,...(state.customTags||[]),...state.tags])];
      return tags.map(tag=>`<button type="button" class="chip-btn ${state.tags.includes(tag)?'is-active':''}"
        aria-pressed="${state.tags.includes(tag)}" data-tag="${escapeHtml(tag)}" onclick="toggleTag(this.dataset.tag)">${escapeHtml(tag)}</button>`).join('');
    }

    function addCustomTag(event){
      state.tagsEdited=true;event?.preventDefault();const input=document.getElementById('custom-tag-input'),tag=input.value.trim().slice(0,24);if(!tag)return triggerInputShake(input);
      if(state.creative&&!preserveDirection())return;
      if(!ALL_TAGS.includes(tag)&&!state.customTags.includes(tag))state.customTags.push(tag);if(!state.tags.includes(tag))state.tags.push(tag);state.isSmartInferred=false;state.customTagInput='';invalidateBrief();syncSellingTags();input.value='';saveCurrentDraftSilently();
    }

    function icon(name) {
      return `<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="assets/icons/reicon.svg#${name}"></use></svg></span>`;
    }

    function renderHeader(){renderTopNav()}

    function renderHome() {
      return `
        <div class="home-gradient min-h-screen w-full pt-[148px] pb-24 px-4 sm:px-6 view-enter">
          <div class="max-w-[1160px] mx-auto">
            <!-- Hero 居中区 -->
            <section class="text-center flex flex-col items-center">
              <!-- Option A 居中无框 Logo B + 深钴蓝品牌名 -->
              <div class="hero-brand inline-flex items-center justify-center gap-2">
                ${renderLogoB(28)}
                <span class="text-[20px] font-bold text-[#1E3A8A] tracking-[-0.02em] leading-none">小店导演</span>
              </div>

              <!-- 单行主标题 -->
              <h1 class="mt-5 hero-title text-[clamp(24px,4.5vw,46px)] leading-[1.24] tracking-[-0.03em] whitespace-nowrap font-bold text-[#1E3A8A] isolate">
                一杯新品，拍成<span class="hero-highlight">爆款<svg class="headline-arc" viewBox="0 0 100 10" fill="none" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M 4 7.5 Q 50 2 96 7" stroke="#F97316" stroke-width="4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></span>
              </h1>

              <!-- 白底胶囊输入框 -->
              <form class="w-full max-w-[620px] mt-8" onsubmit="handleHeroSubmit(event)">
                <div id="hero-capsule" class="flex items-center gap-2.5 bg-white border border-white/90 rounded-full p-1.5 pl-5 shadow-[0_12px_32px_rgba(29,78,216,0.16)]">
                  <span class="text-blue-600 shrink-0 flex items-center justify-center" aria-hidden="true">
                    <svg class="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2L14.3 9.2L21.5 11.5L14.3 13.8L12 21L9.7 13.8L2.5 11.5L9.7 9.2L12 2Z"/>
                    </svg>
                  </span>
                  <span class="hero-input-wrap">
                  <input
                    id="hero-input" aria-label="饮品名称" maxlength="150"
                    type="text"
                    value="${escapeHtml(state.heroInput)}"
                    oninput="state.heroInput = this.value"
                    placeholder="${window.matchMedia('(max-width: 640px)').matches ? '输入饮品名，如千目抹茶' : '输入饮品名称，例如：千目抹茶、生椰拿铁...'}"
                    autocomplete="off"
                    class="flex-1 min-w-0 bg-transparent border-0 outline-none text-[15.5px] text-slate-900 placeholder:text-slate-400 py-2.5 px-1"
                  />
                    <span class="hero-mobile-placeholder" aria-hidden="true">输入饮品名，如千目抹茶</span>
                  </span>
                  <button type="submit" class="h-[46px] px-6 rounded-full bg-gradient-to-br from-[#FF8A00] to-[#F97316] hover:from-[#FF991F] hover:to-[#EA580C] text-white text-[14.5px] font-bold shadow-[0_8px_20px_rgba(249,115,22,0.34)] whitespace-nowrap shrink-0">
                    开始创作 →
                  </button>
                </div>
              </form>
            </section>

            <section class="home-inspiration mt-10" aria-label="成片模板">
              <div class="sample-section-heading"><h2>选一个拍摄模板</h2><p>先看 15 秒样片，再用自己的饮品试拍</p></div>
              ${renderSampleTemplates('home')}
            </section>
          </div>
        </div>
      `;
    }

    function refreshRecentSection(){if(state.step===0)renderHeader()}

    function productImageSection() {
      return `<div id="product-image-section">
        <div class="field-label"><span>商品实拍图</span><span class="field-hint">选填</span></div>
        ${state.productImageUrl?`<div class="upload-frame" ondragover="event.preventDefault();this.classList.add('is-dragover')"
          ondragleave="this.classList.remove('is-dragover')" ondrop="handleImageDrop(event)">
          <div class="upload-preview-box"><img src="${escapeHtml(state.productImageUrl)}" class="uploaded-img" alt="${escapeHtml(state.productName)}商品图" /></div>
          <div class="upload-preview-info"><strong>商品图已就绪</strong><p>镜头 2 将以这张图片为首帧</p>
            <div class="upload-actions"><label class="btn-secondary btn-sm" tabindex="0" aria-label="替换图片" onkeydown="activateFileLabel(event)">
              ${icon('image')} 更换实拍图<input type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="handleImageUpload(event)" /></label>
              <button type="button" class="text-button btn-sm" onclick="clearProductImage()" aria-label="移除图片">移除</button></div>
          </div></div>`:`<label class="upload-dropzone" tabindex="0" onkeydown="activateFileLabel(event)"
            ondragover="event.preventDefault();this.classList.add('is-dragover')" ondragleave="this.classList.remove('is-dragover')" ondrop="handleImageDrop(event)">
            <span class="upload-icon-circle">${icon('upload')}</span><strong>点击选择或拖拽商品实拍图</strong>
            <span class="field-hint">JPG、PNG 或 WebP · 10 MB 以内</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="handleImageUpload(event)" /></label>`}
      </div>`;
    }

    function renderStep1() {
      const hasPreview = Boolean(state.productImageUrl);
      const activeRhythm = getRhythm(state.rhythmId);
      const photoShotNum = activeRhythm.productShotIndex + 1;

      return `
        <div class="max-w-[1160px] mx-auto px-4 sm:px-7 pt-8 pb-20 view-enter">
          <div class="flex items-center justify-between gap-4 mb-5 flex-wrap">
            <h1 class="text-2xl font-bold text-slate-900 tracking-[-0.02em]">这次想拍什么？</h1>
            <span class="text-[13px] text-slate-500">15 秒竖屏短片 · 3 个镜头</span>
          </div>

          <section class="purpose-panel">${purposePicker()}<div id="purpose-controls">${purposeOptions()}</div></section>
          <div class="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 items-start">
            <!-- 饮品和片尾信息 -->
            <div class="bg-white rounded-[20px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.04)] p-6 sm:p-7 flex flex-col gap-6">
              <div class="autofill-field">
                <label class="block text-[14.5px] font-semibold text-slate-900 mb-2.5" for="step1-product-input">
                  商品名称 <span class="text-orange-500">*</span>
                </label>
                <input
                  id="step1-product-input"
                  type="text"
                  value="${escapeHtml(state.productName)}"
                  maxlength="150" oninput="onStep1ProductInput(this.value)"
                  placeholder="例如：千目抹茶、生椰拿铁"
                  class="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 focus:ring-[3px] focus:ring-blue-600/10 outline-none text-[15px] text-slate-900 transition"
                />
                <p id="image-autofill-hint" class="autofill-hint" ${state.imageAutofillApplied?'':'hidden'}>请核对识别的品名，图片建议需手动勾选</p>
              </div>

              <div>
                <div class="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                  <span class="text-[14.5px] font-semibold text-slate-900">商品卖点</span>
                  <span class="text-xs text-slate-500">选填 · 只使用你勾选的内容</span>
                </div>
                <div id="selling-tag-group" class="flex flex-wrap gap-2">
                  ${state.allTags.filter(tag=>!SCENE_TAGS.includes(tag)).map(tag => {
                    const active = state.tags.includes(tag);
                    return `
                      <button type="button" data-tag="${escapeHtml(tag)}" onclick="toggleTag(this.dataset.tag)" aria-pressed="${active}" class="min-h-[36px] px-3.5 rounded-full text-[13px] border transition active:scale-[0.97] ${active ? 'bg-blue-600 border-blue-600 text-white font-semibold shadow-sm' : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 font-medium'}">
                        ${escapeHtml(tag)}${!active && (state.suggestedTags||[]).includes(tag)?' · 图片建议':!active && inferSmartTags(state.productName).includes(tag)?' · 品名建议':''}
                      </button>
                    `;
                  }).join('')}
                </div>
                <div class="mt-3 flex items-center gap-2 max-w-[400px]">
                  <input
                    id="custom-tag-input" aria-label="自定义卖点" maxlength="24"
                    type="text"
                    value="${escapeHtml(state.customTagInput)}"
                    oninput="state.customTagInput = this.value"
                    onkeydown="if(event.key==='Enter'){ event.preventDefault(); addCustomTag(); }"
                    placeholder="输入自定义卖点，如：少糖更顺口"
                    class="flex-1 min-w-0 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 outline-none text-[13.5px] text-slate-900 transition"
                  />
                  <button type="button" onclick="addCustomTag()" class="min-h-[40px] px-4 rounded-xl bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 text-[13px] font-semibold text-slate-800 active:scale-[0.97] transition shrink-0">
                    + 添加
                  </button>
                </div>
              </div>
              <div class="${state.briefVersion===3?'film-brief':'store-promo-field'}">${briefFields()}</div>
              ${state.briefVersion===3?'':`<section class="card-proof"><div class="brief-heading"><b>片尾信息预览</b><small id="proof-time">最后 ${activeRhythm.durations[2]} 秒</small></div>
                <div id="proof-text">${cardText(pendingDetails())}</div>
              </section>`}
            </div>

            <!-- 右列卡片：本地实拍图上传与9:16安全区 + 6 张 1:1 预置缩略图 -->
            <div id="product-image-section" class="bg-white rounded-[20px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.04)] p-6 sm:p-7 flex flex-col gap-6">
              <div>
                <div class="flex items-center justify-between gap-2 mb-3 flex-wrap">
                  <span class="text-[14.5px] font-semibold text-slate-900">商品实拍图</span>
                  <span class="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-600 text-xs font-semibold">${['visual-impact','festive'].includes(state.rhythmId)?'三镜主体参考':state.rhythmId==='vibe-visit'?'镜头 3 主体参考':`将作为镜头 ${photoShotNum} 首帧`}</span>
                </div>

                ${hasPreview ? `
                  <div class="rounded-2xl overflow-hidden border border-slate-200 bg-[#F8FAFC]">
                    ${renderProductCropPreview()}
                    <div class="px-3.5 py-3 bg-white border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                      <span class="text-[13px] font-semibold text-slate-800">
                        ${state.imagePolish?.status==='ready'&&!state.imagePolish.isMock?'AI 润色图':state.selectedPresetId ? `示例图 · ${escapeHtml(getPreset(state.selectedPresetId).name)}` : state.imageSource==='upload'?'已上传实拍图':'原片参考图'}
                      </span>
                      <div class="flex items-center gap-1.5">
                        <label tabindex="0" onkeydown="activateFileLabel(event)" class="inline-flex items-center justify-center min-h-[34px] px-3 rounded-xl bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 text-xs font-semibold text-slate-700 cursor-pointer transition">
                          <span>替换图片</span>
                          <input aria-label="上传商品实拍图" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" onchange="handleFileUpload(event)" />
                        </label>
                        <button type="button" onclick="clearProductImage()" class="min-h-[34px] px-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition">清除</button>
                      </div>
                    </div>
                  </div>
                ` : `
                  <label
                    tabindex="0" onkeydown="activateFileLabel(event)" class="flex flex-col items-center justify-center aspect-[4/3]  w-full p-6 rounded-2xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] hover:border-blue-500 hover:bg-blue-50/50 text-center cursor-pointer transition"
                    ondragover="event.preventDefault(); this.classList.add('border-blue-500','bg-blue-50');"
                    ondragleave="this.classList.remove('border-blue-500','bg-blue-50');"
                    ondrop="handleFileDrop(event)"
                  >
                    <div class="w-12 h-12 rounded-full bg-white border border-blue-100 text-blue-600 flex items-center justify-center mb-3 shadow-sm">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"/>
                      </svg>
                    </div>
                    <div class="text-[14.5px] font-semibold text-slate-900">点击或拖拽上传商品实拍图</div>
                    <div class="text-xs text-slate-500 mt-1">支持 JPG / PNG · 不上传将按文字生成</div>
                    <input aria-label="上传商品实拍图" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" onchange="handleFileUpload(event)" />
                  </label>
                `}
                <div id="image-polish-controls" aria-live="polite">${renderImagePolishControls()}</div>
                <div id="image-quality-feedback" aria-live="polite" aria-atomic="true">${renderImageQualityNotice()}</div>
              </div>

              <!-- 6 张严格 1:1 正方形预置缩略图 -->
              <div>
                <div class="text-xs font-semibold text-slate-500 mb-2.5">同名商品可手动使用示例图 · 非门店实拍</div>
                <div class="preset-row grid grid-cols-3 gap-2">
                  ${PRESET_VIDEOS.map(drink => {
                    const selected = state.productImageUrl === drink.poster;
                    const mismatch=state.productName.trim() && state.productName.trim()!==drink.name;
                    return `
                      <button type="button" ${mismatch?'disabled style="opacity:.45"':''} onclick="pickStep1Preset('${drink.id}')" class="flex flex-col items-center gap-1.5 p-1 rounded-xl border-2 transition active:scale-95 ${selected ? 'border-blue-600 bg-blue-50' : 'border-transparent bg-slate-50 hover:bg-blue-50/60'}" title="${escapeHtml(drink.name)}">
                        <div class="w-full aspect-square rounded-lg overflow-hidden bg-slate-200">
                          ${renderCoverImg(drink.poster, drink.name, drink.id)}
                        </div>
                        <span class="text-[11px] font-semibold truncate max-w-full ${selected ? 'text-blue-600' : 'text-slate-600'}">${escapeHtml(drink.name)}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 flex items-center justify-between gap-4 flex-wrap">
            <button type="button" onclick="goHome()" class="min-h-[40px] px-3 rounded-xl text-[13.5px] font-semibold text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 transition">← 返回首页</button>
            <button id="generate-creative-button" type="button" onclick="submitStep1()" ${state.isGeneratingCreative||imageQualityProblem(state)?'disabled':''} class="min-h-[44px] px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-[14.5px] font-semibold shadow-[0_6px_18px_rgba(37,99,235,0.24)] active:scale-[0.97] transition disabled:opacity-50 disabled:cursor-not-allowed">
              ${state.isGeneratingCreative?'正在构思分镜…':state.imageSource==='upload'&&state.imageQuality?.status==='checking'?'正在检查图片…':'查看示例分镜 →'}
            </button>
          </div>
        </div>
      `;
    }

    function renderVisual(idx) {
      const clip = state.clips[idx];
      if (clip?.videoUrl) return `<video src="${escapeHtml(clip.videoUrl)}" muted playsinline preload="metadata" aria-label="镜头 ${idx+1}"></video>`;
      if (idx===1 && state.productImageUrl) return `<img src="${escapeHtml(state.productImageUrl)}" alt="${escapeHtml(state.productName)}" />`;
      return `<div class="placeholder">${icon('video')}</div>`;
    }

    function directorTimeline(project = state) {
      const explicit = project.creative?.clips?.map(clip => clip.duration);
      const durations = explicit?.length === 3 && explicit.every(value => Number.isFinite(value) && value > 0) && explicit.reduce((a,b)=>a+b,0) === 15
        ? explicit : project.composition ? project.composition.durations || [5,5,5] : getRhythm(project.rhythmId).durations;
      let start = 0;
      return durations.map((duration, index) => {
        const act = { index, start, end: start + duration, duration };
        start += duration;
        return act;
      });
    }

    function setDirectorHover(index) {
      document.querySelectorAll('.act-linked[data-act]').forEach(node => {
        node.classList.toggle('is-act-hovered', Number(node.dataset.act) === index && index !== null);
      });
    }

    function renderDirectorRhythmBar() {
      const acts = directorTimeline();
      return `<div class="director-rhythm" style="grid-template-columns:${acts.map(act=>act.duration+'fr').join(' ')}" aria-label="15 秒三幕节奏">
        ${acts.map(act => `<button type="button" class="act-linked rhythm-segment" data-act="${act.index}"
          style="flex:${act.duration} 1 0%" onpointerenter="setDirectorHover(${act.index})" onpointerleave="setDirectorHover(null)"
          onfocus="setDirectorHover(${act.index})" onblur="setDirectorHover(null)" onclick="${state.step===4?'jumpToShot('+act.index+')':'focusDirectorCard('+act.index+')'}">
          <span>镜头 ${act.index+1}</span><strong class="num">${act.duration}s</strong>
          ${state.step===4?'<i class="play-cursor" aria-hidden="true"></i>':''}
        </button>`).join('')}
      </div>`;
    }

    function focusDirectorCard(index) {
      document.getElementById('director-card-'+index)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'nearest' });
      setDirectorHover(index);
    }

    function directorSummary(clip) {
      return clip.summary || '已保留原版画面，点击编辑整理成一句话摘要。';
    }

    function renderDirectorDetails(clip, index) {
      const summary = directorSummary(clip);
      return `<div class="director-details" onclick="event.stopPropagation()">
        <div class="director-summary-row">
          <p data-summary-text="${index}">${escapeHtml(summary)}</p>
          <button type="button" class="director-edit-button" aria-label="编辑镜头 ${index+1} 画面摘要" onclick="beginDirectorEdit(${index})">${icon('edit')}</button>
        </div>
        <div class="director-summary-editor" data-summary-editor="${index}" hidden>
          <textarea aria-label="镜头 ${index+1} 画面摘要" maxlength="35">${escapeHtml(summary)}</textarea>
          <div><button type="button" onclick="cancelDirectorEdit(${index})">取消</button>
          <button type="button" data-save-summary onclick="saveDirectorSummary(${index})">保存画面</button></div>
          <span data-summary-error role="status"></span>
        </div>
        <div class="director-tags">${(clip.visual_tags || []).map(tag=>`<span>${escapeHtml(tag)}</span>`).join('')}</div>
        ${clip.pendingVisualEdit?'<p class="director-pending">画面已调整，重拍后生效</p>':''}
        <details class="director-parameters"><summary>底层参数 · 系统自动兜底 ▾</summary>
          <pre data-full-prompt="${index}">${escapeHtml(clip.seedance_prompt || clip.sceneDesc || '')}</pre>
        </details>
      </div>`;
    }

    function boardReference(index,sampleOnly=false) {
      const rhythm=getRhythm(state.rhythmId);
      if(!sampleOnly && (['visual-impact','festive'].includes(rhythm.id)||index===rhythm.productShotIndex) && state.productImageUrl)
        return {images:[state.productImageUrl],label:state.selectedPresetId?'示例商品图 · 会用于生成':'商品图 · 会用于生成'};
      if(state.briefVersion===3){
        const sample={'visual-impact':'matcha','pain-point':'coconut_latte','vibe-visit':'rose_cinema','festive':'xmas'}[rhythm.id];
        return boardFrames(sample,index,rhythm.id==='festive'?'圣诞热饮样片 · 仅示意':'样片构图 · 仅示意');
      }
      if(index===2 || (index===0 && rhythm.id!=='visual-impact')){
        const photo=state.productImageUrl||findProduct(state.productName)?.imageUrl||'assets/presets/matcha-latte.jpg';
        return {images:[photo],label:'单杯构图 · 仅示意'};
      }
      if(findProduct(state.productName)?.id==='matcha-latte')
        return boardFrames('matcha',index,'样片构图 · 仅示意');
      const film={'visual-impact':'pearl_milk_tea','pain-point':'coconut_latte','vibe-visit':'rose_latte'}[rhythm.id];
      return boardFrames(film,index,'模板构图 · 仅示意');
    }

    function boardFrames(film,index,label){
      if(index===2&&state.briefVersion===3&&['pearl_milk_tea','coconut_latte','rose_cinema','xmas','festive','matcha'].includes(film))
        return {images:['assets/scenes/ending-'+film+'.jpg'],label};
      const count=index===1 && directorTimeline()[index].duration>=6 ? 3 : 1;
      const images=Array.from({length:count},(_,j)=>'assets/scenes/board-'+film+'-'+index+'-'+(count===1&&index===1?1:j)+'.jpg');
      return {images,label};
    }

    function sampleStrip(item){
      const film=item.productId==='matcha-latte'?'matcha':item.videoUrl.split('/').pop().split('.')[0];
      if(!['matcha','pearl_milk_tea','rose_latte','rose_cinema','xmas','festive','coconut_latte'].includes(film))return '';
      return `<span class="sample-strip" aria-hidden="true">${['开场','中段','收尾'].map((label,i)=>`<span><img alt="" src="assets/scenes/board-${film}-${i}-${i===1?1:0}.jpg"><small>${label}</small></span>`).join('')}</span>`;
    }

    function feedback(button,label){
      if(!button)return;
      if(!button.originalMarkup)button.originalMarkup=button.innerHTML;
      clearTimeout(button.feedbackTimeout);
      button.textContent='✓ '+label;
      button.feedbackTimeout=setTimeout(()=>{button.innerHTML=button.originalMarkup},1800);
    }

    const creativeHistory=new WeakMap();
    const previousTemplate=new WeakMap();
    // Only uninterrupted, unedited previews share a draft slot.
    const untouchedSwitches=new WeakSet();
    function creativeDiff(){
      const prev=creativeHistory.get(state)?.creative;
      if(!prev)return null;
      const next=state.creative;
      const changed=[];
      if(prev.title!==next.title)changed.push('标题');
      if(prev.summary!==next.summary)changed.push('创意简介');
      const shots=next.clips.map((clip,i)=>['summary','sceneDesc','seedance_prompt','stage_title','duration'].some(k=>clip[k]!==prev.clips[i][k]));
      shots.forEach((different,i)=>{if(different)changed.push('镜头 '+(i+1))});
      if(prev.voiceover!==next.voiceover)changed.push('台词');
      return {shots,changed,prev};
    }
    function undoCreative(){
      const saved=creativeHistory.get(state);
      if(!saved||state.isGeneratingCreative||state.voiceRefreshing)return;
      Object.assign(state,saved);
      creativeHistory.delete(state);
      saveCurrentDraftSilently();render();
    }
// Edit a private copy. The saved narration and media remain untouched until submit.
function openNarrationEditor(index=null, proposal=null, trigger=null){
  const project=state, creative=state.creative;
  const step=project.step;
  if(![2,4].includes(step)||!creative||project.voiceUpdating||project.voiceRefreshing||project.isGeneratingCreative)return;
  stopTalkPreview();
  const currentText=()=>step===4?project.voiceoverDraft:creative.voiceover;
  const original=currentText();
  const lines=voiceActsFor(project,original)||['','',''];
  const part=index!==null;
  const pending=document.querySelector('.line-editor');
  if(pending){
    const field=pending.querySelector('textarea');
    if(field.value!==field.defaultValue){
      field.focus();showToast('请先保存或取消正在修改的台词');return;
    }
    pending.querySelector('[type=button]').click();
  }
  const initial=part?lines[index]:original;
  const dialog=document.createElement(part?'div':'dialog');
  if(part){
    dialog.className='line-editor';
    dialog.innerHTML=`<form class="director-summary-editor">
      <textarea rows="2" maxlength="1000" aria-label="镜头 ${index+1} 台词"></textarea>
      <span class="narration-meter" role="status"></span>
      <div><button type="button">取消</button><button type="submit">保存台词</button></div>
    </form>`;
  }else{
    dialog.className='narration-dialog';
    dialog.setAttribute('aria-labelledby','narration-heading');
    dialog.innerHTML=`<form>
      <h3 id="narration-heading">${proposal?'确认新口播':'修改整片口播'}</h3>
      <textarea aria-labelledby="narration-heading" rows="5" maxlength="1000" autofocus></textarea>
      <div class="narration-meter" aria-live="polite"></div>
      <footer><button type="button">取消</button><button type="submit">确认修改</button></footer>
    </form>`;
  }
  function closeEditor(){
    if(!part){dialog.close();return}
    dialog.remove();
    trigger.setAttribute('aria-expanded','false');
    trigger.focus({preventScroll:true});
  }
  const input=dialog.querySelector('textarea'),meter=dialog.querySelector('.narration-meter');
  const submit=dialog.querySelector('[type=submit]');
  input.defaultValue=proposal?.voiceover??initial;
  function draft(){
    const value=input.value.trim();
    const acts=part?lines.map((line,i)=>i===index?value:line)
      :proposal?.voiceoverActs?.join('')===value?proposal.voiceoverActs:splitVoiceActs(value);
    const text=part?acts.join(''):value;
    const stats=countVoiceoverStats(text);
    const error=!value?'请填写台词':text.length>1000?'整片口播最多 1000 字':!acts?'请补齐三幕台词':'';
    meter.hidden=part&&!error&&!stats.isOver;
    meter.textContent=error||`整片 ${stats.chars} 字 · 约 ${stats.sec} 秒${stats.isOver?' · 略超 15 秒':''}`;
    meter.classList.toggle('is-long',!!error||stats.isOver);
    submit.disabled=!!error||value===initial.trim();
    return {text,acts};
  }
  input.oninput=draft;
  dialog.querySelector('[type=button]').onclick=()=>closeEditor();
  dialog.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const {text,acts}=draft();
    if(submit.disabled)return;
    if(project!==state||state.step!==step||creative!==state.creative||currentText()!==original||project.voiceUpdating||project.voiceRefreshing){
      closeEditor();showToast('口播已更新，请重新打开修改');return;
    }
    stopTalkPreview();
    rememberTake(currentTake(project),{text,acts,angle:'manual'});
    creative.voiceoverActs=acts;
    project.voiceMessage='';
    editVoiceover(text);
    syncTalk();
    closeEditor();
  };
  draft();
  if(part){
    trigger.after(dialog);
    trigger.setAttribute('aria-expanded','true');
    dialog.onkeydown=e=>{
      if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();closeEditor()}
    };
    input.focus({preventScroll:true});
    dialog.scrollIntoView({block:'nearest',inline:'nearest'});
  }else{
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  }
}

    function shotThumbnail(index){
  const images=demoBoard(index).images;
  return `<img class="shot-thumb" alt="" src="${images[Math.floor(images.length/2)]}">`;
}
function enterPreview(){
      goToStep(4);
      activeVideo?.play().catch(()=>{});
    }

    function eventSampleNote(){
      if(state.rhythmId!=='festive'||!state.festival||state.festival==='圣诞')return '';
      return `<small class="event-reference">当前为圣诞样片，「${escapeHtml(festivalName(state.festival))}」仅演示排版。</small>`;
    }
    function renderDirectorCard(clip, index) {
      const ref=demoBoard(index);
      const act=directorTimeline()[index];
      const line=voiceActsFor(state,state.creative.voiceover)?.[index]||'';
      const duration = directorTimeline()[index].duration;
      return `<article id="director-card-${index}" class="act-linked director-card ${creativeDiff()?.shots[index]?'updated-shot':''}"  data-act="${index}"
        onpointerenter="setDirectorHover(${index})" onpointerleave="setDirectorHover(null)"
        onfocusin="setDirectorHover(${index})" onfocusout="setDirectorHover(null)">
        <h3>镜头 ${index+1}<span class="num">${duration}s</span><span>${escapeHtml(clip.role || clip.stage_title)}</span></h3>
        ${!imageGenerationEnabled&&index===2&&state.briefVersion===3?endingFrame(boardReference(2,true).images[0],'样片 · 片尾预览'):imageGenerationEnabled?`<div id="board-panel-${index}">${boardPanel(index)}</div>`:`<div class="story-frames">${ref.images.map(src=>`<img src="${escapeHtml(src)}" alt="镜头 ${index+1} ${ref.label}">`).join('')}<small>${ref.label}</small></div>`}
        ${index===2&&state.briefVersion===3?`<div class="ending-details">${endingSummary(pendingDetails())}${renderDirectorDetails(clip,index)}</div>`:renderDirectorDetails(clip,index)}
        <div class="line-slot"><button type="button" class="story-line ${creativeDiff()?.changed.includes('台词')?'updated-line':''}" onclick="openNarrationEditor(${index},null,this)" aria-expanded="false">
          <span>台词 · <span data-voice-time="${index}">${voiceTimeLabel(act,index)}</span>　<b>点击修改</b></span>
          <span class="line-copy" data-line="${index}">${escapeHtml(line)}</span>
        </button></div>
      </article>`;
    }

    function cleanNarrationAct(text) {
      return text.trim().replace(/[，,、；;：:]+$/u, '。');
    }

    function voiceTimeLabel(act,index){
      // Voice can start before its shot. Do not label the shot range as speech.
      if(state.briefVersion===3 && endingOn(pendingDetails()))return ['开场','介绍','收尾 · 11.5 秒内'][index];
      return act.start+'–'+act.end+'s';
    }
    function renderNarrationActs() {
      const text = state.step === 4 ? state.voiceoverDraft : state.creative.voiceover;
      const acts = voiceActsFor(state,text) || ['', '', ''];
      return `<div class="director-voice-acts" aria-label="三幕完整口播">${directorTimeline().map((act,index)=>`
        <div class="line-slot"><button type="button" class="act-linked director-voice-act text-left" data-act="${index}" onclick="openNarrationEditor(${index},null,this)" aria-expanded="false"
          onpointerenter="setDirectorHover(${index})" onpointerleave="setDirectorHover(null)"
          onfocus="setDirectorHover(${index})" onblur="setDirectorHover(null)">
          <span class="num" data-voice-time="${index}">${voiceTimeLabel(act,index)}</span> <small class="talk-pen" aria-hidden="true">${talkIcon("M4 16 16 4l4 4L8 20l-5 1zM14 6l4 4")}</small><p data-act-narration="${index}">${escapeHtml(cleanNarrationAct(acts[index] || ''))}</p>
        </button></div>`).join('')}</div>`;
    }

    function syncDirectorNarration() {
      document.querySelectorAll('[data-voice-time]').forEach(el=>{
        const i=Number(el.dataset.voiceTime);
        el.textContent=voiceTimeLabel(directorTimeline()[i],i);
      });
      if (!state.creative) return;
      const text = state.step === 4 ? state.voiceoverDraft : state.creative.voiceover;
      const acts = voiceActsFor(state,text) || ['', '', ''];
      document.querySelectorAll('[data-line]').forEach(el=>{
        el.textContent=acts[+el.dataset.line]||'';
      });
      document.querySelectorAll('[data-act-narration]').forEach(node => {
        node.textContent = cleanNarrationAct(acts[Number(node.dataset.actNarration)] || '');
      });
    }

    function beginDirectorEdit(index) {
      const editor = document.querySelector('[data-summary-editor="'+index+'"]');
      if (!editor) return;
      editor.hidden = false;
      editor.querySelector('textarea').focus({ preventScroll: true });
    }

    function cancelDirectorEdit(index) {
      const editor = document.querySelector('[data-summary-editor="'+index+'"]');
      if (editor && !state.shotEdits?.[index]) editor.hidden = true;
    }

    async function saveDirectorSummary(index) {
      const project = state;
      const shot = project.creative.clips[index];
      const editor = document.querySelector('[data-summary-editor="'+index+'"]');
      const summary = editor.querySelector('textarea').value.trim();
      if (!summary || project.shotEdits?.[index]) return;
      if (project.regeneratingSet[index] || project.undoingSet[index]) return showToast('这镜正在更新，完成后可修改摘要');
      const preserveExistingMedia = project.step === 4;
      if (summary === shot.summary) return cancelDirectorEdit(index);
      project.shotEdits ??= {};
      project.shotEdits[index] = true;
      const button = editor.querySelector('[data-save-summary]');
      button.disabled = true;
      button.textContent = '同步中…';
      try {
        const result = await demoData('/shots/refine', { ...creativeParams(project), index, shot, summary });
        if (project.creative.clips[index] !== shot) return;
        Object.assign(shot, result, { pendingVisualEdit: preserveExistingMedia });
        project.briefRevision += 1;
        if (!preserveExistingMedia) {
          project.composition = null;
          project.clips[index] = null;
          project.clipJobs[index] = null;
          project.clipJobIds[index] = null;
          project.clipBatchId = null;
          project.clipBatchSubmission = null;
          project.genStartedAt = 0;
          shot.prevSnapshot = null;
        }
        saveCurrentDraftSilently(project);
        if (state === project) {
          const details = editor.closest('.director-details');
          const wrapper = document.createElement('div');
          wrapper.innerHTML = renderDirectorDetails(shot,index);
          details.replaceWith(wrapper.firstElementChild);
          if(!preserveExistingMedia && imageGenerationEnabled){
            if(project.creative.boardImages)delete project.creative.boardImages[index];
            refreshBoard(index);
          }
        }
      } catch(error) {
        if (editor.isConnected) editor.querySelector('[data-summary-error]').textContent = error.message;
      } finally {
        delete project.shotEdits[index];
        button.disabled = false;
        button.textContent = '保存画面';
        if(state===project && project.step===4)updateExportState(project);
      }
    }

    function animateDirectorRhythm(previous) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      document.querySelectorAll('.rhythm-segment').forEach((node,index) => {
        const before = previous[index], after = node.getBoundingClientRect();
        if (!before || !after.width || (Math.abs(before.width-after.width)<1 && Math.abs(before.left-after.left)<1)) return;
        node.animate([
          { transform: `translateX(${before.left-after.left}px) scaleX(${before.width/after.width})`, opacity: .8 },
          { transform: 'none', opacity: 1 }
        ], { duration: 240, easing: 'ease-out' });
      });
    }

    function templateChoices(first=false,busy=false){
      const options=[
        ['visual-impact','matcha-0','分层特写 · 品尝'],
        ['pain-point','coconut_latte-2','午后小憩 · 碰杯'],
        ['vibe-visit','rose_cinema-2','逆光慢镜 · 独处'],
        ['festive','xmas-0','节日布景 · 限定']
      ];
      return `<div class="switch-options" role="group" aria-label="选择拍摄模板">
          ${options.map(([id,image,desc])=>{
            const active=state.briefVersion===3&&state.rhythmId===id;
            const name=RHYTHM_TEMPLATES.find(t=>t.id===id).name;
            return `<button type="button" data-${first?'purpose':'rhythm'}="${id}" aria-pressed="${active}" ${busy?'disabled':''}
              onclick="${first?'selectSampleTemplate(this.dataset.purpose)':'switchRhythmInStep2(this.dataset.rhythm)'}" >
              <img src="assets/scenes/board-${image}-0.jpg" alt="">
              <span><strong>${name}</strong><small>${desc}</small></span>
              ${state.switchingTo===id?'<i class="loading-ring"></i>':'<i class="chosen" aria-hidden="true"></i>'}
            </button>`;
          }).join('')}
        </div>`;
    }

    function rhythmSwitcher(){
      const busy=state.isGeneratingCreative||state.voiceRefreshing;
      const target=RHYTHM_TEMPLATES.find(t=>t.id===state.switchingTo);
      const metadata=state.briefVersion===3?'':'上一版 · '+getRhythm(state.rhythmId).name;
      const prior=previousTemplate.get(state);
      return `<div class="switch-panel">
        <div class="switch-heading">
          <h3 id="switch-title">拍摄模板</h3>
          <span role="status">${target?'正在生成'+target.name+'分镜…':escapeHtml(metadata)}</span>
          ${state.briefVersion===2?'<button type="button" class="purpose-change" onclick="goToStep(1)">编辑原稿信息</button>':''}
          ${prior&&!prior.deleted&&!creativeHistory.has(state)?`<button type="button" class="undo-template" onclick="undoTemplate()" ${busy?'disabled':''}>撤回切换<span> · ${getRhythm(prior.rhythmId,prior).name}</span></button>`:''}
        </div>
        ${templateChoices(false,busy)}
        ${state.rhythmId==='festive'?festivalOptions(busy):''}
      </div>`;
    }

    function renderStep2() {
      const diff=creativeDiff();
      const dir = getCurrentDirection();
      const rhythm = getRhythm(state.rhythmId);
      const stats = countVoiceoverStats(state.voiceoverText);

      return `
        <div class="max-w-[1160px] mx-auto px-4 sm:px-7 pt-8 pb-20 view-enter">
          <!-- 顶部整体创意思路卡片 -->
          <div class="direction-card" aria-busy="${state.isGeneratingCreative}">
            <div class="direction-intro flex items-start justify-between gap-4 flex-wrap">
              <div class="creative-overview-copy flex-1 min-w-0">
                <h2 class="mb-1.5 text-xl font-bold text-slate-900 tracking-[-0.015em]">${diff?.changed.includes('标题')?`<mark>${escapeHtml(dir.title)}</mark> <small class="fresh">新</small>`:escapeHtml(dir.title)}</h2>
                <p class="text-sm text-slate-600 max-w-[780px] leading-relaxed">${diff?.changed.includes('创意简介')?`<mark>${escapeHtml(dir.summary)}</mark>`:escapeHtml(dir.summary)}</p>
                ${diff?`<div class="change-note">${diff.changed.length?'这次换了'+diff.changed.join('、'):'这次内容没有变化'}${diff.changed.length===1&&diff.changed[0]==='标题'?'，分镜和台词保持原样':''} <button type="button" onclick="undoCreative()" ${state.isGeneratingCreative?"disabled":""}>撤回，用上一个</button></div>`:''}
              </div>
              <div class="refresh-story"><button type="button" onclick="switchCreativeDirection()" title="保留当前模板，重新构思分镜与口播" ${state.isRefreshingDir||state.voiceRefreshing ? 'disabled' : ''} class="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 text-[13px] font-semibold text-slate-700 active:scale-[0.97] transition shrink-0">
                <svg class="w-4 h-4 ${state.isRefreshingDir&&!state.switchingTo ? 'animate-spin' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/>
                </svg>
                <span>${state.isRefreshingDir&&!state.switchingTo ? '构思中…' : '重新生成分镜'}</span>
              </button><small>同时更新口播</small></div>
            </div>

            ${rhythmSwitcher()}
          </div>

          ${cardPreview(state)}
          ${state.rhythmId==='festive'?'<p class="demo-holiday"><a href="static/samples/xmas.mp4" target="_blank" rel="noopener">播放圣诞样片 ↗</a>15 秒 · 修改信息仅更新预览，样片保留原版。</p>':''}
          ${imageGenerationEnabled?`<div id="board-tools">${boardTools()}</div>`:''}
          ${renderDirectorRhythmBar()}
          <div class="director-grid" style="--story-cols:${directorTimeline().map(act=>act.duration+'fr').join(' ')}">
            ${dir.clips.map((clip, idx) => renderDirectorCard(clip, idx)).join('')}
          </div>

          <section class="talk-panel" id="voiceover-card" aria-label="口播改写">
            ${talkControls()}
            ${renderNarrationActs()}
            <div class="talk-bottom">
              <span id="step2-vo-counter" class="num">${stats.chars} 字 · 约 ${stats.sec} 秒${stats.isOver?' · 略超 15 秒':''}</span>
              <button type="button" data-talk-listen title="使用本机中文语音试听，实际配音以成片为准" onclick="previewTalk(this)">试听口播</button>
            </div>
          </section>
          <p id="shooting-summary" class="mt-6 text-sm text-slate-600">${shootingSummary()}</p>
          <div class="mt-6 flex items-center justify-between gap-3">
            <button type="button" onclick="goToStep(1)" class="min-h-[42px] px-4 rounded-xl bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 text-sm font-semibold text-slate-700 active:scale-[0.97] transition">← 返回修改</button>
            <button type="button" data-start-shoot onclick="startGeneration()" ${state.isGeneratingCreative||state.voiceRefreshing?'disabled':''} class="min-h-[44px] px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-[14.5px] font-semibold shadow-[0_6px_18px_rgba(37,99,235,0.24)] active:scale-[0.97] transition">演示生成流程 →</button>
          </div>
        </div>
      `;
    }

    function renderStep3() {
      const dir = getCurrentDirection();
      const done=state.clips.filter(Boolean).length,scaleVal=done/3;
      return `
        <div class="max-w-[980px] mx-auto px-4 sm:px-7 pt-8 pb-20 view-enter">
          <div class="bg-white rounded-[20px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.04)] p-6 sm:p-7 mb-5">
            <div class="flex items-center justify-between gap-4 flex-wrap">
              <h2 id="gen-headline" role="status" class="text-[19px] font-bold text-slate-900">${escapeHtml(getGenStatusHeadline())}</h2>
              <span id="gen-count" class="num text-sm font-bold text-blue-600">${done} / 3 镜头完成</span>
            </div>
            <div role="progressbar" aria-label="已完成镜头" aria-valuemin="0" aria-valuemax="3" aria-valuenow="${done}" class="mt-4 w-full h-2 rounded-full bg-blue-50 overflow-hidden">
              <div id="gen-progress-fill" class="w-full h-full rounded-full origin-left transition-transform duration-300" style="background: linear-gradient(90deg, #1D4ED8 0%, #2563EB 55%, #60A5FA 100%); transform: scaleX(${scaleVal});"></div>
            </div>
            <p id="gen-explain" class="task-note">${escapeHtml(taskExplanation())}</p>
            <p id="gen-queue-hint" aria-live="polite" aria-hidden="${!generationQueueHint()}" class="task-note">等待已超过两分钟，可从草稿箱查看任务。</p>
            <div class="task-actions">
              <button id="gen-home" onclick="goHome()" ${state.isGeneratingVideo?'':'hidden'}>回首页，继续生成</button>
              <button id="gen-leave" onclick="cancelGeneration()">${state.isGeneratingVideo?'停止等待，返回分镜':'返回分镜'}</button>
              <button id="gen-retry" class="primary" onclick="continueTask()" ${state.isGeneratingVideo?'hidden':''}>${taskAction()}</button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            ${dir.clips.map((clip, idx) => {
              const st = state.genStatuses[idx];
              const borderCls = st === 'done'
                ? 'border-blue-600 ring-2 ring-blue-600/15'
                : st === 'filming'
                ? 'border-blue-300 ring-2 ring-blue-600/10 is-shimmer'
                : 'border-slate-200/80';
              return `
                <div data-gen-status="${st}" class="gen-card bg-white rounded-[20px] border shadow-[0_6px_24px_rgba(15,23,42,0.04)] overflow-hidden transition-opacity ${borderCls}">
                  <div class="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
                    <span class="text-sm font-bold text-slate-900">${escapeHtml(clip.label)} · ${escapeHtml(clip.role)}</span>
                    <span class="gen-status-slot" aria-live="polite">${generationStatusMarkup(st)}</span>
                  </div>
                  <!-- 严格 9:16 预览帧 -->
                  <div class="material-preview-stage mx-4 my-4 rounded-2xl py-5 px-4 flex items-center justify-center">
                    <div class="gen-visual-inner w-[126px] aspect-[9/16] rounded-xl overflow-hidden bg-slate-900 shadow-sm transition-all duration-300 ${st !== 'done' ? 'opacity-40 grayscale scale-[1.02]' : 'opacity-100 grayscale-0 scale-100'}">
                      ${classicLayout()?getShotVisualHtml(clip):shotFrame(idx)}
                    </div>
                  </div>
                  <div class="p-4 text-[13px] text-slate-600 leading-relaxed">${escapeHtml(clip.desc)}<p class="gen-status-message mt-2 text-xs text-slate-400" aria-live="polite">${escapeHtml(state.genMessages[idx]||'')}</p></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    function renderStep4() {
      const dir = getCurrentDirection();
      const rhythm = getRhythm(state.rhythmId);
      const activeIdx = getActiveShotIdx();
      lastSyncedShotIdx = activeIdx;
      const activeClip = dir.clips[activeIdx];

      const activeBgm = getBgm(getBgmId(state.desiredBgm));
      const stats = countVoiceoverStats(state.voiceoverText);
      const t = state.player.currentTime;

      return `
        <div class="preview-workspace max-w-[1160px] mx-auto px-4 sm:px-7 pt-8 pb-20 view-enter">
          <div class="grid grid-cols-1 lg:grid-cols-[356px_minmax(0,1fr)] gap-6 items-start">
            <!-- 左侧粘性 9:16 零闪烁手机播放器 -->
            <div class="preview-player-panel bg-white rounded-[20px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.04)] p-5 flex flex-col items-center">
              <div class="mini-strip">
                <button type="button" class="mini-expand" onclick="expandPlayer()" aria-label="返回完整播放器">
                  <b id="mini-label"></b><span id="mini-state">${state.player.isPlaying?'正在播放':'已暂停'}</span> · 返回大屏
                </button>
                <button type="button" id="mini-toggle" onclick="togglePlay()" aria-label="播放或暂停">${renderPlayIconSvg(state.player.isPlaying)}</button>
              </div>
              <div class="preview-phone-frame bg-slate-900 shadow-[0_24px_56px_rgba(15,23,42,0.22)]">
                <div class="preview-phone-screen relative w-full overflow-hidden bg-slate-900">
                  <div class="clip-layer is-active">
                    <video id="preview-video-0" src="${escapeHtml(state.composition.videoUrl)}" playsinline loop preload="auto" aria-label="15 秒成片预览"></video>
                    <video id="preview-video-1" playsinline loop preload="auto" aria-hidden="true" style="opacity:0"></video>
                  </div>
                  <div class="player-shade absolute inset-0 z-[2] pointer-events-none"></div>

                  <div class="player-top-controls flex flex-col gap-2.5">
                    <div class="grid grid-cols-3 gap-1.5" style="grid-template-columns:${directorTimeline(state).map(act=>act.duration+'fr').join(' ')}">
                      ${[0, 1, 2].map(seg => {
                        const ratio = Math.max(0, Math.min(1, (t - directorTimeline(state)[seg].start) / directorTimeline(state)[seg].duration));
                        return `<button type="button" id="seg-track-${seg}" onclick="jumpToShot(${seg})" class="h-1 rounded-full bg-white/30 overflow-hidden cursor-pointer" title="跳转到镜头 ${seg + 1}"><div id="seg-fill-${seg}" class="w-full h-full bg-white origin-left" style="transform:scaleX(${ratio});"></div></button>`;
                      }).join('')}
                    </div>
                    <div class="player-meta flex items-center justify-between gap-2">
                      <span id="player-clip-label" class="min-w-0 truncate px-2 py-1 rounded-full bg-slate-900/60 backdrop-blur-md text-white text-[10px] font-semibold">${escapeHtml(activeClip.label)} · ${escapeHtml(activeClip.role)}</span>
                      <span id="player-bgm-text" class="min-w-0 truncate px-2 py-1 rounded-full bg-slate-900/60 backdrop-blur-md text-white text-[10px] font-semibold">♪ ${escapeHtml(activeBgm.name)}</span>
                    </div>
                  </div>

                  <button id="player-center-btn" type="button" onclick="togglePlay()" class="player-center-control w-14 h-14 rounded-full bg-white/25 hover:bg-white/35 backdrop-blur-md text-white flex items-center justify-center transition ${state.player.isPlaying ? 'opacity-0 hover:opacity-100' : 'opacity-100'}" aria-label="播放或暂停">
                    ${renderPlayIconSvg(state.player.isPlaying)}
                  </button>

                  <div class="player-bottom-controls">
                    <div class="text-center px-1">
                      <span id="player-subtitle" class="sr-only">${escapeHtml(subtitleAtTime(t))}</span>
                    </div>
                    <div class="num flex items-center justify-between text-white/95 text-xs">
                      <button id="player-play-label" type="button" onclick="togglePlay()" class="min-h-[32px] px-1.5 font-semibold">${state.player.isPlaying ? '暂停' : '播放'}</button>
                      <button type="button" onclick="toggleMute()" class="min-h-[32px] px-2" aria-label="静音或取消静音">${renderMuteSvg(state.player.isMuted)}</button><span id="player-timecode">${formatTimecode(t)} / 00:15</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 右侧双轨编辑面板 -->
            <div class="flex flex-col gap-5">
              <!-- 画面分镜轨 -->
              <div class="bg-white rounded-[20px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.04)] p-5 sm:p-6">
                <div class="flex items-center justify-between gap-2 mb-4 flex-wrap">
                  <h3 class="text-base font-bold text-slate-900">画面分镜轨 · ${escapeHtml(rhythm.name)}</h3>
                  <span class="text-xs text-slate-500">点击任意镜头跳转，支持非阻塞单镜重拍</span>
                </div>
                <div class="flex flex-col gap-2.5">
                  ${renderDirectorRhythmBar()}
                  ${dir.clips.map((clip, idx) => renderStep4ShotRow(clip, idx, idx === activeIdx)).join('')}
                </div>
              </div>

              <!-- 整片口播与配乐 -->
              <div id="voiceover-card" class="bg-white rounded-[20px] border border-slate-200/80 shadow-[0_6px_24px_rgba(15,23,42,0.04)] p-5 sm:p-6">
                ${talkControls()}
                <h4 class="talk-sound-label">配音音色</h4>
                ${renderVoicePresets()}
                ${renderNarrationActs()}

                <div class="mt-3 flex items-center justify-between gap-3 flex-wrap">
                  <span id="step4-vo-counter" class="num text-[13px] font-semibold inline-flex items-center gap-1.5 ${stats.isOver ? 'text-[#D97706]' : 'text-emerald-600'}">
                    <span>${stats.chars}字 · 约${stats.sec}秒</span>
                    ${stats.isOver ? '<span>· 略超 15 秒，建议精简几个字</span>' : ''}
                  </span>
                  <div id="voice-action-slot">${renderVoiceoverUpdateBtn()}</div>
                </div>

                <p id="voice-message" role="status" class="text-xs text-amber-700 mt-2">${escapeHtml(state.voiceMessage||state.mediaError)}</p><hr class="my-5 border-slate-100" />

                <!-- 清晰标识的背景音乐 (BGM) 选择区 -->
                <div class="flex items-center justify-between gap-2 mb-3 flex-wrap">
                  <div class="inline-flex items-center gap-2 text-[14.5px] font-bold text-slate-900">
                    <svg class="w-[18px] h-[18px] text-blue-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                      <path stroke-linecap="round" stroke-linejoin="round" d="m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z"/>
                    </svg>
                    <span>背景音乐 (BGM)</span>
                  </div>
                  <button id="bgm-preview-btn" type="button" onclick="toggleBgmPreview()" aria-pressed="false" class="bgm-preview-button">试听配乐</button>
                </div>
                <audio id="bgm-preview-audio" preload="none"></audio>
                <p class="text-xs text-slate-500 mb-3">演示版可试听，样片保留原声</p>

                <div id="bgm-card-grid" class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  ${BGM_TRACKS.map(track => {
                    const isActive = getBgmId(state.desiredBgm) === track.id;
                    return `
                      <button type="button" aria-pressed="${isActive}" onclick="selectBgm('${track.id}')" class="bgm-card p-3 rounded-2xl border flex items-center justify-between gap-2.5 text-left transition active:scale-[0.98] ${isActive ? 'bg-blue-50 border-blue-600 shadow-sm' : 'bg-slate-50 border-slate-200 hover:border-blue-300 hover:bg-blue-50/60'}">
                        <div class="flex items-center gap-2.5 min-w-0">
                          <span class="w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition ${isActive ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-500'}">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" d="m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z"/>
                            </svg>
                          </span>
                          <div class="min-w-0">
                            <div class="text-[13.5px] font-semibold text-slate-900 truncate">${escapeHtml(track.name)}</div>
                            <div class="text-[11.5px] text-slate-500">${escapeHtml(track.sub)}</div>
                          </div>
                        </div>
                        ${isActive ? `<span class="equalizer inline-flex items-end gap-[2.5px] h-3.5 shrink-0" aria-label="已选中"><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span></span>` : ''}
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>

              ${renderPublishCopy()}

              <!-- Step 4 底部操作条：左自动保存安心状态 / 右暖橙主按钮导出视频 -->
              <div class="export-dock flex items-center justify-between gap-4 pt-1 flex-wrap">
                <div id="step4-autosave-status" class="inline-flex items-center gap-2 text-[13px] font-medium select-none ${state.autoSaveStatus === 'syncing' ? 'text-blue-600' : 'text-slate-600'}">
                  ${renderAutoSaveMarkup(state.autoSaveStatus, 'step4')}
                </div>
                <div class="flex items-center gap-2">
                <button id="save-template-btn" type="button" onclick="saveCurrentAsTemplate()" class="min-h-[44px] px-3 rounded-xl text-sm font-semibold text-blue-600 hover:bg-blue-50 transition">存为模板</button>
                <button type="button" onclick="openExportModal()" class="inline-flex items-center gap-2 min-h-[46px] px-6 rounded-2xl bg-gradient-to-br from-[#FF8A00] to-[#F97316] hover:from-[#FF991F] hover:to-[#EA580C] text-white text-[14.5px] font-bold shadow-[0_8px_22px_rgba(249,115,22,0.34)] active:scale-[0.97] transition">
                  <svg class="w-[17px] h-[17px]" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"/>
                  </svg>
                  <span>导出视频</span>
                </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function renderStep4ShotCard(clip, idx, isActive) {
      clip=getCurrentDirection().clips[idx];
      const isOpen = state.openTweakIdx === idx;
      const isRegen = Boolean(state.regeneratingMap[idx]);
      return `
        <div id="scene-card-${idx}" data-act="${idx}" onpointerenter="setDirectorHover(${idx})" onpointerleave="setDirectorHover(null)" onfocusin="setDirectorHover(${idx})" onfocusout="setDirectorHover(null)" onclick="jumpToShot(${idx})" class="act-linked scene-card relative p-4 rounded-2xl border cursor-pointer transition-all ${isActive ? 'bg-white border-blue-600 shadow-[0_4px_16px_rgba(37,99,235,0.08)]' : 'bg-slate-50 border-slate-200 hover:border-slate-300'} ${isRegen ? 'is-shimmer' : ''}">
          ${shotThumbnail(idx)}
          <div class="flex items-center justify-between gap-2.5 flex-wrap">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="scene-dot w-2 h-2 rounded-full transition-colors ${isActive ? 'bg-blue-600' : 'bg-slate-300'}"></span>
              <span class="text-sm font-bold text-slate-900">${escapeHtml(clip.label)}</span>
              <span class="num px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 text-xs">${directorTimeline()[idx].start}–${directorTimeline()[idx].end}s · ${escapeHtml(clip.role)}</span>
              ${clip.tweakNote ? `<span class="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-600 text-[11px] font-semibold">✓ 已重拍：${escapeHtml(clip.tweakNote)}</span>` : ''}
            </div>
            <div class="flex items-center gap-2" onclick="event.stopPropagation()">
              ${clip.prevSnapshot && !isRegen ? `<button type="button" onclick="undoRegenerateShot(${idx})" class="min-h-[32px] px-2.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition">撤回上一版</button>` : ''}
              <button type="button" data-tweak-button aria-expanded="${isOpen}" onclick="toggleShotDrawer(${idx})" ${isRegen ? 'disabled' : ''} class="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-xl bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 text-xs font-semibold text-slate-700 active:scale-95 transition">
                <svg class="w-3.5 h-3.5 ${isRegen ? 'animate-spin' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/>
                </svg>
                <span>${state.undoingSet[idx] ? '恢复中…' : isRegen ? '重拍中…' : '重拍这镜'}</span>
              </button>
            </div>
          </div>

          ${renderDirectorDetails(clip, idx)}


          <div id="tweak-drawer-${idx}" class="drawer-grid ${isOpen ? 'is-open' : ''}" onclick="event.stopPropagation()">
            <div class="overflow-hidden">
              <div class="mt-3 pt-3 border-t border-slate-200/80">
                <div class="flex flex-wrap gap-2 mb-3">
                  ${TWEAK_OPTIONS.map(opt => {
                    const sel = state.selectedTweaks.includes(opt);
                    return `
                      <button type="button" onclick="toggleTweakOption('${opt}')" aria-pressed="${sel}" class="chip-btn min-h-[32px] px-3 rounded-full text-xs font-semibold border transition active:scale-95 bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600 ${sel?'is-active':''}">
                        ${opt}
                      </button>
                    `;
                  }).join('')}
                </div>
                <div class="flex justify-end gap-2">
                  <button type="button" onclick="toggleShotDrawer(${idx})" class="min-h-[34px] px-3 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 transition">取消</button>
                  <button type="button" onclick="confirmRegenerateShot(${idx})" class="min-h-[34px] px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold active:scale-95 transition">开始重拍</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function renderVoiceoverCard(editor) {
      const text=editor?state.voiceoverDraft:state.creative.voiceover;
      return `<section id="voiceover-card" class="card voiceover-card voiceover-section ${state.voiceUpdating?'is-loading':''}">
        <div class="voiceover-card-head"><h2>${editor?'整片口播与 BGM':'整片口播文案'}</h2></div>
        <button class="edit-all-lines" type="button" aria-haspopup="dialog" onclick="openNarrationEditor()">修改整片口播</button>
        <div class="voiceover-footer"><div id="voice-action-slot">${editor?renderVoiceButton():''}</div>
          <div id="voice-count" class="voice-count num ${voiceLength(text)>45?'is-long':''}" aria-live="polite">
            <span class="count-normal">${voiceCountText(text)}</span><span class="count-warning" aria-hidden="true">${voiceCountText(text)}</span></div></div>
        ${editor?`<div class="voice-bgm-row" aria-label="背景音乐"><div class="chip-group">${BGM_LIST.map(bgm=>`<button type="button"
          aria-pressed="${state.desiredBgm===bgm}" class="bgm-pill ${state.desiredBgm===bgm?'is-active':''}" onclick="selectBgm('${bgm}')">${bgm}</button>`).join('')}</div></div>
          <p id="voice-message" class="voice-message" role="status">${escapeHtml(state.voiceMessage)}</p>`:''}
      </section>`;
    }

    function reviewReshoot(index){
      closeExportModal();
      if(state.openTweakIndex!==index)toggleTweakDrawer(index);
      const card=document.getElementById('scene-card-'+index);
      card?.scrollIntoView({block:'center',behavior:'smooth'});
      card?.querySelector('[data-tweak-button]')?.focus({preventScroll:true});
    }

    function renderExportModalContent(){
      const focused=document.activeElement,action=focused?.dataset.modalAction,selection=action==='text'?[focused.selectionStart,focused.selectionEnd]:null;
      renderExportModal();
      const blocked=hasPendingMedia(state)||voiceIsDirty()||state.mediaError,download=document.querySelector('[data-modal-action=download]');if(download){download.disabled=Boolean(blocked);download.querySelector('span').textContent=hasPendingMedia(state)?'正在合成':voiceIsDirty()?'更新配音后导出':state.mediaError?'请先重新合成':state.creative.clips.some(c=>c.pendingVisualEdit)?'下载上次完成版':'下载样片 MP4'}
      if(action){const target=document.querySelector(`[data-modal-action="${action}"]:not(:disabled)`);target?.focus({preventScroll:true});if(selection)target?.setSelectionRange(...selection)}
    }

    function renderMuteSvg(muted){return icon(muted?'volume-off':'volume')}

    function syncPlayButtonsDOM(){
      const playing=state.player.isPlaying,center=document.getElementById('player-center-btn'),label=document.getElementById('player-play-label');
      if(center){center.classList.toggle('opacity-0',playing);center.classList.toggle('opacity-100',!playing);center.innerHTML=renderPlayIconSvg(playing)}
      if(label)label.textContent=playing?'暂停':'播放';syncEqualizers();
      const mini=document.getElementById('mini-state');
      if(mini)mini.textContent=playing?'正在播放':'已暂停';
      const toggle=document.getElementById('mini-toggle');
      if(toggle)toggle.innerHTML=renderPlayIconSvg(playing);
    }

    function showToast(message) {
      const item=document.createElement('div');
      item.className='toast-item';
      item.textContent=/Cannot read|undefined|TypeError|ReferenceError|Failed to fetch|^[a-zA-Z]/.test(message)?'操作未完成，请稍后重试':message;
      document.getElementById('toast-wrap').replaceChildren(item);
      setTimeout(()=>{item.classList.add('is-leaving');setTimeout(()=>item.remove(),150)},1800);
    }

    function renderProductCropPreview() {
      return `<div class="product-crop-stage" onpointerdown="beginProductCrop(event)" onpointermove="moveProductCrop(event)" onpointerup="endProductCrop(event)" onpointercancel="endProductCrop(event)" onlostpointercapture="endProductCrop(event)" onkeydown="keyProductCrop(event)" tabindex="0" role="group" aria-label="${state.rhythmId!=='pain-point'?'9:16主体参考安全区':'9:16首帧安全区'}，横图可左右拖动或按方向键调整">
        <img class="crop-backdrop" src="${escapeHtml(state.productImageUrl)}" alt="" draggable="false" aria-hidden="true">
        <div class="crop-safe-window"><img class="crop-inner-backdrop" src="${escapeHtml(state.productImageUrl)}" alt="" draggable="false" aria-hidden="true"><img class="crop-source" src="${escapeHtml(state.productImageUrl)}" alt="${escapeHtml(state.productName)}，9:16${state.rhythmId!=='pain-point'?'主体参考':'首帧'}预览" draggable="false" onload="configureProductCrop(this)"></div>
        <div id="image-polish-overlay">${renderImagePolishOverlay()}</div>
        <span class="crop-mode-label" data-crop-label>9:16 竖屏安全区</span>
        <span class="crop-hint" data-crop-hint>左右拖动微调画面</span>
        <button type="button" class="crop-reset" onclick="resetProductCrop(event)" hidden>重置居中</button>
      </div>`;
    }

    function configureProductCrop(image) {
      const stage = image.closest('.product-crop-stage');
      if (!stage?.isConnected || image.getAttribute('src') !== state.productImageUrl) return;
      const portrait = image.naturalWidth / image.naturalHeight <= .62;
      if (state.imageCropSource !== state.productImageUrl) {
        state.imageCropCenter = .5;
        state.imageCropSource = state.productImageUrl;
      }
      stage.dataset.ratio = image.naturalWidth / image.naturalHeight;
      stage.dataset.portrait = String(portrait);
      stage.classList.toggle('is-portrait', portrait);
      stage.querySelector('[data-crop-label]').textContent = portrait ? '9:16 原比例直出' : '9:16 竖屏安全区';
      stage.querySelector('[data-crop-hint]').hidden = portrait;
      stage.tabIndex = portrait ? -1 : 0;
      updateProductCropStage(stage);
      if (!stage.cropResizeObserver) {
        stage.cropResizeObserver = new ResizeObserver(() => {
          if (!stage.isConnected) return stage.cropResizeObserver.disconnect();
          updateProductCropStage(stage);
        });
        stage.cropResizeObserver.observe(stage);
      }
    }

    function productCropOverflow(stage) {
      return Math.max(0, stage.clientHeight * (Number(stage.dataset.ratio) - 9/16));
    }

    function updateProductCropStage(stage) {
      const portrait = stage.dataset.portrait === 'true';
      const offset = portrait ? 0 : (.5 - (state.imageCropCenter ?? .5)) * productCropOverflow(stage);
      stage.style.setProperty('--crop-offset', offset + 'px');
      stage.style.setProperty('--portrait-blur', (28 * stage.clientHeight / 1280) + 'px');
      stage.querySelector('.crop-reset').hidden = portrait || Math.abs((state.imageCropCenter ?? .5) - .5) < .001;
    }

    function beginProductCrop(event) {
      const stage = event.currentTarget;
      if (stage.dataset.portrait !== 'false' || event.target.closest('button') || (event.pointerType === 'mouse' && event.button !== 0)) return;
      stage.cropDrag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, pointerType: event.pointerType, horizontal: event.pointerType === 'mouse', center: state.imageCropCenter ?? .5, overflow: productCropOverflow(stage), project: state };
      stage.setPointerCapture(event.pointerId);
      stage.classList.add('is-dragging');
    }

    function moveProductCrop(event) {
      const stage = event.currentTarget, drag = stage.cropDrag;
      if (!drag || drag.pointerId !== event.pointerId || drag.project !== state || !drag.overflow) return;
      if (!drag.horizontal) {
        const dx = Math.abs(event.clientX-drag.x), dy = Math.abs(event.clientY-drag.y);
        if (dx < 6 || dx <= dy) return;
        drag.horizontal = true;
      }
      state.imageCropCenter = Math.max(0, Math.min(1, drag.center - (event.clientX-drag.x)/drag.overflow));
      updateProductCropStage(stage);
    }

    function commitProductCrop(project) {
      if (project !== state) return;
      invalidateBrief();
      saveCurrentDraftSilently(project);
    }

    function endProductCrop(event) {
      const stage = event.currentTarget, drag = stage.cropDrag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      stage.cropDrag = null;
      stage.classList.remove('is-dragging');
      if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
      if (Math.abs(drag.center - (state.imageCropCenter ?? .5)) > .0001) commitProductCrop(drag.project);
    }

    function keyProductCrop(event) {
      const stage = event.currentTarget;
      if (stage.dataset.portrait !== 'false' || !['ArrowLeft','ArrowRight','Home'].includes(event.key)) return;
      event.preventDefault();
      state.imageCropCenter = event.key === 'Home' ? .5 : Math.max(0, Math.min(1, (state.imageCropCenter ?? .5) + (event.key === 'ArrowRight' ? .025 : -.025)));
      updateProductCropStage(stage);
      commitProductCrop(state);
    }

    function resetProductCrop(event) {
      event.stopPropagation();
      state.imageCropCenter = .5;
      updateProductCropStage(event.currentTarget.closest('.product-crop-stage'));
      commitProductCrop(state);
    }

    function syncProductImageDOM(){
      const section=document.getElementById('product-image-section');if(!section)return;section.querySelector('.product-crop-stage')?.cropResizeObserver?.disconnect();const template=document.createElement('template');template.innerHTML=renderStep1();section.replaceWith(template.content.querySelector('#product-image-section'));
    }

    let imageGenerationEnabled=false;
    function resetImageQuality(project, invalidateRead = true) {
      resetImagePolish(project);
      project.imageQualityVersion = (project.imageQualityVersion || 0) + 1;
      if (invalidateRead) project.imageFileReadVersion = (project.imageFileReadVersion || 0) + 1;
      project.imageQualityController?.abort();
      project.imageQualityController = null;
      project.imageQuality = null;project.suggestedTags=[];project.imageAutofillApplied=false;
    }

    function resetImagePolish(project) {
      project.imagePolishVersion=(project.imagePolishVersion||0)+1;
      project.imagePolishController?.abort();project.imagePolishController=null;project.imagePolish=null;
    }

    function validPolishImage(url) {
      return typeof url==='string' && (/^assets\/(?:scenes|presets)\/[a-z0-9_-]+\.jpg$/.test(url)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url)||/^\/assets\/(products|presets)\/[a-z0-9-]+\.(png|jpg|webp)$/.test(url));
    }
    function serializeImagePolish(project) {
      const p=project.imagePolish;if(p?.status!=='ready')return null;
      return {status:'ready',originalUrl:p.originalUrl,originalSource:p.originalSource,originalCropCenter:p.originalCropCenter,originalQuality:p.originalQuality,
        resultUrl:p.resultUrl,comparisonOriginalUrl:p.comparisonOriginalUrl,isMock:p.isMock,usesExample:p.usesExample,message:p.message};
    }
    function restoreImagePolish(saved,project) {
      if(saved?.status!=='ready'||!validPolishImage(saved.originalUrl)||!validPolishImage(saved.resultUrl)||!validPolishImage(saved.comparisonOriginalUrl))return null;
      if(project.productImageUrl!==(saved.isMock?saved.originalUrl:saved.resultUrl))return null;
      const center=Number(saved.originalCropCenter);
      return {...saved,showOriginal:false,originalCropCenter:Number.isFinite(center)?Math.max(0,Math.min(1,center)):.5};
    }
    function renderImagePolishControls(project=state) {
      if((project.imageSource!=='upload'&&!imageGenerationEnabled)||!project.productImageUrl)return '';
      const p=project.imagePolish,busy=p?.status==='loading',ready=p?.status==='ready';
      const disabled=busy||project.imageQuality?.status==='background'||project.imageQuality?.status==='checking'||project.imageQuality?.status==='reject'||project.isGeneratingCreative;
      return `<div class="image-polish-actions">
        <button type="button" class="image-polish-button" onclick="polishProductImage()" ${disabled?'disabled':''} aria-busy="${Boolean(busy)}">${busy?'正在润色…':'✨ AI 润色'}${!busy&&typeof imageGenerationEnabled!=='undefined'&&imageGenerationEnabled?' · 示意':''}</button>
        ${ready?`<button type="button" class="image-polish-secondary" onclick="togglePolishComparison()" aria-pressed="${Boolean(p.showOriginal)}">${p.showOriginal?(p.isMock?'查看润色示意':'查看润色图'):'对比原图'}</button><button type="button" class="image-polish-secondary" onclick="restoreOriginalProductImage()">恢复原图</button>`:''}
      </div>${busy?'<p class="image-polish-hint" role="status">正在智能清理杂乱背景并提清画质…</p>':ready?`<p class="image-polish-hint">${p.isMock?(p.usesExample?'千目抹茶示例对比 · 不替换商品原图':'功能示意 · 当前保留原图'):'已润色 · 随时可恢复原图'}</p>`:p?.status==='error'?`<p class="image-polish-hint is-error">${escapeHtml(p.message)} 原图已保留，可继续生成分镜。</p>`:''}`;
    }
    function renderImagePolishOverlay(project=state) {
      const p=project.imagePolish;
      if(p?.status==='loading')return '<div class="image-polish-sweep" aria-hidden="true"></div>';
      if(p?.status!=='ready')return '';
      if(p.isMock&&!p.usesExample)return `<span class="image-polish-badge">${p.showOriginal?'原图对比':'功能示意 · 原图未变'}</span>`;
      const src=p.showOriginal?p.comparisonOriginalUrl:p.isMock?p.resultUrl:null;
      if(!src)return '';
      return `<div class="image-polish-comparison" onpointerdown="event.stopPropagation()"><img src="${escapeHtml(src)}" alt="${p.showOriginal?'原图对比':'润色功能示意，非真实处理结果'}" draggable="false"><span>${p.isMock&&p.usesExample?'示例 · ':''}${p.showOriginal?'原图':p.isMock?'功能示意':'润色后'}</span></div>`;
    }
    function syncImagePolishDOM(project=state) {
      if(state!==project||project.step!==1)return;
      const controls=document.getElementById('image-polish-controls');if(controls)controls.innerHTML=renderImagePolishControls(project);
      const overlay=document.getElementById('image-polish-overlay');if(overlay)overlay.innerHTML=renderImagePolishOverlay(project);
    }
    async function polishProductImage() {
      const project=state,imageUrl=project.productImageUrl;
      if(project.step!==1||(project.imageSource!=='upload'&&!imageGenerationEnabled)||!imageUrl||project.imagePolish?.status==='loading'||project.isGeneratingCreative||['reject','checking','background'].includes(project.imageQuality?.status))return;
      const previous=project.imagePolish?.status==='ready'?project.imagePolish:null;
      const controller=new AbortController(),version=project.imagePolishVersion=(project.imagePolishVersion||0)+1;
      project.imagePolishController?.abort();project.imagePolishController=controller;
      const originalUrl=previous?.originalUrl||imageUrl;
      project.imagePolish={status:'loading',originalUrl};syncImagePolishDOM(project);syncImageQualityDOM(project);
      const current=()=>state===project&&project.step===1&&project.imagePolishVersion===version&&project.productImageUrl===imageUrl;
      const timer=setTimeout(()=>controller.abort(),170000);
      try {
        const result=await demoData('/polish-image',{imageUrl:originalUrl},controller.signal);
        if(!current())return;
        if(typeof result.is_mock!=='boolean'||!validPolishImage(result.image_url)||!validPolishImage(result.before_url||originalUrl))throw new Error('润色结果暂不可用');
        const polished={status:'ready',originalUrl,originalSource:previous?.originalSource||project.imageSource,originalCropCenter:previous?.originalCropCenter??project.imageCropCenter??.5,
          originalQuality:previous?.originalQuality??project.imageQuality,resultUrl:result.image_url,comparisonOriginalUrl:result.before_url||originalUrl,
          isMock:result.is_mock,usesExample:Boolean(result.uses_example),showOriginal:false,message:result.message||''};
        if(!polished.isMock&&polished.resultUrl!==imageUrl){
          resetImageQuality(project,false);project.imageSource='upload';project.productImageUrl=polished.resultUrl;project.imageCropSource=polished.resultUrl;project.imageCropCenter=.5;
          invalidateBrief();project.imagePolish=polished;syncProductImageDOM();void checkUploadedImageQuality(project,polished.resultUrl);
        }else project.imagePolish=polished;
        syncImagePolishDOM(project);syncImageQualityDOM(project);saveCurrentDraftSilently(project);
        showToast(polished.message||(polished.isMock?'当前为功能示意，商品原图保持不变':'已完成润色，可随时恢复原图'));
      }catch(error){
        if(!current())return;
        project.imagePolish=previous||{status:'error',message:error.name==='AbortError'?'润色暂未完成。':'润色暂不可用。'};
        syncImagePolishDOM(project);syncImageQualityDOM(project);showToast(error.name==='AbortError'?'润色超时，原图已保留':error.message||'润色暂不可用，原图已保留');
      }finally{
        clearTimeout(timer);
        if(project.imagePolishController===controller)project.imagePolishController=null;
        if(project.imagePolishVersion===version&&project.imagePolish?.status==='loading'){project.imagePolish=null;syncImagePolishDOM(project);syncImageQualityDOM(project)}
      }
    }
    function togglePolishComparison() {
      if(state.imagePolish?.status!=='ready')return;
      state.imagePolish.showOriginal=!state.imagePolish.showOriginal;syncImagePolishDOM();
    }
    function restoreOriginalProductImage() {
      const project=state,p=project.imagePolish;if(p?.status!=='ready')return;
      const changed=project.productImageUrl!==p.originalUrl;
      if(!changed){
        resetImagePolish(project);syncProductImageDOM();syncImageQualityDOM();saveCurrentDraftSilently(project);showToast('已恢复原图');return;
      }
      resetImageQuality(project,false);project.productImageUrl=p.originalUrl;project.imageCropSource=p.originalUrl;project.imageCropCenter=p.originalCropCenter;
      project.imageSource=p.originalSource||'upload';project.imageQuality=p.originalQuality;
      if(changed)invalidateBrief();
      syncProductImageDOM();syncImageQualityDOM();saveCurrentDraftSilently(project);showToast('已恢复原图');
    }

    function imageQualityProblem(project) {
      if (project.imageSource !== 'upload' || !project.productImageUrl) return '';
      if (project.imageQuality?.status === 'checking') return '正在检查图片，请稍候';
      if (project.imageQuality?.status === 'reject') return '请重新上传饮品实拍图后再生成分镜';
      return '';
    }

    function renderImageQualityNotice(project = state) {
      const quality = project.imageSource === 'upload' && project.productImageUrl ? project.imageQuality : null;
      if (!quality) return '';
      const status = quality.status;
      const tone = status === 'background' || (status === 'pass' && !quality.checked) ? 'neutral' : status;
      const prefix = status === 'pass' && quality.checked ? '✓ ' : '';
      const message = status === 'checking' ? '正在识别饮品与检查画质…' : quality.message;
      return `<div class="image-quality-notice is-${tone}" data-quality-status="${status}">
        <p>${prefix}${escapeHtml(message || '')}</p>
        ${quality.retryable ? '<div class="image-quality-actions"><button type="button" onclick="retryImageQuality()">重新识别</button></div>' : ''}
        ${quality.suggestion ? `<p class="image-quality-suggestion">${escapeHtml(quality.suggestion)}</p>` : ''}
        ${status === 'warn' || status === 'reject' ? `<div class="image-quality-actions">
          <label tabindex="0" onkeydown="activateFileLabel(event)">重新上传<input aria-label="重新上传商品实拍图" type="file" accept="image/jpeg,image/png,image/webp" class="sr-only" onchange="handleFileUpload(event)"></label>
          ${status==='warn'&&['dark','blur','clutter'].includes(quality.issue)?`<button type="button" class="image-polish-quick" onclick="polishProductImage()" ${project.imagePolish?.status==='loading'?'disabled':''}>✨ AI 润色一下</button>`:''}
          ${status === 'warn' ? quality.acknowledged ? '<span>已选择继续使用</span>' : '<button type="button" onclick="continueUsingImage()">继续使用</button>' : ''}
        </div>` : ''}
      </div>`;
    }

    function syncImageQualityDOM(project = state) {
      if (state !== project || project.step !== 1) return;
      syncImagePolishDOM(project);
      const feedback = document.getElementById('image-quality-feedback');
      if (feedback) feedback.innerHTML = renderImageQualityNotice(project);
      const button = document.getElementById('generate-creative-button');
      if (button) {
        button.disabled = Boolean(project.isGeneratingCreative || imageQualityProblem(project));
        button.textContent = project.isGeneratingCreative ? '正在构思分镜…' :
          project.imageSource === 'upload' && project.imageQuality?.status === 'checking' ? '正在检查图片…' : '查看示例分镜 →';
      }
    }

    function continueUsingImage() {
      if (state.imageSource !== 'upload' || state.imageQuality?.status !== 'warn') return;
      state.imageQuality.acknowledged = true;
      syncImageQualityDOM();
      saveCurrentDraftSilently();
    }

    function qualityUnavailable(){
      return {status:'pass',checked:false,fallback:true,retryable:true,
        message:'未能完成识别。可以手动填写品名继续，或重新识别。'};
    }

    function retryImageQuality(){
      const project=state;
      if(project.step!==1||project.imageSource!=='upload'||!project.productImageUrl||
         !project.imageQuality?.retryable||project.isGeneratingCreative||project.imageQualityController)return;
      return checkUploadedImageQuality(project,project.productImageUrl);
    }

    function qualityThumbnail(source){
      const scale=Math.min(1,384/Math.max(source.width,source.height));
      const small=document.createElement('canvas');
      small.width=Math.max(1,Math.round(source.width*scale));
      small.height=Math.max(1,Math.round(source.height*scale));
      const ctx=small.getContext('2d');
      ctx.fillStyle='#f5f5f7';
      ctx.fillRect(0,0,small.width,small.height);
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(source,0,0,small.width,small.height);
      return small.toDataURL('image/jpeg',.86);
    }

    async function checkUploadedImageQuality(project,imageUrl,thumbnail){
      project.imageQualityController?.abort();
      const controller=new AbortController();
      const version=project.imageQualityVersion=(project.imageQualityVersion||0)+1;
      const current=()=>project.imageQualityVersion===version && project.productImageUrl===imageUrl &&
        project.imageSource==='upload' && !project.deleted;
      project.imageQualityController=controller;
      project.imageQuality={status:'checking'};
      syncImageQualityDOM(project);
      // Unlock the form without cancelling the in-flight vision request.
      const unlock=setTimeout(()=>{
        if(!current()||project.imageQualityController!==controller)return;
        project.imageQuality={status:'background',message:'仍在识别图片，可先填写品名并生成分镜。'};
        syncImageQualityDOM(project);
      },1000);
      const timeout=setTimeout(()=>controller.abort(),20000);
      let quality;
      try{
        if(!thumbnail){
          const image=new Image();
          image.src=imageUrl;
          await image.decode();
          if(!current())return;
          thumbnail=qualityThumbnail(image);
        }
        quality=await demoData('/images/quality?waitForResult=true',{imageUrl:thumbnail},controller.signal);
        if(!['pass','warn','reject'].includes(quality?.status)||quality.fallback)quality=qualityUnavailable();
      }catch{
        quality=qualityUnavailable();
      }finally{
        clearTimeout(unlock);
        clearTimeout(timeout);
        if(project.imageQualityController===controller)project.imageQualityController=null;
      }
      if(!current())return;
      project.imageQuality=quality;
      if(!project.creative&&!project.isGeneratingCreative)applyImageSuggestions(project,quality);
      if(quality.status==='reject' && state===project && project.step===2 && !project.isGeneratingVideo){
        goToStep(1);
        showToast('未识别到饮品，请更换商品图后再开拍');
      }
      syncImageQualityDOM(project);
      saveCurrentDraftSilently(project);
    }

    function activateFileLabel(event) {
      if (event.target===event.currentTarget && ['Enter',' '].includes(event.key)) {
        event.preventDefault();
        event.currentTarget.querySelector('input[type=file]').click();
      }
    }

    async function imageDataFromFile(file,withThumbnail=false) {
      if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>10*1024*1024) {
        throw new Error('请选择 10 MB 以内的 JPG、PNG 或 WebP 图片');
      }
      const bitmap=await createImageBitmap(file);
      const canvas=document.createElement('canvas');
      const ratio=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.round(bitmap.width*ratio);canvas.height=Math.round(bitmap.height*ratio);
      const context=canvas.getContext('2d');
      context.fillStyle='#f5f5f7';context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
      const data=canvas.toDataURL('image/jpeg',.88);
      return withThumbnail ? {data,thumbnail:qualityThumbnail(canvas)} : data;
    }

    async function handleSceneImageUpload(event) {
      const file=event.target.files?.[0];
      if (!file) return;
      const project=state;
      try {
        const data=await imageDataFromFile(file);
        if (state!==project || state.step!==2) return;
        resetImageQuality(project,false);
        project.productImageUrl=data;project.imageCropCenter=.5;project.imageCropSource=data;project.imageSource='upload';project.isSampleImage=false;
        project.clips[1]=null;project.clipJobs[1]=null;project.composition=null;project.maxStep=2;
        saveCurrentDraftSilently(project);render();
      } catch(error) { showToast(error.message); }
    }

    async function readImageFile(file) {
      if (!file) return;
      const project=state;
      const version=project.imageFileReadVersion=(project.imageFileReadVersion||0)+1;
      try {
        const {data,thumbnail}=await imageDataFromFile(file,true);
        if (state!==project || state.step!==1 || project.imageFileReadVersion!==version) return;
        resetImageQuality(project,false);
        project.productImageUrl=data;project.imageCropCenter=.5;project.imageCropSource=data;project.imageSource='upload';project.isSampleImage=false;
        invalidateBrief();
        const qualityCheck=checkUploadedImageQuality(project,data,thumbnail);
        saveCurrentDraftSilently();syncProductImageDOM();syncSellingTags();syncImageQualityDOM();
        await qualityCheck;
      } catch(error) { if(state===project && project.imageFileReadVersion===version)showToast(error.message); }
    }

    function render() {
      stopTalkPreview();
      disposeHome?.();
      stopBgmPreview();
      samplePlayer?.stop();
      const previousRhythm = [...document.querySelectorAll('.rhythm-segment')].map(node => node.getBoundingClientRect());
      renderHeader();
      const app = document.getElementById('app');
      let note=document.getElementById('demo-note');
      if(!note){note=document.createElement('div');note.id='demo-note';note.className='demo-note';app.before(note)}
      showComparison(note);
      if (!app) return;

      app.querySelector('.product-crop-stage')?.cropResizeObserver?.disconnect();
      switch (state.step) {
        case 0: app.innerHTML = renderHome();if(!classicLayout())homeSetup();break;
        case 1: app.innerHTML = renderStep1();
          if(state.exampleOnly){
            const field=document.getElementById('step1-product-input');
            field.insertAdjacentHTML('afterend','<p class="example-help">已沿用拍摄风格、音色和配乐，请填写自己的商品和店名</p>');
            field.addEventListener('input',()=>{state.exampleOnly=false;app.querySelector('.example-help')?.remove()},{once:true});
          }break;
        case 2:
          if(state.taskState)app.innerHTML=taskPanel();
          else {
            app.innerHTML=renderStep2();syncDirectorNarration();syncEnding();
            if(state.isGeneratingCreative)app.querySelectorAll('.direction-card ~ *').forEach(el=>el.inert=true);
          }
          break;
        case 3: app.innerHTML = renderStep3(); break;
        case 4: {
          app.innerHTML = renderStep4();
          activeVideo = document.getElementById('preview-video-0');
          for (const video of app.querySelectorAll('.clip-layer video')) bindPlayer(video);
          activeVideo.muted = playerAudioMuted();
          activeVideo.currentTime = state.player.currentTime;
          syncPlayerDOM();
          scheduleMiniPlayer();
          break;
        }
      }
      if(state.step===0||state.step===1)syncSamplePlayers();
      if(state.step===1)syncPromoActions();
      if([1,2,4].includes(state.step)&&!(state.step===2&&state.taskState)){
        app.firstElementChild.insertAdjacentHTML('afterbegin',`<div class="draft-tools">
          <span role="status" id="draft-save-status"></span>
          ${state.step===4?'<button type="button" onclick="editPromo()">修改片尾信息</button>':''}
          <button type="button" onclick="showVersions()">历史版本</button></div>`);
        syncDraftBadge();
      }
      if(state.step===4)void ensurePublishCopy(state);
      animateDirectorRhythm(previousRhythm);
    }


    async function selectBgmName(bgm) {
      const project = state;
      if (bgm === project.desiredBgm) return;
      project.desiredBgm = bgm;
      saveCurrentDraftSilently(project);
      document.querySelectorAll('.bgm-pill').forEach(button => {
        const selected = button.textContent.trim() === bgm;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      try {
        await requestComposition(project);
      } catch (error) {
        project.desiredBgm = project.player.bgm;
        if(bgmPreviewSession?.project===project)stopBgmPreview();
        saveCurrentDraftSilently(project);
        if (state === project) {
          document.querySelectorAll('.bgm-pill').forEach(button => {
            const selected = button.textContent.trim() === project.player.bgm;
            button.classList.toggle('is-active', selected);
            button.setAttribute('aria-pressed', String(selected));
          });
        }
        notifyProject(project, error.message);
      }
    }

    function renderLogoB(size = 28) {
      return `
        <svg width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" class="shrink-0" aria-hidden="true">
          <path d="M5 11V7.5C5 6.11929 6.11929 5 7.5 5H11" stroke="#1E3A8A" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M27 21V24.5C27 25.8807 25.8807 27 24.5 27H21" stroke="#1E3A8A" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M11 27H7.5C6.11929 27 5 25.8807 5 24.5V21" stroke="#1E3A8A" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M13.5 11.8C13.5 11.1 14.28 10.68 14.86 11.06L21.1 15.26C21.62 15.61 21.62 16.39 21.1 16.74L14.86 20.94C14.28 21.32 13.5 20.9 13.5 20.2V11.8Z" fill="#1E3A8A"/>
          <path d="M24.5 3.5L25.55 6.45L28.5 7.5L25.55 8.55L24.5 11.5L23.45 8.55L20.5 7.5L23.45 6.45L24.5 3.5Z" fill="#FF7A00"/>
        </svg>
      `;
    }

    function buildFallbackSvg(key, labelText) {
      const palettes = {
        'pearl-milk-tea': ['#F7EDE2', '#DFC4A6', '#8C4E22'],
        'matcha-latte': ['#EFF5EA', '#CFE1C1', '#3E7A27'],
        'coconut-latte': ['#F4EFE8', '#D8C8B8', '#6B3E21'],
        'rose-latte': ['#FBEEF1', '#E8C8D2', '#9D174D'],
        'americano': ['#F3EDE6', '#D5C5B4', '#3B1F0F'],
        'campus': ['#FEF3C7', '#93C5FD', '#1E3A8A'],
        'detail': ['#E0F2FE', '#93C5FD', '#1D4ED8'],
        'cheers': ['#FFEDD5', '#93C5FD', '#1E3A8A']
      };
      const [c1, c2, ink] = palettes[key] || ['#EFF6FF', '#BFDBFE', '#1E3A8A'];
      const uid = 'fb_' + (fallbackSeq++);
      const safeLabel = escapeHtml(labelText || '校园咖啡');
      return `
        <svg class="w-full h-full block" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeLabel}">
          <defs>
            <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="${c1}"/>
              <stop offset="100%" stop-color="${c2}"/>
            </linearGradient>
          </defs>
          <rect width="300" height="400" fill="url(#${uid})"/>
          <circle cx="150" cy="175" r="54" fill="#FFFFFF" fill-opacity="0.55"/>
          <path d="M126 148 H174 L168 206 C167 211 163 215 158 215 H142 C137 215 133 211 132 206 Z" fill="${ink}" fill-opacity="0.82"/>
          <ellipse cx="150" cy="148" rx="24" ry="5" fill="#FFFFFF" fill-opacity="0.9"/>
          <text x="150" y="256" text-anchor="middle" fill="${ink}" font-size="18" font-weight="700" font-family="sans-serif">${safeLabel}</text>
        </svg>
      `;
    }

    function handleImgError(imgEl, key, labelText) {
      if (!imgEl || !imgEl.parentElement) return;
      const wrapper = document.createElement('div');
      wrapper.className = 'w-full h-full';
      wrapper.innerHTML = buildFallbackSvg(key, labelText);
      imgEl.replaceWith(wrapper);
    }

    function renderCoverImg(src, alt, fallbackKey, extraClass = '') {
      const safeAlt = escapeHtml(alt || '');
      return `<img src="${src}" alt="${safeAlt}" loading="lazy" class="img-cover-strict ${extraClass}" onerror="handleImgError(this, '${escapeHtml(fallbackKey)}', '${safeAlt}')" />`;
    }

    function renderAutoSaveMarkup(status = 'saved', variant = 'step4') {
      if(status==='error')return '<span class="text-amber-700">草稿未保存，请检查浏览器存储</span>';
      const isSyncing = status === 'syncing';
      const iconBg = isSyncing ? 'bg-blue-50 text-blue-600' : 'bg-emerald-500/10 text-emerald-600';
      const iconSvg = isSyncing
        ? `<svg class="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" opacity="0.25"></circle><path fill="currentColor" d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4z"></path></svg>`
        : `<svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5"/></svg>`;
      const text = isSyncing
        ? '正在同步草稿…'
        : variant === 'export'
        ? '已自动存入草稿箱，可随时回来发布'
        : '已自动存入草稿箱';

      return `
        <span class="w-[18px] h-[18px] rounded-full inline-flex items-center justify-center shrink-0 ${iconBg}" aria-hidden="true">${iconSvg}</span>
        <span>${text}</span>
      `;
    }

    function renderDraftBtnHtml(bump = false) {
      return `
        <button type="button" onclick="openDraftsDrawer()" class="nav-btn inline-flex items-center gap-2 h-[38px] px-3.5 rounded-full text-[13.5px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-900/5 active:scale-[0.97] transition whitespace-nowrap" title="打开草稿箱">
          <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"/>
          </svg>
          <span class="">草稿箱</span>
          ${true ? `<span data-draft-count ${state.drafts.length?'':'hidden'} class="nav-badge num inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-blue-600 text-white text-[11px] font-bold ${bump ? 'is-bump' : ''}">${state.drafts.length}</span>` : ''}
        </button>
      `;
    }

    let homeNavScrollFrame = null;

    function syncHomeNavScroll() {
      const nav = document.getElementById('app-header');
      if (!nav) return;
      const progress = state.step === 0
        ? Math.min(Math.max((window.scrollY - 40) / 180, 0), 1)
        : 0;
      nav.style.setProperty('--nav-progress', progress.toFixed(3));
      nav.classList.toggle('is-blue-fade', progress > 0.55);
    }

    function scheduleHomeNavScroll() {
      if (state.step !== 0 || homeNavScrollFrame !== null) return;
      homeNavScrollFrame = requestAnimationFrame(() => {
        homeNavScrollFrame = null;
        syncHomeNavScroll();
      });
    }

    function renderTopNav(bumpBadge = false) {
      const nav = document.getElementById('app-header');
      if (!nav) return;

      const isHome = state.step === 0;
      nav.className = isHome
        ? 'home-navbar fixed top-0 left-0 right-0 h-[72px] z-50 bg-transparent'
        : 'sticky top-0 left-0 right-0 h-[72px] z-50 bg-white/88 backdrop-blur-md border-b border-slate-200/70 transition-colors duration-200';

      const leftHtml = isHome
        ? renderDraftBtnHtml(bumpBadge)
        : `
          <button type="button" onclick="goHome()" class="inline-flex items-center gap-2 min-h-[44px] pr-2 hover:opacity-80 active:scale-[0.97] transition" title="返回首页">
            ${renderLogoB(24)}
            <span class="text-[18px] font-bold text-[#1E3A8A] tracking-[-0.02em] leading-none">小店导演</span>
          </button>
        `;

      const centerHtml = isHome ? '' : `
        <nav class="flex items-center gap-1.5 overflow-x-auto no-scrollbar" aria-label="创作流程">
          ${STEP_NAMES.map((label, idx) => {
            const stepNum = idx + 1;
            const isCurrent = state.step === stepNum;
            const isDone = state.step > stepNum;
            const canJump = (isDone || stepNum <= state.maxStep) && stepNum !== 3 && stepNum !== state.step;
            const circleHtml = isDone && !classicLayout()
              ? `<svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5"/></svg>`
              : stepNum;
            const btnCls = isCurrent
              ? 'bg-blue-50 text-blue-600 font-semibold ring-1 ring-inset ring-blue-200 cursor-default'
              : isDone
              ? 'text-slate-800 hover:bg-blue-50 hover:text-blue-600'
              : 'text-slate-400 cursor-not-allowed';
            const circleCls = (isDone || isCurrent) ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500';
            return `
              <button type="button" class="inline-flex items-center gap-2 min-h-[36px] px-3 rounded-full text-[13px] whitespace-nowrap transition ${btnCls}" aria-label="${label}" ${isCurrent?'aria-current="step"':''} ${canJump ? `onclick="goToStep(${stepNum})"` : 'disabled'}>
                <span class="num w-5 h-5 rounded-full text-[11px] font-bold inline-flex items-center justify-center shrink-0 ${circleCls}">${circleHtml}</span>
                <span class="${isCurrent ? 'inline' : 'hidden md:inline'}">${label}</span>
              </button>
              ${idx < STEP_NAMES.length - 1 ? `<span class="w-3.5 h-px shrink-0 ${isDone ? 'bg-blue-300' : 'bg-slate-300'}"></span>` : ''}
            `;
          }).join('')}
        </nav>
      `;

      nav.innerHTML = `
        <div class="max-w-[1160px] h-full mx-auto px-4 sm:px-7 nav-layout grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div class="flex items-center justify-start">${leftHtml}</div>
          <div class="flex items-center justify-center">${centerHtml}</div>
          <div class="flex items-center justify-end gap-1.5 relative">
            ${isHome ? '' : renderDraftBtnHtml(bumpBadge)}

            <button type="button" onclick="openSettingsModal()" class="nav-btn inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-full text-[13.5px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-900/5 active:scale-[0.97] transition whitespace-nowrap" aria-label="偏好设置" title="偏好设置">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z"/>
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>
              </svg>
              <span class="hidden sm:inline">设置</span>
            </button>

            <button type="button" onclick="toggleAccountPopover(event)" class="nav-avatar w-9 h-9 ml-1 rounded-full bg-blue-100 hover:bg-blue-200/80 border border-blue-900/15 text-[#1E3A8A] text-[12.5px] font-bold inline-flex items-center justify-center active:scale-[0.95] transition" aria-label="MY 创作空间" title="本机创作空间">MY</button>

            <div id="account-popover" class="account-popover ${state.accountOpen ? 'is-open' : ''} absolute top-[50px] right-0 w-[248px] p-2.5 rounded-2xl bg-white/98 backdrop-blur-xl border border-slate-200/70 shadow-xl z-[80]" onclick="event.stopPropagation()">
              <div class="px-2.5 pt-2 pb-3 border-b border-slate-100 mb-2">
                <div class="text-sm font-bold text-slate-900">MY · 校园咖啡店主</div>
                <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(state.settings.storeName)}</div>
                <div class="grid grid-cols-2 gap-2 mt-2.5">
                  <div class="py-1.5 px-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                    <div class="num text-[15px] font-bold text-[#1E3A8A] leading-tight">${state.completedCount}</div>
                    <div class="text-[11px] text-slate-500 mt-0.5">累计成片</div>
                  </div>
                  <div class="py-1.5 px-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                    <div class="num text-[15px] font-bold text-[#1E3A8A] leading-tight">${state.drafts.length}</div>
                    <div class="text-[11px] text-slate-500 mt-0.5">草稿箱</div>
                  </div>
                </div>
              </div>
              <button type="button" onclick="closeAccountPopover(); openDraftsDrawer();" class="w-full text-left px-2.5 py-2 rounded-xl text-[13px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition">打开草稿箱</button>
              <button type="button" onclick="closeAccountPopover(); openSettingsModal();" class="w-full text-left px-2.5 py-2 rounded-xl text-[13px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition">门店与配音偏好</button>
              <button type="button" onclick="closeAccountPopover(); showToast('当前为本机创作空间');" class="w-full text-left px-2.5 py-2 rounded-xl text-[13px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition">本机创作空间</button>
            </div>
          </div>
        </div>
      `;
      syncHomeNavScroll();
    }

    function renderStep4ShotRow(clip,idx,active){return renderStep4ShotCard(clip,idx,active)}

    function renderPlayIconSvg(isPlaying) {
      return isPlaying
        ? `<svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6.75 5.25a.75.75 0 0 1 .75-.75H9a.75.75 0 0 1 .75.75v13.5a.75.75 0 0 1-.75.75H7.5a.75.75 0 0 1-.75-.75V5.25Zm7.5 0A.75.75 0 0 1 15 4.5h1.5a.75.75 0 0 1 .75.75v13.5a.75.75 0 0 1-.75.75H15a.75.75 0 0 1-.75-.75V5.25Z"/></svg>`
        : `<svg class="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z"/></svg>`;
    }

    function renderDraftsList() {
      const el = document.getElementById('drafts-list');
      if (!el) return;
      if (!state.drafts.length) {
        el.innerHTML = `<div class="text-center py-14 px-5 text-slate-400 text-[13.5px]">暂无保存的草稿<br/>开始创作后系统会自动为你保存进度</div>`;
        return;
      }
      el.innerHTML = state.drafts.map(d => {
        const preset = getPreset(d.presetId);
        const rhythm = getRhythm(d.rhythmId);
        const stageLabel = d.step===3?'生成任务':d.taskState==='paused'?'已停止等待':d.taskState==='failed'?'有镜头未完成':d.taskState?'任务待继续':(d.pendingPromo!=null||d.pendingCard)?'信息待更新':d.step >= 4 ? '已成片' : d.step===1?'商品草稿':'分镜草稿';
        return `
          <div class="p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-500 flex items-center gap-3 transition">
            <!-- 严格 3:4 比例缩略图 + object-cover 防变形 -->
            <div class="w-[54px] aspect-[3/4] rounded-xl overflow-hidden shrink-0 bg-slate-200">
              ${validPolishImage(d.productImageUrl)?renderCoverImg(d.productImageUrl, d.productName, preset.id):'<span class="draft-blank">草稿</span>'}
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-sm font-bold text-slate-900 truncate">${escapeHtml(d.productName||'未命名商品')}</div>
              <div class="num text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span class="px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 text-[11px] font-semibold">${escapeHtml(rhythm.name)}</span>
                <span>${stageLabel}</span>
                <span>· ${escapeHtml(d.updatedAt)}</span>
              </div>
              <div class="mt-2 flex items-center gap-2">
                <button type="button" onclick="resumeDraft('${d.id}')" class="min-h-[28px] px-2.5 rounded-lg bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 text-xs font-semibold text-slate-700 transition">${d.step===3||d.taskState?'查看任务':'继续编辑'}</button>
                <button type="button" onclick="deleteDraft('${d.id}')" class="min-h-[28px] px-2 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition">删除</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    function openSettingsModal() {
      closeAccountPopover();
      const body = document.getElementById('settings-modal-body');
      if (!body) return;
      body.innerHTML = `
        <div class="flex items-center justify-between gap-3 mb-5">
          <h3 class="text-lg font-bold text-slate-900">门店与偏好设置</h3>
          <button type="button" onclick="closeSettingsModal()" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition" aria-label="关闭设置">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="flex flex-col gap-4">
          <div>
            <label class="block text-sm font-semibold text-slate-800 mb-2" for="set-store-name">默认门店名称</label>
            <input id="set-store-name" type="text" value="${escapeHtml(state.settings.storeName)}" placeholder="如：学堂路转角咖啡" class="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 outline-none text-sm text-slate-900 transition" />
          </div>
          <div class="film-settings">
            ${[['season','人物服装',[['auto','跟随月份'],['summer','春夏装'],['autumn_winter','秋冬装']]],['shopType','门店场景',SHOP_TYPES]].map(([key,title,options])=>
              `<label>${title}<select id="set-${key}">${options.map(([id,text])=>`<option value="${id}" ${preferences[key]===id?'selected':''}>${text}</option>`).join('')}</select></label>`).join('')}
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-800 mb-2" for="set-voice">默认配音音色</label>
            <select id="set-voice" class="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 outline-none text-sm text-slate-900 transition">
              ${VOICE_STYLES.map(v => `<option value="${v.id}" ${state.settings.voiceStyle === v.id ? 'selected' : ''}>${v.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-800 mb-2" for="set-bgm">默认背景音乐 (BGM)</label>
            <select id="set-bgm" class="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 outline-none text-sm text-slate-900 transition">
              ${BGM_TRACKS.map(b => `<option value="${b.id}" ${state.settings.defaultBgm === b.id ? 'selected' : ''}>${b.name} · ${b.sub}</option>`).join('')}
            </select>
          </div>
          <div class="flex justify-end gap-2.5 mt-2">
            <button type="button" onclick="closeSettingsModal()" class="min-h-[40px] px-4 rounded-xl text-sm font-semibold text-slate-500 hover:bg-slate-100 transition">取消</button>
            <button type="button" onclick="saveSettings()" class="min-h-[40px] px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold active:scale-95 transition">保存偏好</button>
          </div>
        </div>
      `;
      const modal = document.getElementById('settings-modal');
      if(matchMedia('(max-width: 760px)').matches){
        const compare=document.createElement('div');compare.className='demo-note compare-mobile';
        showComparison(compare);
        body.lastElementChild.before(compare);
      }
      openDialog('settings-modal');
    }

    function openPresetPreview(presetId) {
      const item = getPreset(presetId);
      const rhythm = getRhythm(item.rhythmId);
      const bgm = getBgm(item.bgmId);
      const sampleDir = item.savedTemplate?{clips:item.savedTemplate.clips.map(clip=>({...clip,desc:clip.summary}))}:getInspiration(item);
      const body = document.getElementById('preset-preview-body');
      if (!body) return;

      body.innerHTML = `
        <div class="flex items-center justify-between gap-3 mb-5">
          <div class="flex items-center gap-2.5 flex-wrap">
            <h3 class="text-lg font-bold text-slate-900">${escapeHtml(item.name)} · ${item.savedTemplate?'成片模板':'成片结构参考'}</h3>
            <span class="px-2.5 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 text-xs font-semibold">${escapeHtml(rhythm.name)}</span>
          </div>
          <button type="button" onclick="closePresetPreviewModal()" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition" aria-label="关闭预览">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)] gap-6 items-start">
          <!-- 严格 9:16 预览手机帧 -->
          <div class="w-full max-w-[220px] mx-auto aspect-[9/16] rounded-3xl overflow-hidden relative bg-slate-900 shadow-xl">
            ${item.savedTemplate?`<video id="preset-template-video" src="${escapeHtml(item.savedTemplate.videoUrl)}" controls playsinline preload="metadata" class="w-full h-full object-cover" aria-label="${escapeHtml(item.name)}已保存成片"></video>`:renderCoverImg(item.poster, item.name, item.id)}
            ${item.savedTemplate?'':`<div class="absolute inset-0 bg-gradient-to-b from-slate-900/35 via-transparent to-slate-900/80 pointer-events-none"></div>`}
            <div class="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <span class="px-2 py-0.5 rounded-full bg-slate-900/60 backdrop-blur-md text-white text-[11px] font-semibold">♪ ${escapeHtml(bgm.name)}</span>
              <span class="num px-2 py-0.5 rounded-full bg-slate-900/50 text-white text-[11px] font-bold">15s</span>
            </div>
            <div class="absolute bottom-4 left-3 right-3 text-center ${item.savedTemplate?'hidden':''}">
              <span class="inline-block px-2.5 py-1 rounded-lg bg-slate-900/85 text-white text-xs font-semibold leading-snug">${escapeHtml(splitSubtitles(item.sampleVoiceover)[0])}</span>
            </div>
          </div>

          <div class="flex flex-col gap-3.5">
            <div>
              <div class="text-xs font-bold text-slate-500 mb-2">3 段分镜结构（${escapeHtml(rhythm.flow)}）</div>
              <div class="flex flex-col gap-2">
                ${sampleDir.clips.map(c => `
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div class="flex items-center justify-between text-xs font-bold text-slate-900">
                      <span>${escapeHtml(c.label)} · ${escapeHtml(c.role)}</span>
                      <span class="num text-slate-500 font-medium">${escapeHtml(c.timeRange)}</span>
                    </div>
                    <div class="text-xs text-slate-600 mt-1 leading-relaxed">${escapeHtml(c.desc)}</div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-[13px] text-[#1E3A8A] leading-relaxed">
              <strong>示例口播：</strong>${escapeHtml(item.sampleVoiceover)}
            </div>

            <div class="flex items-center justify-end gap-2.5 mt-1">
              ${item.savedTemplate?`<button type="button" onclick="openSavedTemplate('${item.savedTemplate.runId}')" class="min-h-[40px] px-3.5 rounded-xl text-xs font-semibold text-blue-600 hover:bg-blue-50 transition">打开成片</button>`:`<button type="button" onclick="closePresetPreviewModal()" class="min-h-[40px] px-3.5 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 transition">先看看别的</button>`}
              <button type="button" onclick="applyPresetParameters('${item.id}')" class="min-h-[42px] px-5 rounded-xl bg-gradient-to-br from-[#FF8A00] to-[#F97316] hover:from-[#FF991F] hover:to-[#EA580C] text-white text-sm font-bold shadow-md active:scale-95 transition">拍同款 →</button>
            </div>
          </div>
        </div>
      `;

      const modal = document.getElementById('preset-preview-modal');
      openDialog('preset-preview-modal');
    }

    function renderExportModal() {
      const body = document.getElementById('export-modal-content');
      if (!body) return;
      const activeBgm = getBgm(getBgmId(state.desiredBgm));
      const rhythm = getRhythm(state.rhythmId);
      const currentText = socialText();
      const platform=platformName(state.promoTab);
      const pending=state.creative.clips.flatMap((clip,i)=>clip.pendingVisualEdit?[i]:[]);

      body.innerHTML = `
        <div class="flex items-center justify-between gap-3 mb-5">
          <h3 class="text-[19px] font-bold text-slate-900">导出视频</h3>
          <button type="button" data-modal-action="close" onclick="closeExportModal()" class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition" aria-label="关闭导出浮层">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/></svg>
          </button>
        </div>

        ${pending.length?`<section class="export-warning" role="status">
          <strong>第 ${pending.map(i=>i+1).join('、')} 镜的画面修改尚未生效</strong>
          <p>当前视频仍使用原画面。可以直接下载完成版，或确认重拍后再导出。</p>
          <div class="task-actions">${pending.map(i=>`<button onclick="reviewReshoot(${i})" ${hasPendingMedia(state)?'disabled':''}>去重拍第 ${i+1} 镜</button>`).join('')}</div>
        </section>`:''}
        <div class="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-4 flex-wrap mb-5">
          <div>
            <div class="text-[15px] font-bold text-slate-900">${escapeHtml(state.productName)} · 15秒成片</div>
            <div class="num text-xs text-slate-600 mt-1">15秒 · 1080×1920 · 竖屏 MP4 · ${escapeHtml(rhythm.name)} · ♪ ${escapeHtml(activeBgm.name)}</div>
          </div>
          <button type="button" data-modal-action="download" onclick="downloadMp4()" class="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm active:scale-95 transition">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"/>
            </svg>
            <span>下载样片 MP4</span>
          </button>
        </div>

        <div class="flex items-center justify-between gap-3 mb-3 flex-wrap">
          <div class="inline-flex p-1 rounded-xl bg-slate-100">
            <button type="button" data-modal-action="xhs" aria-pressed="${state.promoTab==='xhs'}" onclick="switchSocialTab('xhs')" class="min-h-[34px] px-3.5 rounded-lg text-[13px] font-semibold transition ${state.promoTab === 'xhs' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}">小红书</button>
            <button type="button" data-modal-action="douyin" aria-pressed="${state.promoTab==='douyin'}" onclick="switchSocialTab('douyin')" class="min-h-[34px] px-3.5 rounded-lg text-[13px] font-semibold transition ${state.promoTab === 'douyin' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}">抖音</button>
          </div>
          <span id="social-scope" role="status" class="text-xs text-slate-600">${socialScope()}</span>
        </div>

        <div class="relative rounded-2xl overflow-hidden ${state.socialRefreshing ? 'is-shimmer' : ''}">
          <textarea data-modal-action="text" aria-label="${platform}发布文案" aria-describedby="social-scope" maxlength="4000" oninput="onSocialCopyEdit(this.value)" class="w-full min-h-[132px] p-4 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-blue-600 outline-none text-sm text-slate-900 leading-relaxed resize-y block transition">${escapeHtml(currentText)}</textarea>
        </div>

        <div class="mt-3 flex items-center justify-end gap-2.5 flex-wrap">
          <button type="button" data-modal-action="regenerate" onclick="regenerateSocialCopy()" ${state.socialRefreshing ? 'disabled' : ''} class="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-xl bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 text-xs font-semibold text-slate-700 active:scale-95 transition">
            <svg class="w-3.5 h-3.5 ${state.socialRefreshing ? 'animate-spin' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/>
            </svg>
            <span>${state.socialRefreshing ? '正在写'+platformName(state.socialRefreshing)+'版…' : '另写'+platform+'版'}</span>
          </button>
          <button type="button" data-modal-action="copy" onclick="copySocialCopy()" class="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-xl text-xs font-semibold active:scale-95 transition ${state.copySuccess ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 text-slate-700'}">
            ${state.copySuccess ? '✓ 已复制' : '复制文案'}
          </button>
        </div>

        <p class="task-note">切换平台不会自动改写。编辑和另写只影响所选平台，复制后需自行发布。</p>
        <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
          <div class="inline-flex items-center gap-2 text-[13px] font-medium text-slate-500 select-none">
            ${renderAutoSaveMarkup(state.autoSaveStatus, 'export')}
          </div>
          <button type="button" onclick="startNewVideo()" class="min-h-[36px] px-3 rounded-xl text-[13.5px] font-bold text-slate-900 hover:bg-slate-100 active:scale-95 transition">
            再拍一杯 →
          </button>
        </div>
      `;
    }

    function toggleAccountPopover(e) {
      e.stopPropagation();
      state.accountOpen = !state.accountOpen;
      const pop = document.getElementById('account-popover');
      if (pop) pop.classList.toggle('is-open', state.accountOpen);
    }

    function closeAccountPopover() {
      state.accountOpen = false;
      const pop = document.getElementById('account-popover');
      if (pop) pop.classList.remove('is-open');
    }

    function splitSubtitles(voiceover) {
      const raw = (voiceover || '').trim();
      if (!raw) return ['', '', ''];
      const parts = raw.split(/[！？。!?.]+/).map(s => s.trim()).filter(Boolean);
      const stripTail = s => s.replace(/[，,、；;。.]$/g, '');
      if (parts.length >= 3) {
        return [stripTail(parts[0]), stripTail(parts[1]), stripTail(parts.slice(2).join(' '))];
      }
      const len = Math.ceil(raw.length / 3);
      return [stripTail(raw.slice(0, len)), stripTail(raw.slice(len, len * 2)), stripTail(raw.slice(len * 2))];
    }

    function loadSettings(){
      const defaults={season:'auto',shopType:'general',storeName:'',voiceStyle:'friendly',defaultBgm:'guitar',voiceDefaultsVersion:3};
      try{
        const saved=JSON.parse(localStorage.getItem('xd_preview_v1_settings_v5')||'{}');
        const next={...defaults,...saved};next.shopType=normalizeShopType(next.shopType);if(next.storeName==='校园小店'&&!saved.confirmedShop)next.storeName='';
        if(saved.voiceDefaultsVersion!==3){next.voiceStyle=voicePresetId(saved.voiceStyle);next.voiceDefaultsVersion=3;localStorage.setItem('xd_preview_v1_settings_v5',JSON.stringify(next))}
        if(!VOICE_STYLES.some(voice=>voice.id===next.voiceStyle))next.voiceStyle='friendly';
        return next;
      }catch{return defaults}
    }
    function getRhythm(id,project=state){const list=project.step&&project.briefVersion===2?STILL_TEMPLATES:RHYTHM_TEMPLATES;const match=list.find(item=>item.id===id)||list[0];
      if(id==='festive'&&(project.temperature==='cold'||/冰|冷萃|冷泡|iced|cold/i.test(project.productName||'')))
        return {...match,roles:['节日开场','串灯与水珠','人物小啜']};
      return match}

    function getBgm(value){return findBgm(value)||BGM_TRACKS[1]}

    function getBgmId(value){return findBgm(value)?.id||'guitar'}

    function getPreset(id){return PRESET_VIDEOS.find(item=>item.id===id)||PRESET_VIDEOS[1]||{id:'',name:'商品',poster:'assets/scenes/campus.jpg',tags:[]}}

    function attachViewState(project){
      Object.defineProperties(project,{
        allTags:{get:()=>[...new Set([...(project.suggestedTags||[]),...inferSmartTags(project.productName),...ALL_TAGS,...project.customTags,...project.tags])]},
        isSmartMatched:{get:()=>project.isSmartInferred},
        uploadedImageUrl:{get:()=>project.productImageUrl},
        selectedPresetId:{get:()=>PRODUCTS.find(item=>presetImageUrl(item)===project.productImageUrl||(item.legacyImageUrl&&item.legacyImageUrl===project.productImageUrl))?.id||null},
        isRefreshingDir:{get:()=>project.isGeneratingCreative},
        isRefreshingVoiceover:{get:()=>project.voiceRefreshing},
        voiceoverText:{get:()=>project.step===2?project.creative?.voiceover||'':project.voiceoverDraft},
        openTweakIdx:{get:()=>project.openTweakIndex},
        regeneratingMap:{get:()=>({...project.regeneratingSet,...project.undoingSet})},
        drafts:{get:()=>loadDrafts().map(d=>({...d,step:d.targetStep,rhythmId:d.rhythmId||'pain-point',presetId:d.presetId||findProduct(d.productName)?.id}))},
        completedCount:{get:()=>loadDrafts().filter(d=>d.targetStep===4).length},
        settings:{get:()=>preferences}
      });
      return project;
    }

    function getCurrentDirection(){
      const rhythm=getRhythm(state.rhythmId),creative=state.creative;
      return {...creative,clips:(creative?.clips||[]).map((shot,index)=>({...shot,index,desc:shot.summary || '画面摘要待确认',role:state.briefVersion===3?rhythm.roles[index]:shot.stage_title || rhythm.roles[index],type:rhythm.sceneTypes[index]}))};
    }

    function countVoiceoverStats(text){const chars=voiceLength(text||'');const sec=Math.ceil(chars/3.3*10)/10;return {chars,sec,isOver:sec>15}}

    function getProductImgHtml(){return state.productImageUrl?renderCoverImg(state.productImageUrl,state.productName,'product'):''}

    function revealFrame(video){
      if(video.closest('.gen-card')?.dataset.genStatus==='done' && !video.classList.contains('revealed')){
        video.classList.add('revealed');
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(()=>{});
      }
    }
    function shotFrame(index){
      const src=state.clips[index]?.videoUrl || pendingShotUrl(index);
      const photo=state.productImageUrl ? getProductImgHtml() : '';
      return photo+(src ? `<video class="shot-frame" poster="${demoBoard(index).images[0]}" src="${escapeHtml(src)}" muted playsinline preload="auto" aria-label="镜头 ${index+1} 预览"
        onloadeddata="revealFrame(this)" onclick="if(this.classList.contains('revealed'))this.paused?this.play():this.pause()"></video>` : '');
    }
    function getShotVisualHtml(clip){
      const index=clip.index??Number(String(clip.id).split('-').pop());
      if(state.clips[index]?.videoUrl)return `<video src="${escapeHtml(state.clips[index].videoUrl)}" class="img-cover-strict" ${state.step===3?'controls':''} muted playsinline preload="metadata" aria-label="镜头 ${index+1} 素材"></video>`;
      if(index===getRhythm(state.rhythmId).productShotIndex&&state.productImageUrl)return getProductImgHtml();
      return renderCoverImg('assets/scenes/'+(clip.type==='detail'?'detail':clip.type==='cheers'?'cheers':'campus')+'.jpg','视觉参考','scene');
    }

    function getGenStatusHeadline(){
      if(!state.isGeneratingVideo)return state.genMessage||'任务进度待确认';
      if(state.clips.every(Boolean))return state.genProgress>=85?'正在合成配乐、字幕和画面':'正在制作配音和字幕';
      if(state.genStatuses.includes('filming'))return '正在生成画面';
      if(state.genStatuses.includes('queued'))return '镜头正在排队';
      return '正在确认镜头进度';
    }

    function syncDraftBadge(){
      const label=document.getElementById('draft-save-status');
      if(label)label.textContent=state.autoSaveStatus==='error'?'未保存，请检查浏览器存储':state.autoSaveStatus==='syncing'?'正在保存…':!state.draftStarted?'填写后自动保存':(state.pendingPromo!=null||state.pendingCard)?'草稿已保存 · 信息尚未应用':'已保存到本浏览器';
      const count=loadDrafts().length;
      document.querySelectorAll('[data-draft-count]').forEach(item=>{item.textContent=count;item.hidden=!count});
      const status=document.getElementById('step4-autosave-status');
      if(status)status.innerHTML=state.autoSaveStatus==='error'?'草稿未保存，请检查浏览器存储':renderAutoSaveMarkup(state.autoSaveStatus,'step4');
    }

    function saveSettings(){
      const next={season:document.getElementById('set-season').value,shopType:normalizeShopType(document.getElementById('set-shopType').value),voiceDefaultsVersion:3,storeName:document.getElementById('set-store-name').value.trim().slice(0,100),confirmedShop:true,voiceStyle:document.getElementById('set-voice').value,defaultBgm:document.getElementById('set-bgm').value};
      try{localStorage.setItem('xd_preview_v1_settings_v5',JSON.stringify(next));preferences=next;closeSettingsModal();renderHeader();showToast('偏好设置已保存，下次创作生效')}catch{showToast('偏好未能保存，请检查浏览器存储')}
    }

    function applyPresetParameters(id){
      const item=getPreset(id);closeAllOverlays();enterWithProduct(state.heroInput||'',item.rhythmId,!state.heroInput);state.rhythmId=item.rhythmId;applyRhythmAudioDefaults();state.desiredBgm=state.player.bgm=getBgm(item.bgmId).name;saveCurrentDraftSilently();render();
    }

    function pickStep1Preset(id){chooseProductImage(id)}

    function handleFileUpload(event){handleImageUpload(event)}

    function handleFileDrop(event){handleImageDrop(event)}

    function selectRhythmInStep1(id){state.rhythmId=getRhythm(id).id;applyRhythmAudioDefaults();invalidateBrief();render()}

    function canChangeTemplate(){
      if(state.step!==2||!state.creative||state.deleted||state.taskState||state.isGeneratingCreative)return false;
      if(state.isGeneratingVideo||boardsBusy()||hasPendingMedia(state)){
        showToast('当前修改完成后就能切换模板');return false;
      }
      if(state.autoSaveStatus==='error'){
        showToast('原稿还没保存，请先检查浏览器存储空间');return false;
      }
      return true;
    }
    function festivalOptions(busy){
      const cold=/冰|冷萃|冷泡|iced|cold/i.test(state.productName);
      const list=FestivalCalendar.choices(state.shopType);
      if(!list.includes(state.festival))list.unshift(state.festival);
      return `<div class="season-editor" id="festival-options">
        <label>节日 / 活动<select name="festival" ${busy?'disabled':''} onchange="changeFestival(this)">
          ${list.map(f=>`<option value="${escapeHtml(f)}" ${state.festival===f?'selected':''}>${escapeHtml(festivalName(f))}</option>`).join('')}</select></label>
        <button type="button" class="custom-event" onclick="customFestival()" ${busy?'disabled':''}>${FestivalCalendar.known(state.festival)?'＋ 自定义':'编辑活动'}</button>
        <label>饮品温度<select name="temperature" ${busy?'disabled':''} onchange="changeFestival(this)">
          ${[['auto','自动识别'],['hot','热饮'],['cold','冰饮']].map(([v,text])=>`<option value="${v}" ${v===state.temperature?'selected':''} ${cold&&v==='hot'?'disabled':''}>${text}</option>`).join('')}</select></label>
        <small>调整后更新画面和口播</small>
      </div>`;
    }
    function changeFestival(input){
      const settings=input.name==='festival'?FestivalCalendar.pick(state.shopType,input.value):{temperature:input.value};
      input.value=state[input.name];
      return switchRhythmInStep2('festive',settings);
    }
    async function switchRhythmInStep2(id,settings=null){
      if(!canChangeTemplate()||!RHYTHM_TEMPLATES.some(t=>t.id===id))return;
      if(state.briefVersion===3&&id===state.rhythmId&&!settings)return;
      const next=copyBrief(state);
      Object.assign(next,settings,{briefVersion:3,rhythmId:id,step:2});
      if(id==='festive'){
        if(!next.festival)Object.assign(next,FestivalCalendar.pick(next.shopType));
        if(next.temperature==='hot'&&/冰|冷萃|冷泡|iced|cold/i.test(next.productName))next.temperature='auto';
      }
      applyRhythmAudioDefaults(next);
      return requestCreative(false,next);
    }
    function undoTemplate(){
      const prior=previousTemplate.get(state);
      if(!prior||prior.deleted||!canChangeTemplate())return;
      previousTemplate.delete(state);
      const untouched=untouchedSwitches.has(prior);
      state=prior;
      saveCurrentDraftSilently();
      if(untouched)untouchedSwitches.add(prior);
      render();
      document.querySelector('[data-rhythm][aria-pressed=true]')?.focus({preventScroll:true});
    }
    function switchCreativeDirection(){if(canChangeTemplate())return refreshCreative()}

    function shootingSummary(){
      const reuse=state.clips.filter(Boolean).length;
      const waiting=state.clipJobIds.filter((id,i)=>id&&!state.clips[i]).length;
      const source=!state.productImageUrl?'仅用文字':state.selectedPresetId?'示例商品图':state.imagePolish?.status==='ready'&&!state.imagePolish.isMock?'AI 润色图':state.imageSource==='upload'?'上传实拍图':'原片参考图';
      return `本次拍摄 · ${boardPlanLabel(state,source)} · 新拍 ${3-reuse-waiting} 镜 · 复用 ${reuse} 镜${waiting?' · 查询已有任务 '+waiting+' 镜':''}`;
    }
    async function startGeneration(){
      if(state.voiceRefreshing)return;
      if(document.querySelector('.line-editor'))return showToast('请先保存或取消正在修改的台词');
      if(state.briefVersion===3){
        const issue=endingIssue(pendingDetails());
        if(issue){
          openEndingEditor();
          return showToast(issue);
        }
        if(!await endingFits())return;
        if(state.pendingCard||state.pendingPromo!=null)return updatePromo(state);
        rememberStore(state);
      }
      if(state.imageQuality?.status==='reject'&&state.imageSource==='upload'){
        goToStep(1);return showToast('未识别到饮品，请更换商品图后再开拍');
      }
      if(boardsBusy())return showToast('正在生成效果图，完成后即可开拍');
      const start=()=>{
        if(state.step!==2||imageQualityProblem(state))return;
        creativeHistory.delete(state);previousTemplate.delete(state);return startVideoGeneration();
      };
      if(confirmBoardPlan(start))return;
      if(!state.selectedPresetId || state.clips.every(Boolean))return start();
      const dialog=recoveryDialog('确认本次商品图',`
        <img class="mx-auto w-32 rounded-xl" alt="将使用的示例图" src="${escapeHtml(state.productImageUrl)}">
        <p>${escapeHtml(state.productName)} · 这是示例图，生成画面可能与实物不同。</p>
        <footer><button>换实拍</button><button>改用文字</button><button class="primary">确认用示例</button></footer>`);
      const [replace,text,accept]=dialog.querySelectorAll('footer button');
      replace.onclick=()=>{dialog.close();goToStep(1);document.getElementById('product-image-section')?.scrollIntoView({block:'center'})};
      text.onclick=()=>{dialog.close();goToStep(1);clearProductImage();showToast('已移除示例图，请按文字重新生成分镜')};
      accept.onclick=()=>{dialog.close();start()};
    }

    function taskExplanation(){
      if(state.taskState==='unknown')return '暂时无法确认云端进度。先查询原任务，不会重复提交镜头。';
      if(state.taskState==='missing')return '未找到原任务记录。重新提交可能重复计费，请核对后再决定。';
      if(state.taskState==='failed')return '已完成的镜头会保留。只补未完成的镜头，新生成可能消耗额度。';
      if(state.taskState==='finish')return state.composeJobId?'合成进度暂时未知。先查询原任务，不重拍。':'三个镜头都已保存，继续处理配音或合成，不重拍。';
      if(state.taskState==='paused'&&state.clips.every(Boolean))return state.composeJobId||state.composeSubmission
        ?'已停止等待，继续时将恢复演示。'
        :'已停止等待。画面已保存，继续时只处理配音和合成。';
      if(state.taskState==='paused')return '已停止等待。演示版保留已完成的镜头，继续时只补剩余部分。';
      const saved=state.autoSaveStatus==='error'?'草稿未保存，请勿关闭页面。':state.autoSaveStatus==='syncing'?'正在保存进度。':'可在草稿箱查看任务。';
      return saved+'回首页会继续处理，请保持本页打开。演示版仅加载本地样片，不计费。';
    }
    function taskAction(){
      if(state.clips.every(Boolean))return state.composeJobId||state.composeSubmission?'查询合成任务':'继续制作成片';
      if(state.taskState==='missing')return '确认重新提交';
      if(state.taskState==='failed')return '补拍未完成的 '+state.clips.filter(c=>!c).length+' 镜';
      return '继续演示';
    }
    function taskPanel(){
      const rows=getCurrentDirection().clips.map((clip,i)=>`
        <li><strong>镜头 ${i+1} · ${state.clips[i]?'已完成':state.genStatuses[i]==='failed'?'未完成':'待查询'}</strong>
        <p>${escapeHtml(clip.desc)}</p></li>`).join('');
      return `<section class="task-panel"><h2>${escapeHtml(state.productName)} · 已完成 ${state.clips.filter(Boolean).length} / 3 镜</h2>
        <p class="task-note">${escapeHtml(taskExplanation())}</p>
        <ol aria-label="原任务分镜">${rows}</ol>
        <div class="task-actions"><button class="primary" onclick="continueTask()">${taskAction()}</button>
        <button onclick="editTaskCopy()">另存分镜修改</button></div></section>`;
    }
    function continueTask(){
      if(state.isGeneratingVideo)return;
      if(state.taskState==='missing'&&!confirm('原记录未找到，重新提交未完成镜头可能重复计费。仍要继续吗？'))return;
      const query=Boolean(state.clipBatchId)&&!['failed','missing'].includes(state.taskState);
      return startVideoGeneration(query);
    }
    function editTaskCopy(step=2){
      if(state.autoSaveStatus==='error')return showToast('原任务还未保存，请先检查浏览器存储');
      if(!confirm('原任务保留在草稿箱。副本会沿用已完成镜头，未完成的镜头会重新加载样片。'))return;
      const source=state;
      const copy=createInitialState();
      for(const key of ['briefVersion','endModes','endLayout','endLabel','showOffer','endLift','season','shopType','festival','festivalDate','festivalYear','temperature','productName','tags','customTags','nameEdited','tagsEdited','storeName','price','pickup','scene','occasion','storePromo','alternatePromo','productKind','rhythmId','voiceStyle','desiredBgm','productImageUrl','imageSource','imageCropCenter','imageCropSource','imageQuality','creative','voiceoverDraft','clips'])
        copy[key]=structuredClone(source[key]);
      copy.shopType=normalizeShopType(source.shopType);
      copy.player.bgm=source.player.bgm;
      copy.step=step;copy.maxStep=2;
      state=copy;
      saveCurrentDraftSilently();
      render();
    }
    function cancelGeneration(){
      if(state.isGeneratingVideo){
        state.taskState='paused';
        state.generation?.abort();
        state.generation=null;
        state.isGeneratingVideo=false;
      }
      state.step=2;
      state.maxStep=2;
      saveCurrentDraftSilently();
      render();
      window.scrollTo({top:0});
    }

    function updateClipDesc(index,value){updateShotField(index,'sceneDesc',value)}

    function splitVoiceActs(text, durations = directorTimeline(state).map(act=>act.duration)){
      const points=[0,...Array.from(text.matchAll(/[，。！？；,!?.;]/g),match=>match.index+1),text.length].filter((value,index,array)=>array.indexOf(value)===index);
      let best=null,score=Infinity;
      for(const a of points)for(const b of points){if(a<=0||b<=a||b>=text.length)continue;const sizes=[a,b-a,text.length-b];const cost=sizes.reduce((sum,size,index)=>sum+(size-text.length*durations[index]/15)**2,0);if(cost<score){score=cost;best=[text.slice(0,a),text.slice(a,b),text.slice(b)]}}
      if(best)return best;if(text.length<3)return null;const size=Math.ceil(text.length/3);return [text.slice(0,size),text.slice(size,size*2),text.slice(size*2)].every(Boolean)?[text.slice(0,size),text.slice(size,size*2),text.slice(size*2)]:null;
    }

    function voiceActsFor(project,text){return project.creative?.voiceoverActs?.join('')===text?project.creative.voiceoverActs:splitVoiceActs(text,directorTimeline(project).map(act=>act.duration))}

    const TALK_ANGLES=[
      ['fun','有趣一点','M4 13a8 8 0 1 0 16 0 8 8 0 1 0-16 0M9 11h.1M14 11h2M9 15q3 4 6 0'],
      ['relatable','更有共鸣','M12 20 4 12C-1 6 7 1 12 7c5-6 13-1 8 5z'],
      ['recommend','自然推荐','M4 8h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 9h1a3 3 0 0 1 0 6h-1M8 3v2m5-2v2'],
      ['story','有故事感','M12 6Q7 3 3 5v14q4-2 9 1 5-3 9-1V5q-4-2-9 1v14']
    ];
    function talkIcon(path){
      return `<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
    }
    function takeText(p){return p.step===4?p.voiceoverDraft:p.creative.voiceover}
    function currentTake(p){
      const text=takeText(p);
      return {text,acts:voiceActsFor(p,text),angle:p.creative.talkAngle||'auto'};
    }
    function placeTalkMenu(menu){
      if(!menu.matches(':popover-open'))return;
      const button=menu.previousElementSibling;
      const position=()=>{
        const r=button.getBoundingClientRect(),h=menu.offsetHeight;
        const below=r.bottom+6;
        const y=below+h>innerHeight-8&&r.top>h+12?r.top-h-6:below;
        menu.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';
        menu.style.left=Math.max(8,Math.min(innerWidth-8,r.right)-menu.offsetWidth)+'px';
      };
      position();
      const control=new AbortController();
      for(const event of ['scroll','resize'])window.addEventListener(event,position,{signal:control.signal});
      menu.addEventListener('beforetoggle',()=>control.abort(),{once:true});
    }
    function pickTalk(button){
      button.closest('[popover]').hidePopover();
      if(button.id==='step2-voiceover')return openNarrationEditor();
      if(button.dataset.angle!=='custom')return regenerateVoiceoverOnly(button.dataset.angle);
      const owner=state;
      const d=boardDialog(`<form class="brief-dialog"><h3>自定义口播</h3>
        <label>希望怎么说？<textarea id="voice-request" required maxlength="160" autofocus placeholder="比如，像跟朋友聊天，简短一点。"></textarea></label>
        <p>演示版按关键词匹配本地示例，支持简短、聊天、趣味、共鸣、推荐和故事。正式版可自由描述要求。</p>
        <footer><button type="button" onclick="this.closest('dialog').close()">取消</button><button class="brief-primary">按要求改写</button></footer></form>`);
      d.setAttribute('aria-label','自定义口播');
      const field=d.querySelector('textarea');
      d.querySelector('form').onsubmit=e=>{
        e.preventDefault();
        const text=field.value.trim();
        if(!text){field.value='';field.reportValidity();return}
        d.close();
        if(state===owner)regenerateVoiceoverOnly('custom',text);
      };
    }
    function talkMenu(lock,angle){
      const options=[['auto','自由发挥','M3 12h18M15 6l6 6-6 6'],...TALK_ANGLES,['custom','自定义要求','M4 6h16M4 12h12M4 18h8']];
      return `<button class="talk-more" type="button" aria-label="更多口播选项" popovertarget="talk-menu" ${lock}>${talkIcon('M6 9l6 6 6-6')}</button>
        <div id="talk-menu" popover="auto" ontoggle="placeTalkMenu(this)" role="group" aria-label="口播改写方式">
          ${state.briefVersion===3?options.map(([id,label,path])=>`<button type="button" data-angle="${id}" onclick="pickTalk(this)" ${angle===id?'aria-current="true"':''}>${talkIcon(path)}${label}</button>`).join(''):''}
          <button type="button" id="step2-voiceover" aria-haspopup="dialog" onclick="pickTalk(this)">${talkIcon('M4 16 16 4l4 4L8 20l-5 1zM14 6l4 4')}手动修改整段</button>
        </div>`;
    }
    function talkControls(){
      const {takeHistory=[],takeCursor=0,talkAngle}=state.creative;
      const busy=state.voiceRefreshing||state.voiceUpdating||state.isGeneratingCreative;
      const lock=busy?'disabled':'';
      const angle=state.pendingAngle||talkAngle;
      const versions=takeHistory.length>1;
      const hint=state.voiceRefreshing?'正在换个说法，保留原分镜…':
        state.step===4&&voiceIsDirty()?'演示版仅更新文案，样片原声不变':
        '只换台词，保留三个镜头 · 样片原声不变';
      return `<div class="talk-controls" aria-busy="${!!state.voiceRefreshing}">
        <div class="talk-top">
          <h3>整片口播</h3>
          <span class="talk-hint" role="status">${hint}</span>
          <div class="talk-split"><button class="talk-change" data-voice-regenerate type="button" onclick="regenerateVoiceoverOnly()" ${lock}>
            ${talkIcon('M20 4v6h-6M4 20v-6h6M5 9a8 8 0 0 1 15 1M4 14a8 8 0 0 0 15 1')}<span>${state.voiceRefreshing?'改写中…':'换个说法'}</span>
          </button>${talkMenu(lock,angle)}</div>
        </div>
        <div class="talk-tools">
          ${versions?`<div class="take-nav">
            <button type="button" data-take="-1" onclick="moveTake(-1)" ${takeCursor>0?lock:'disabled'}>${talkIcon('M15 5l-7 7 7 7')}上一版</button>
            <span aria-live="polite" class="num">${takeCursor+1} / ${takeHistory.length}</span>
            <button type="button" data-take="1" onclick="moveTake(1)" ${takeCursor<takeHistory.length-1?lock:'disabled'}>下一版${talkIcon('M9 5l7 7-7 7')}</button>
          </div>`:''}
        </div>
      </div>`;
    }

    const UNCONFIRMED_PROMO_PATTERN = /半价|\d+(?:\.\d+)?折|折扣|优惠|特价|活动价|买一送一|买二赠一|满\d+减\d+|满\d+赠|免费|第二杯|今天开卖|今日特价|限时|立减\d+|买[^，。！？；、]{0,4}赠/g;
    function unconfirmedPromoClaims(text, project = state){
      const promo = String(project?.storePromo || '').trim();
      const claims = String(text || '').match(UNCONFIRMED_PROMO_PATTERN) || [];
      return [...new Set(claims.filter(claim => !promo.includes(claim)))];
    }
    function promoClaimWarning(text, project = state){
      const missing = unconfirmedPromoClaims(text, project);
      return missing.length ? `口播包含未填写的活动信息：${missing.join('、')}，请修改后再合成。` : '';
    }
    function syncTalk(){
      const slot=document.querySelector('.talk-controls');
      if(!slot||!state.creative)return;
      const menu=slot.querySelector('#talk-menu');
      if(menu?.hidePopover)menu.hidePopover();
      slot.outerHTML=talkControls();
      const shoot=document.querySelector('[data-start-shoot]');
      if(shoot)shoot.disabled=state.isGeneratingCreative||state.voiceRefreshing;
    }
    function rememberTake(before,after){
      const c=state.creative;
      // Keep other branches accessible, but Undo must always return to the text just seen.
      const older=(c.takeHistory||[]).filter(t=>t.text!==before.text&&t.text!==after.text);
      c.takeHistory=[...older,before,after].slice(-16);
      c.takeCursor=c.takeHistory.length-1;
      c.talkAngle=after.angle;
    }
    function applyTake(take){
      stopTalkPreview();
      const warning = promoClaimWarning(take.text, state);
      if(warning){
        state.voiceMessage = warning;
        notifyProject(state, warning);
        syncVoiceCard();
        return false;
      }
      state.creative.voiceoverActs=take.acts;
      state.creative.talkAngle=take.angle;
      state.voiceMessage='';
      editVoiceover(take.text);
      syncTalk();
    }
    function moveTake(delta){
      if(state.voiceRefreshing||state.voiceUpdating||state.isGeneratingCreative)return;
      if(document.querySelector('.line-editor'))return showToast('请先保存或取消正在修改的台词');
      const c=state.creative,next=c.takeCursor+delta;
      if(!c.takeHistory?.[next])return;
      const previous=c.takeCursor;
      c.takeCursor=next;
      if(applyTake(c.takeHistory[next])===false){c.takeCursor=previous;return}
      document.querySelector('[data-take="'+delta+'"]:enabled')?.focus({preventScroll:true});
    }
    let talkPreview=null;
    function stopTalkPreview(){
      if(!talkPreview)return;
      talkPreview=null;
      window.speechSynthesis.cancel();
      const btn=document.querySelector('[data-talk-listen]');
      if(btn)btn.textContent='试听口播';
    }
    function previewTalk(button){
      if(talkPreview)return stopTalkPreview();
      if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return showToast('当前浏览器不支持朗读');
      const utterance=new SpeechSynthesisUtterance(takeText(state));
      utterance.lang='zh-CN';
      utterance.onend=utterance.onerror=e=>{
        if(talkPreview!==utterance)return;
        talkPreview=null;
        button.textContent='试听口播';
        if(e.type==='error')showToast('系统朗读暂不可用，请检查中文语音设置');
      };
      talkPreview=utterance;
      button.textContent='停止试听';
      window.speechSynthesis.speak(utterance);
    }
    async function regenerateVoiceoverOnly(angle='auto',voiceRequest=''){
      const editing=document.querySelector('.line-editor textarea');
      if(editing){editing.focus();showToast('请先保存或取消正在修改的台词');return}
      const project=state,creative=project.creative,step=project.step;
      if(!creative||![2,4].includes(step)||project.voiceRefreshing||project.voiceUpdating||project.isGeneratingCreative)return;
      stopTalkPreview();
      const before=currentTake(project),revision=project.briefRevision;
      const recentVoices=[...new Set([before.text,...(creative.takeHistory||[]).map(t=>t.text).reverse()])].slice(0,8);
      const current=()=>state===project&&project.step===step&&creative===project.creative&&project.briefRevision===revision&&takeText(project)===before.text;
      project.voiceMessage='';project.pendingAngle=angle;project.voiceRefreshing=true;
      syncTalk();syncVoiceCard(project);
      try{
        const result=await demoData('/voiceover',{...creativeParams(project),voiceAngle:angle,recentVoices,...(angle==='custom'?{voiceRequest}:{}),
          creativeTitle:creative.title,summary:creative.summary,clips:creative.clips.map(clip=>({sceneDesc:clip.sceneDesc}))});
        if(!current())return;
        const acts=result.voiceoverActs,text=result.voiceover?.trim();
        if(!text||acts?.length!==3||acts.join('')!==text||text===before.text||(!result.recycled&&recentVoices.includes(text))){
          notifyProject(project,'这一版和之前太像了，保留原稿。试试另一个方向');return;
        }
        const warning = promoClaimWarning(text, project);
        if(warning){
          project.voiceMessage = warning;
          notifyProject(project, warning);
          return;
        }
        const after={text,acts,angle:result.voiceAngle||angle};
        rememberTake(before,after);
        applyTake(after);
        if(result.recycled)notifyProject(project,'这个方向的预设已看完，正在循环展示');
        else if(angle==='custom')notifyProject(project,'已匹配本地示例，样片原声不变');
      }catch(error){if(current())notifyProject(project,error.message||'改写失败，已保留原稿')}
      finally{
        project.voiceRefreshing=false;project.pendingAngle=null;
        if(state===project&&project.step===step){
          syncTalk();syncVoiceCard(project);
          const selector=angle==='auto'?'[data-voice-regenerate]':'.talk-more';
          document.querySelector(selector)?.focus({preventScroll:true});
        }
      }
    }

    function syncSellingTags(){
      const slot=document.getElementById('selling-tag-group');if(!slot)return;const template=document.createElement('template');template.innerHTML=renderStep1();slot.replaceWith(template.content.querySelector('#selling-tag-group'));
    }

    function syncVoiceStats(){
      syncDirectorNarration();
      const text=state.step===2?state.creative.voiceover:state.voiceoverDraft,stats=countVoiceoverStats(text);
      const counter=document.getElementById(state.step===2?'step2-vo-counter':'step4-vo-counter');if(counter){counter.textContent=`${stats.chars}字 · 约${stats.sec}秒${stats.isOver?' · 略超 15 秒':''}`;counter.classList.toggle('text-[#D97706]',stats.isOver);counter.classList.toggle('text-emerald-600',!stats.isOver)}
    }

    function renderVoiceoverUpdateBtn(){return renderVoiceButton()}

    function syncEqualizers(){document.querySelectorAll('.equalizer').forEach(item=>item.classList.toggle('is-playing',state.player.isPlaying))}

    function toggleShotDrawer(index){toggleTweakDrawer(index)}

    function toggleTweakOption(option){toggleTweakChip(option)}

    function undoRegenerateShot(index){return undoShotRegenerate(index)}

    function syncBgmCards(){
      const slot=document.getElementById('bgm-card-grid');if(!slot)return;const template=document.createElement('template');template.innerHTML=renderStep4();slot.replaceWith(template.content.querySelector('#bgm-card-grid'));syncEqualizers();
    }

    function getInspiration(item){const rhythm=getRhythm(item.rhythmId);return {clips:rhythm.roles.map((role,index)=>({label:'镜头 '+(index+1),role,timeRange:`${rhythm.durations.slice(0,index).reduce((a,b)=>a+b,0)}–${rhythm.durations.slice(0,index+1).reduce((a,b)=>a+b,0)}s`,desc:index===rhythm.productShotIndex?item.description+'，缓慢微距推近，温暖窗光下呈现杯壁水珠与层次。':'同一时段的校园小店场景，柔和手持跟拍，记录自然动作。'}))}}

    function openDialog(id){
      const modal=document.getElementById(id);if(!modal)return;overlayFocus.set(id,document.activeElement);document.querySelectorAll('[role=dialog]').forEach(item=>{if(item!==modal){item.classList.remove('is-open');item.inert=true}});modal.inert=false;modal.classList.add('is-open');document.getElementById('app-shell').inert=true;document.getElementById('app-header').inert=true;modal.querySelector('button,input,select,textarea')?.focus({preventScroll:true});
    }

    function closeDialog(id){const modal=document.getElementById(id);if(!modal?.classList.contains('is-open'))return;if(id==='preset-preview-modal')document.getElementById('preset-template-video')?.pause();modal.classList.remove('is-open');modal.inert=true;document.getElementById('app-shell').inert=false;document.getElementById('app-header').inert=false;overlayFocus.get(id)?.focus({preventScroll:true})}

    function closeAllOverlays(){document.querySelectorAll('[role=dialog]').forEach(modal=>closeDialog(modal.id));closeAccountPopover()}

    function openDraftsDrawer(){closeAccountPopover();renderDraftsList();openDialog('drafts-drawer')}

    function closeDraftsDrawer(){closeDialog('drafts-drawer')}

    function closeSettingsModal(){closeDialog('settings-modal')}

    function closePresetPreviewModal(){document.getElementById('preset-template-video')?.pause();closeDialog('preset-preview-modal')}

    async function resumeDraft(id){closeDraftsDrawer();await openRecentProject(id)}

    function deleteDraft(id){
      const drafts=loadDrafts(),removed=drafts.find(item=>item.id===id);if(!removed||!confirm(removed.taskState?'删除将丢失任务入口，本地演示记录无法恢复。确认删除草稿和历史版本？':'删除这份草稿及其历史版本？此操作无法撤销。'))return;
      try{localStorage.setItem(DRAFT_STORAGE_KEY,JSON.stringify(drafts.filter(item=>item.id!==id)));if(liveProjects.has(id))liveProjects.get(id).deleted=true;liveProjects.delete(id);DraftStore.remove(id).catch(()=>showToast('部分本地素材未能清理'));renderDraftsList();renderHeader();showToast('草稿已移出草稿箱')}catch{showToast('草稿箱暂时无法更新')}
    }

    function platformName(tab){return tab==='xhs'?'小红书':'抖音'}
    function socialScope(){
      const name=platformName(state.promoTab);
      if(state.socialEdits[state.promoTab]!==undefined)return name+'独立版 · 仅此平台';
      return state.publishCopy?'沿用通用文案 · 修改仅限'+name:name+'初稿 · 仅此平台';
    }
    function switchSocialTab(tab){state.promoTab=tab;state.copySuccess=false;renderExportModalContent()}

    function socialText(project=state,tab=project.promoTab){
      if (project.socialEdits?.[tab] !== undefined) return project.socialEdits[tab];
      if(project.publishCopy)return publishCopyText(project);
      const copy = project.creative.socialCopy[tab];
      const supplied = (copy.body + ' ' + (copy.tags || '')).match(/#[\p{L}\p{N}_]+/gu) || [];
      const product = '#' + project.productName.replace(/[^\p{L}\p{N}_]/gu,'');
      const kind = /咖啡|拿铁|美式/.test(project.productName) ? '#咖啡日常' : '#茶饮日常';
      const tags = [...new Set([product,...supplied,'#今日喝什么',kind])].slice(0,4);
      const body = copy.body.replace(/#[\p{L}\p{N}_]+/gu,'').trim();
      return [copy.title,body,tags.join(' ')].join('\n\n');
    }

    function onSocialCopyEdit(value){
      state.socialEdits[state.promoTab]=value;
      state.copySuccess=false;
      document.getElementById('social-scope').textContent=socialScope();
      document.querySelector('[data-modal-action=copy]').textContent='复制文案';
      saveCurrentDraftSilently();
    }

    async function regenerateSocialCopy(){
      const project=state,tab=project.promoTab;if(project.socialRefreshing)return;
      const original=project.socialEdits[tab],key=publishCopyKey(project);
      project.socialRefreshing=tab;
      renderExportModalContent();
      try{
        const copy=await demoData('/social-copy',{productName:project.productName,sellingPoints:creativeParams(project).sellingPoints,
          voiceover:project.creative.voiceover,storeName:project.storeName||undefined,storePromo:publishOffer(project)||undefined,
          platform:tab==='xhs'?'xiaohongshu':'douyin'});
        if(key!==publishCopyKey(project)||project.socialEdits[tab]!==original)
          return notifyProject(project,'资料已修改，已保留新内容');
        project.creative.socialCopy[tab]=copy;
        project.socialEdits[tab]=socialText({...project,publishCopy:null,socialEdits:{}},tab);
        project.copySuccess=false;
        saveCurrentDraftSilently(project);
      }catch(error){notifyProject(project,error.message)}
      finally{project.socialRefreshing=false;updateExportState(project)}
    }

    async function copySocialCopy(){try{await navigator.clipboard.writeText(socialText());state.copySuccess=true;renderExportModalContent();setTimeout(()=>{state.copySuccess=false;updateExportState(state)},2000)}catch{showToast('复制失败，请选中文案手动复制')}}

    function downloadMp4(){downloadVideo()}

    function startNewVideo(){++runLoadVersion;saveCurrentDraftSilently();closeAllOverlays();stopPlayer();state=createInitialState();render();scrollTo({top:0,behavior:'smooth'})}

document.addEventListener('DOMContentLoaded',async()=>{
      imageGenerationEnabled=true;
      try{await loadBgmCatalog()}catch(error){showToast(error.message)}
      try {
        const response=await fetch('assets/v1/products.json?v=presets-xmas2', {cache:'no-store'});if(!response.ok)throw Error();PRODUCTS=await response.json();
        const rhythms=['visual-impact','pain-point','pain-point','vibe-visit','visual-impact','festive'],bgms=['funky','guitar','lofi','jazz','funky','christmas'];
        const samples=[
          '这杯，先别搅。尝一口上面的焦糖碎和奶油，再把吸管插到底。这口，才轮到珍珠。',
          '同一行字，看了三遍。我点了杯千目抹茶。来，先跟你碰个杯。',
          '下午三点，谁先坐不住了？椰奶和咖啡，倒是先碰了头。你看，对面也举杯了。',
          '阳光挪了半张桌子。玫瑰落在奶泡上。这个下午，什么安排都没有。真好。',
          '咖啡还在打转。杯里的冰块先碰了个杯。这口美式，到我了。',
          '今年圣诞，礼物装错地方了。太妃糖、榛果，全装进拿铁里了。这份不用拆，趁热喝。'
        ];
        PRESET_VIDEOS.push(...PRODUCTS.map((p,i)=>({...p,poster:p.imageUrl,rhythmId:rhythms[i],bgmId:bgms[i],sampleVoiceover:samples[i]})));
      } catch {showToast('商品图未加载，请刷新页面重试')}

      try{SAMPLE_TEMPLATES=await demoData('/samples')}catch{showToast('样片暂未加载，可继续创作')}
      document.addEventListener('visibilitychange',()=>{if(document.hidden){stopTalkPreview();if(!classicLayout())stopSamplePreview();else if(state.step===0)leaveHomeSample();else samplePlayer?.stop()}else if(state.step===0||state.step===1)syncSamplePlayers()});
      document.addEventListener('click',closeAccountPopover);
      document.addEventListener('keydown',e=>{
        const modal=document.querySelector('[role=dialog].is-open');
        if(e.key==='Escape'){if(modal){e.preventDefault();closeDialog(modal.id)}else closeAccountPopover()}
        if(e.key==='Tab'&&modal){const controls=[...modal.querySelectorAll('button:not(:disabled),input,select,textarea,a[href]')].filter(el=>el.offsetParent!==null);const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}
      });
      window.addEventListener('scroll', scheduleHomeNavScroll, { passive: true });
      window.matchMedia('(max-width: 640px)').addEventListener('change', event => {
        const input = document.getElementById('hero-input');
        if (input) input.placeholder = event.matches ? '输入饮品名，如千目抹茶' : '输入饮品名称，例如：千目抹茶、生椰拿铁...';
      });
      window.addEventListener('pagehide',()=>{samplePlayer?.stop();stopBgmPreview();saveCurrentDraftSilently()});

      render();
      openBoardExample();
    });

// Homepage only. Keep the existing editor and the comparison layout independent.
let introShown=false, disposeHome;
function homeSetup(){
 const root=document.querySelector('.home-gradient');
 root.classList.remove('view-enter');
 if(!introShown)root.classList.add('intro');
 introShown=true;
 const form=root.querySelector('form'),input=form.querySelector('input');
 const arrow='<span class="go-arrow" aria-hidden="true">→</span>';
 form.querySelector('button').innerHTML='开始创作 '+arrow;
 const extra=document.createElement('div');form.after(extra);
 extra.outerHTML=`<div class="home-examples">
 <p id="name-warning" role="alert" hidden>先写一个饮品名，或点下面的例子</p>
 <div class="quick-drinks">${[['matcha-latte','千目抹茶'],['coconut-latte','生椰拿铁'],['pearl-milk-tea','珍珠奶茶']].map(([id,name])=>`<button><img alt="" src="assets/presets/${id}.jpg">${name}</button>`).join('')}</div>
 <div class="demo-caption"><span>互动演示 · 不上传图片，不调用 AI</span><span class="demo-links"><button onclick="openMatchaFilm()">▶ 看抹茶样片</button><a href="review.html" target="_blank" rel="noopener" aria-label="项目复盘（新标签页打开）">项目复盘 <span aria-hidden="true">↗</span></a></span></div></div>`;
 const warning=root.querySelector('#name-warning');
 input.setAttribute('aria-describedby',warning.id);
 input.addEventListener('input',()=>{warning.hidden=true;input.removeAttribute('aria-invalid');root.classList.remove('needs-name')});
 root.querySelectorAll('.quick-drinks button').forEach(btn=>btn.onclick=()=>{
   input.value=btn.textContent;input.dispatchEvent(new Event('input'));input.focus();
 });
 form.onsubmit=e=>{
   e.preventDefault();
   if(input.value.trim())return enterWithProduct(input.value);
   warning.hidden=false;input.setAttribute('aria-invalid','true');input.focus();
   root.classList.remove('needs-name');void form.offsetWidth;root.classList.add('needs-name');
 };
 root.querySelector('.home-inspiration').insertAdjacentHTML('afterend','<div class="home-steps"><strong>4 步就出片</strong>写饮品名 <span>→</span> 确认 3 个镜头 <span>→</span> 自动拍 <span>→</span> 导出</div>');
}
function adoptStyle(id){
 const name=state.heroInput.trim();
 enterWithProduct(name,id,!name);
}
function openMatchaFilm(){
 stopSamplePreview();
 const dlg=document.createElement('dialog');
 dlg.className='matcha-film';
 dlg.innerHTML=`<button class="close-film" aria-label="关闭" autofocus>×</button>
 <video src="static/samples/matcha-minimal.mp4?v=ending115" playsinline controls autoplay></video>
 <button class="film-cta">用新品招牌拍我的饮品 →</button>`;
 document.body.append(dlg);dlg.showModal();
 dlg.querySelector('.close-film').onclick=()=>dlg.close();
 dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
 dlg.querySelector('.film-cta').onclick=()=>{dlg.close();adoptStyle('visual-impact','千目抹茶')};
 dlg.onclose=()=>{dlg.querySelector('video').pause();dlg.remove();document.querySelector('.home-inspiration .sample-template-grid')?.resume?.()};
}
function homeCards(grid){
 const cards=[...grid.children],touch=matchMedia('(hover:none)').matches;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(!cards.length)return;
 const dots=document.createElement('div');dots.className='sample-dots';
 grid.parentElement.querySelector('.sample-dots')?.remove();
 grid.after(dots);
 let timer,observer;
 cards.forEach((card,i)=>{
   const id=card.dataset.sampleId,video=card.querySelector('video');
   const use=card.querySelector('.sample-use-button'),surface=card.querySelector('.sample-select-surface');
   use.innerHTML='选这个 <span class="go-arrow" aria-hidden="true">→</span>';
   use.onclick=null;use.setAttribute('aria-label',card.querySelector('h3').textContent+'，选这个');
   surface.onclick=null;surface.tabIndex=-1;surface.setAttribute('aria-hidden','true');
   card.onclick=e=>{
     if(e.target.closest('.sample-audio-button'))return;
     if(reduced&&e.target.closest('.sample-play-state')){
       const playing=samplePlayer.activeId===id;
       stopSamplePreview();if(!playing){homeSamplePreviewId=id;samplePlayer.select(id,true)}
       return;
     }
     useSampleTemplate(id);
   };
   const dot=document.createElement('button');dot.setAttribute('aria-label',card.querySelector('h3').textContent);
   dot.onclick=()=>grid.scrollTo({left:card.offsetLeft-cards[0].offsetLeft,behavior:reduced?'instant':'smooth'});
   dots.append(dot);
   if(!video)return;
   const bar=surface.querySelector('.sample-elapsed')||document.createElement('span');bar.className='sample-elapsed';surface.append(bar);
   video.ontimeupdate=()=>bar.style.transform='scaleX('+(video.currentTime/(video.duration||15))+')';
 });
 function center(){
   if(!grid.isConnected||classicLayout())return;
   const bounds=grid.getBoundingClientRect(),mid=(bounds.left+bounds.right)/2;
   const distance=c=>Math.abs(c.getBoundingClientRect().left+c.offsetWidth/2-mid);
   if(!bounds.width)return;
   const closest=cards.reduce((a,b)=>distance(a)<=distance(b)?a:b);
   [...dots.children].forEach((dot,i)=>dot.setAttribute('aria-current',String(cards[i]===closest)));
   if(!touch||reduced||document.hidden||document.querySelector('dialog[open],#settings-modal[open]'))return;
   if(Math.min(bounds.bottom,innerHeight)-Math.max(bounds.top,0)<bounds.height*.48){stopSamplePreview();return}
   const id=closest.dataset.sampleId;
   if(samplePlayer.activeId!==id){stopSamplePreview();homeSamplePreviewId=id;samplePlayer.select(id,true)}
 }
 const resize=new ResizeObserver(center);resize.observe(grid);
 grid.resume=center;
 grid.onscroll=()=>{clearTimeout(timer);if(touch&&samplePlayer.activeId)stopSamplePreview();timer=setTimeout(center,110)};
 if(touch){observer=new IntersectionObserver(center,{threshold:[0,.48,.55,1]});observer.observe(grid)}
 center();requestAnimationFrame(center);
 disposeHome=()=>{clearTimeout(timer);resize.disconnect();observer?.disconnect();grid.onscroll=null;disposeHome=null};
}

// An activity edit is staged separately so that the previous video remains usable.
function editPromo(){
  goToStep(1);
  const field=document.getElementById(state.rhythmId==='festive'?'festival-date':state.briefVersion===2&&state.rhythmId==='vibe-visit'?'store-promo-input':'store-name')||document.querySelector('.ending-toggle input');
  field?.focus();
  field?.scrollIntoView({block:'center'});
}
function syncPromoActions(){
  if(state.step===1&&state.briefVersion===3){
    syncOfferControl(pendingDetails());
    syncEnding();
  }
  const preview=document.getElementById('proof-text');
  if(preview){
    preview.innerHTML=cardText(pendingDetails());
    document.getElementById('proof-time').textContent='最后 '+getRhythm(state.rhythmId).durations[2]+' 秒';
  }
  const button=document.getElementById('generate-creative-button');
  const notice=document.getElementById('promo-impact');
  if(!button||!notice)return;
  notice.hidden=!state.creative;
  if(!state.creative){syncImageQualityDOM();return}
  const changed=state.pendingPromo!=null||state.pendingCard;
  button.textContent=changed?'核对修改 →':state.composition?'返回原片 →':'返回分镜 →';
  notice.innerHTML=(state.composition?'修改片尾信息会保留三个镜头。':'修改门店信息会保留分镜。')+
    (changed?'<button type="button" onclick="discardPromo()">取消修改</button>':'');
}
function discardPromo(){
  state.pendingPromo=null;state.pendingCard=null;syncBriefFields();
  saveCurrentDraftSilently();
  syncPromoActions();
}
function recoveryDialog(title,content){
  const dialog=document.createElement('dialog');
  dialog.className='recovery-dialog';
  dialog.setAttribute('aria-label',title);
  dialog.innerHTML=`<header><h2>${title}</h2><button type="button" aria-label="关闭" autofocus>×</button></header>${content}`;
  dialog.querySelector('header button').onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
function updatePromo(project){
  const completed=Boolean(project.composition);
  const value=(project.pendingPromo??project.storePromo).trim();
  const next={...project,...project.pendingCard,storePromo:value};
  if(completed&&(project.mediaError||voiceIsDirty(project)||project.creative.clips.some(clip=>clip.pendingVisualEdit)))return showToast('请先返回预览页处理尚未合成的修改');
  if(value===project.storePromo&&!project.pendingCard)return discardPromo();
  const syncVoice=project.storeName!==next.storeName||project.storePromo!==value;
  const proof=project.briefVersion===3&&document.querySelector('#brief-fields .ending-preview-link .ending-frame,.ending-strip .ending-frame');
  const dialog=recoveryDialog('核对片尾信息',`
    ${proof?`<div class="confirm-ending"><small>${endingStatus(proof,next)}</small></div>`:`<div class="dialog-proof">${cardText(next)}</div>`}
    ${syncVoice?`<p class="original-voice">原口播 · ${escapeHtml(project.voiceoverDraft||project.creative.voiceover)}</p>
      <fieldset class="sync-choices"><legend>店名或优惠已修改，请选择更新范围</legend>
      <label><input type="radio" name="sync" id="sync-voice"> 同步口播、字幕和发布文案<small>会替换手动修改的内容，保留三个镜头</small></label>
      <label><input type="radio" name="sync" id="keep-voice"> 仅更新门店信息和片尾预览<small>保留原口播、字幕和文案，请核对旧店名或优惠</small></label></fieldset>`
      :'<p>仅更新片尾信息，保留原镜头、口播和字幕。</p>'}
    <p role="status">${completed?'更新失败仍可下载原片。':'更新失败保留原稿。'}</p>
    <footer><button type="button">继续编辑</button><button type="button" class="primary">确认更新</button></footer>`);
  if(proof)dialog.querySelector('.confirm-ending').prepend(proof.cloneNode(true));
  const status=dialog.querySelector('[role=status]');
  const [cancel,submit]=dialog.querySelectorAll('footer button');
  cancel.onclick=()=>dialog.close();
  submit.disabled=syncVoice;
  dialog.querySelector('.sync-choices')?.addEventListener('change',()=>submit.disabled=false);
  submit.onclick=async()=>{
    const control=new AbortController();
    dialog.oncancel=()=>control.abort();
    dialog.querySelector('header button').onclick=()=>{control.abort();dialog.close()};
    cancel.onclick=()=>{control.abort();dialog.close()};
    dialog.onclose=()=>{control.abort();dialog.remove()};
    submit.disabled=true;
    cancel.textContent='停止等待';
    const choices=dialog.querySelector('.sync-choices');
    if(choices)choices.disabled=true;
    try{
      if(dialog.querySelector('#sync-voice')?.checked)
        await stagePromo(project,value,control.signal,message=>status.textContent=message,next);
      else await updateCardOnly(project,next,control.signal,message=>status.textContent=message);
      if(!dialog.open)return;
      dialog.close();
      render();
      window.scrollTo({top:0});
      showToast(completed?'片尾信息已更新，三个镜头已保留':'已更新分镜信息');
    }catch(error){
      if(!dialog.open)return;
      if(choices)choices.disabled=false;
      status.textContent='更新失败，原版已保留。'+error.message;
      cancel.textContent=completed?'返回原片':'返回分镜';
      cancel.onclick=()=>{dialog.close();goToStep(completed?4:2)};
      submit.textContent='重试';
      submit.disabled=false;
    }
  };
}
async function updateCardOnly(project,next,signal,progress){
  const revision=project.briefRevision;
  let composition=project.composition;
  if(composition){
    progress('正在用原镜头和配音合成新片尾信息…');
    composition=await playback.compose(project.clips,project.voiceTrack,project.player.bgm,undefined,signal,next);
    if(!composition?.videoUrl||!composition.previewUrl)throw Error('未收到新版视频');
    const response=await fetch(composition.previewUrl,{headers:{Range:'bytes=0-0'},signal});
    if(!response.ok)throw Error('无法预览新版本');
  }
  if(signal.aborted||state!==project||revision!==project.briefRevision)throw Error('资料已变化，请重新确认');
  if(project.storeName!==next.storeName||project.storePromo!==next.storePromo||project.festivalDate!==next.festivalDate){
    project.copyNeedsReview=true;
    Object.assign(project.creative,{takeHistory:[],takeCursor:0,talkAngle:'auto'});
  }
  if(project.creative?.filmSettings)project.creative.filmSettings.festivalDate=next.festivalDate;
  Object.assign(project,next.pendingCard,{storePromo:next.storePromo,pendingPromo:null,pendingCard:null,
    composition,step:composition?4:2,briefRevision:revision+1});
  project.player.currentTime=0;
  rememberStore(project);
  creativeHistory.delete(project);saveCurrentDraftSilently(project);
}
async function stagePromo(project,value,signal,progress,next=project){
  const revision=project.briefRevision,original=project.creative;
  const current=()=>{
    if(signal.aborted||project!==state||revision!==project.briefRevision||original!==project.creative||(project.pendingPromo??project.storePromo).trim()!==value)
      throw Error('资料已变化，请重新确认');
  };
  current();
  progress('正在更新口播…');
  const params={...creativeParams(next),storePromo:value||undefined,voiceAngle:value&&next.rhythmId!=='vibe-visit'?'recommend':'auto'};
  const {voiceover,voiceoverActs}=await demoData('/voiceover',{...params,creativeTitle:original.title,summary:original.summary,
    clips:original.clips.map(({sceneDesc})=>({sceneDesc}))},signal);
  current();
  if(!voiceover?.trim()||voiceoverActs?.length!==3)throw Error('口播不完整，请重试');
  progress('正在更新发布文案…');
  const copy=await demoData('/publish-copy',{productName:project.productName,sellingPoints:params.sellingPoints,
    rhythmId:project.rhythmId,voiceover,storePromo:params.storePromo},signal);
  current();
  const text={title:'',body:copy.body,tags:copy.tags.join(' ')};
  const creative={...original,takeHistory:[],takeCursor:0,talkAngle:'auto',voiceover,voiceoverActs,socialCopy:{xhs:{...text},douyin:{...text}}};
  let voiceTrack=null,composition=null;
  if(project.composition){
    progress('正在更新配音和字幕…');
    const updatedProject={...next,creative,storePromo:value};
    voiceTrack=await playback.updateVoiceover(voiceover,signal,updatedProject);
    current();
    progress('正在用原镜头合成新版…');
    composition=await playback.compose(project.clips,voiceTrack,project.player.bgm,undefined,signal,updatedProject);
    current();
    if(!composition?.videoUrl||!composition.previewUrl)throw Error('未收到新版视频');
    const response=await fetch(composition.previewUrl,{headers:{Range:'bytes=0-0'},signal});
    if(!response.ok)throw Error('新版暂时无法预览');
    current();
  }
  Object.assign(project,next.pendingCard,{copyNeedsReview:false,creative,voiceTrack,composition,voiceoverDraft:voiceover,storePromo:value,pendingPromo:null,pendingCard:null,
    publishCopy:copy,publishEdited:false,publishCopied:false,publishMessage:'',socialEdits:{},voiceMessage:'',mediaError:'',
    step:composition?4:2,briefRevision:revision+1,appliedRevision:project.composeRevision});
  project.player.currentTime=0;
  rememberStore(project);
  project.publishKey=publishCopyKey(project);
  project.publishSourceBrief=publishBriefKey(project);
  creativeHistory.delete(project);
  saveCurrentDraftSilently(project);
}
async function showVersions(){
  const project=state;
  if(hasPendingMedia(project)||project.isGeneratingCreative)return showToast('请等待本次修改完成');
  activeVideo?.pause();
  let versions;
  try{versions=await DraftStore.versions(project.draftId)}catch{return showToast('无法读取历史版本，请检查浏览器存储权限')}
  if(state!==project)return;
  if(!versions?.length)return showToast('成片后会在此保留最近 5 个版本');
  const dialog=recoveryDialog('历史版本',`
    <p>本浏览器保留最近 5 版记录。演示版保存编辑记录，播放和下载沿用预录样片。</p>
    <select aria-label="选择成片版本">${versions.map((v,i)=>`<option value="${i}">${new Date(v.savedAt).toLocaleString('zh-CN')} · ${escapeHtml(v.storePromo||v.productName)}</option>`).join('')}</select>
    <video controls playsinline preload="metadata"></video>
    <p role="status"></p>
    <footer><a download>下载此版</a><button type="button" class="primary">恢复此版</button></footer>`);
  const select=dialog.querySelector('select'),video=dialog.querySelector('video'),download=dialog.querySelector('a'),restore=dialog.querySelector('footer button');
  const status=dialog.querySelector('[role=status]');
  dialog.onclose=()=>{video.pause();dialog.remove()};
  select.onchange=()=>{
    const v=versions[select.selectedIndex];
    const url=v.composition.videoUrl;
    if(!isDemoMovie(url))return dialog.close();
    status.textContent=v.productName+' · '+v.player.bgm+' · '+v.creative.voiceover;
    video.src=url;
    download.href=url;
    restore.disabled=false;
  };
  video.onerror=()=>{status.textContent='无法预览，请尝试下载或切换版本。'};
  restore.onclick=async()=>{
    if(state!==project||!confirm('用此版本替换当前草稿？尚未成片的改动会丢失。'))return;
    restore.disabled=true;
    select.disabled=true;
    await openRecentProject(project.draftId,versions[select.selectedIndex]);
    dialog.close();
  };
  select.onchange();
}
