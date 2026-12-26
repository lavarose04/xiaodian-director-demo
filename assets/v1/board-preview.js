// A shot keeps its own visual direction. Only explicit approval affects video input.
function boardScene(project,index,part,direction=''){
  const shot=project.creative.clips[index];
  const anchor=project.creative.product_visual_anchor||shot.product_visual_anchor||'以原照片中的杯型、颜色、配料为准';
  const moment={
    start:'只呈现动作开始前一刻，遵循本幕指定机位与景别。',
    main:'作为视频首帧，选择能看清主体、动作刚开始且可以继续运动的瞬间。',
    end:'呈现动作完成时的状态，延续本幕的景别与光线，体现动作后的细节。'
  }[part];
  if(project.briefVersion===3){
    const action=shot.sceneDesc?.split('主体与具体微动作').pop().split('物理动态细节')[0]||shot.summary;
    const profile=shot.continuity;
    const props=project.rhythmId==='festive'?'保留杯套和杯身外观，装饰只在旁边和背景。':'';
    return [moment,profile?.timeOfDay,profile?.lighting,props,action?.slice(-320),direction.slice(0,100)].join(' ').slice(0,700);
  }
  const background=project.occasion==='期末周'?'夜晚台灯暖黄光':'暖红金色散景光斑';
  const style=index===2?'同款饮品静置在台面中央，下方35%干净虚化留白，不出现人、手、装修或文字。':{
    'pain-point':[(project.scene||'饭后')+'桌面物件与同款饮品同框，杯子居中偏下，无人物。','低角度饮品微距，突出杯中真实层次。'],
    'visual-impact':['明亮暖调小店，广角低机位贴近饮品。','暖阳逆光，广角商业微距，保持同一杯。'],
    'vibe-visit':[background+'下的单杯桌面近景。',background+'，只拍饮品极近局部，无手无人。']
  }[project.rhythmId]?.[index];
  return [moment,style||'自然侧光，画面通透。',
    '商品外观：'+anchor.slice(0,150),'镜头：'+(shot.summary||shot.sceneDesc||"").slice(0,240),
    direction?'局部调整：'+direction.slice(0,100):''].join(' ').trim();
}

const boardDemo=typeof demoData==='function';
const boardTasks=new WeakMap();
const boardNames={start:'起始',main:'主体',end:'结束'};
function boardRecord(project,i){
  const c=project.creative, record=c.boardImages?.[i];
  if(record?.scene!==directorSummary(c.clips[i]))return;
  if(!record.versions && validPolishImage(record.url)){
    record.versions=[{main:record.url,direction:''}];
    record.pick=0;
    delete record.url;
  }
  return record.versions?.length?record:null;
}
const frameLabels={main:'主体图作首帧',start:'起始图作首帧',pair:'起止图作首尾帧','':'仅采用文字'};
function boardVideoArgs(project,i){
  const r=boardRecord(project,i),v=r?.versions[r.applied];
  if(!v)return {};
  const args=v.direction?{visualDirection:v.direction}:{};
  if(r.frame){
    const src=r.frame==='pair'?v.start:v[r.frame];
    if(!validPolishImage(src)||(r.frame==='pair'&&!validPolishImage(v.end)))
      throw Error('镜头 '+(i+1)+' 的预演图不可用，请重新选择拍摄用图');
    Object.assign(args,{imageUrl:src,cropCenter:.5,useSampleImage:false,boardFrame:r.frame});
    if(r.frame==='pair')args.boardEndUrl=v.end;
  }
  return args;
}
function boardLocked(project,i){
  return Boolean(project.clips[i]||project.clipJobIds[i]||project.clipBatchSubmission||project.isGeneratingVideo);
}
function boardChoices(project,i){
  const r=boardRecord(project,i);
  const usesPhoto=project.productImageUrl&&(['visual-impact','festive'].includes(project.rhythmId)||getRhythm(project.rhythmId).productShotIndex===i);
  const source=usesPhoto?(project.selectedPresetId?'示例图':'商品图')+(project.rhythmId==='pain-point'?'作首帧':'作参考'):'纯文字';
  const original={label:'原拍法 · '+source,images:usesPhoto?[project.productImageUrl]:[],version:null,frame:null};
  if(boardLocked(project,i))return [{label:project.clips[i]?'复用已拍镜头':'沿用已提交任务',images:[],locked:true}];
  if(!r)return [original];
  const options=[];
  const add=(version,frame,images)=>{
    if(images.every(validPolishImage))options.push({
      version,frame,images,label:'版本 '+(version+1)+' · '+frameLabels[frame],direction:r.versions[version].direction
    });
  };
  const order=[r.pick,...r.versions.map((_,n)=>n).filter(n=>n!==r.pick)];
  for(const n of order){
    const v=r.versions[n];
    if(i===1){
      add(n,'pair',[v.start,v.end]);
      add(n,'start',[v.start]);
    }
    add(n,'main',[v.main]);
    if(v.direction)add(n,'',original.images);
  }
  options.push(original);
  const selected=options.findIndex(o=>o.version===r.applied&&o.frame===r.frame);
  if(selected>0)options.unshift(...options.splice(selected,1));
  return options;
}
function boardPlanLabel(project,source){
  const count=project.creative.clips.filter((_,i)=>boardChoices(project,i)[0].frame).length;
  return count?'预演图待确认 · '+count+' 镜':source;
}
function confirmBoardPlan(start){
  const project=state,creative=project.creative,revision=project.briefRevision;
  const plans=creative.clips.map((_,i)=>boardChoices(project,i));
  if(!plans.some(options=>options.length>1))return false;
  const dialog=boardDialog(`<h2>确认三幕用图</h2>
    <p>${boardDemo?'演示版仅展示选图流程，播放和下载仍为预录样片。':'视频从选中的首帧开始。请核对杯型、配料和人物，后续动作由模型生成。'}</p>
    <div class="board-choices"></div>
    <p class="board-check-note"></p>
    <footer><button type="button">返回检查</button><button type="button" class="board-primary">${boardDemo?'确认演示':'确认开拍'}</button></footer>`);
  dialog.classList.add('board-check');
  dialog.setAttribute('aria-label','确认三幕用图');
  const chosen=plans.map(options=>options[0]);
  const updateNote=()=>{
    const notes=[];
    if(chosen[1].frame==='pair')notes.push('第二幕使用起始图和结束图，主体图仅供对照。');
    if(project.selectedPresetId)notes.push('当前商品使用示例图，可能与实物不同。');
    dialog.querySelector('.board-check-note').textContent=notes.join(' ');
  };
  plans.forEach((options,i)=>{
    const row=document.createElement('section');
    row.innerHTML=`<div class="board-check-images"></div><div><strong>镜头 ${i+1}</strong>
      <select aria-label="镜头 ${i+1} 拍摄用图" ${options.length===1?'disabled':''}></select><small></small></div>`;
    const select=row.querySelector('select');
    for(const option of options)select.add(new Option(option.label));
    select.onchange=()=>{
      const choice=chosen[i]=options[select.selectedIndex];
      const images=row.firstElementChild;
      images.replaceChildren();
      for(const [n,url] of choice.images.entries()){
        const button=document.createElement('button'),image=new Image();
        image.src=url;
        image.alt='镜头 '+(i+1)+(n?' 尾帧':choice.frame?' 首帧':' 商品图');
        button.append(image);
        button.onclick=()=>zoomBoard(button);
        images.append(button);
      }
      if(!choice.images.length)images.textContent=choice.locked?'已锁定':'文字';
      row.querySelector('small').textContent=[choice.frame===''?options.find(o=>o.version===null).label:'',choice.direction].filter(Boolean).join(' · ');
      updateNote();
    };
    dialog.querySelector('.board-choices').append(row);
    select.onchange();
  });
  dialog.querySelector('footer button').onclick=()=>dialog.close();
  dialog.querySelector('.board-primary').onclick=()=>{
    dialog.close();
    if(state!==project||project.creative!==creative||project.step!==2||revision!==project.briefRevision||
       project.isGeneratingVideo||project.clipBatchSubmission||boardsBusy()||imageQualityProblem(project))
      return showToast('分镜状态已变化，请重新核对用图');
    chosen.forEach(({version,frame,locked},i)=>{
      const r=boardRecord(project,i);
      if(!r||locked)return;
      if(version!=null)r.pick=version;
      r.applied=version;
      r.frame=frame;
    });
    project.clipBatchId=null;
    saveCurrentDraftSilently(project);
    start();
  };
  return true;
}
function boardsBusy(){
  return state.creative.clips.some(s=>boardTasks.get(s)?.busy);
}
function boardTools(){
  const mine=state.creative.showBoards, busy=boardsBusy();
  const count=state.creative.clips.filter((s,i)=>!boardRecord(state,i)).length;
  const label=count===3?'生成三幕效果图':'补齐缺少的效果图';
  return `<div class="board-tools">
    <div class="board-switch"><button aria-pressed="${!mine}" onclick="switchBoards(false)">样片运镜参考</button>
    <button aria-pressed="${!!mine}" onclick="switchBoards(true)">我的商品预演</button></div>
    ${!state.productImageUrl?'<button onclick="goToStep(1)">先添加商品图</button>':count||busy?
      `<button class="board-primary" onclick="generateBoards()" ${busy?'disabled':''}>${busy?'正在生成…':label+' · '+count+' 张'}</button>`:''}
    <p role="status">${boardDemo?'互动演示 · 美式使用实测图，其他商品使用样片。调整仅演示操作，不计费。':'按张计费，可跳过。开拍前逐幕确认首帧，第二幕可用起止图控制首尾。'}
    ${mine?'点图可放大核对杯型和配料。':eventSampleNote()||'样片只展示镜头运动，商品可能不同。'}</p></div>`;
}
function switchBoards(mine){
  state.creative.showBoards=mine;
  refreshBoard();
}
function refreshBoard(){
  const tools=document.getElementById('board-tools');
  if(!tools)return;
  tools.innerHTML=boardTools();
  const summary=document.getElementById('shooting-summary');
  if(summary)summary.textContent=shootingSummary();
  state.creative.clips.forEach((_,i)=>{
    const panel=document.getElementById('board-panel-'+i);
    if(panel)panel.innerHTML=boardPanel(i);
    if(i===2)syncEnding();
  });
}
function boardPanel(i){
  const c=state.creative,r=boardRecord(state,i),v=r?.versions[r.pick],task=boardTasks.get(c.clips[i]);
  const ref=boardDemo?demoBoard(i):boardReference(i,true);
  const frames=parts=>i===2&&state.briefVersion===3&&parts[0][0]?endingFrame(parts[0][0],parts[0][1]+' · 片尾预览'):`<div class="story-frames board-strip">${parts.map(([src,name])=>!src?`<span class="board-slot">${name}<br>${task?.busy?"生成中":"待补图"}</span>`:`<button type="button" onclick="zoomBoard(this)"><img alt="镜头 ${i+1} · ${name}" src="${escapeHtml(src)}"><small>${name}</small></button>`).join('')}</div>`;
  const button=(action,title)=>`<button type="button" onclick="${action}" ${task?.busy?'disabled':''}>${title}</button>`;
  const applied=r?.applied!=null?`<span class="board-applied">拍摄已采用版本 ${r.applied+1} · ${frameLabels[r.frame]||'文字要求'}</span>`:'';
  if(!c.showBoards)return frames(ref.images.map((src,k)=>[src,ref.images.length===3?['样片 · 起始','中段','结束'][k]:'样片']))+
    `<div class="ai-board-actions">${v?button('switchBoards(true)','查看商品预演'):state.productImageUrl?button('generateBoard('+i+')','预演这幕 · 1 张'):''}${applied}</div>`;
  const parts=i===1?['start','main','end']:['main'];
  const missing=['start','end'].filter(p=>!v?.[p]);
  const panel=v?frames(parts.map(p=>[v[p],(v[p]?(boardDemo?'示例':'AI')+' · ':'')+boardNames[p]])):
    `<div class="board-empty">${state.productImageUrl?`<img src="${escapeHtml(state.productImageUrl)}" alt="">商品原图 · 待预演`:'请先添加商品图'}</div>`;
  const first=v&&!boardLocked(state,i);
  const selected=v&&r.applied===r.pick;
  return panel+`<div class="ai-board-actions" aria-live="polite">
    ${task?.busy?'<span>正在生成…</span>':task?.error?'<span class="board-error">'+escapeHtml(task.error)+'</span>':''}
    ${!v&&state.productImageUrl?button('generateBoard('+i+')','生成这幕 · 1 张'):''}
    ${v&&i===1&&missing.length?button('generateBoard(1,true)','补'+missing.map(p=>boardNames[p]).join('、')+' · '+missing.length+' 张'):''}
    ${v?button('editBoard('+i+')','调整画面'):''}
    ${r?.versions.length>1?`<select aria-label="选择预演版本" onchange="pickBoard(${i},Number(this.value))" ${task?.busy?'disabled':''}>${r.versions.map((_,n)=>`<option value="${n}" ${r.pick===n?'selected':''}>版本 ${n+1}</option>`).join('')}</select>`:''}
    ${v?.direction?`<span>${escapeHtml(v.direction)}</span>`+(!selected||r.frame?button('applyBoard('+i+')','拍摄采用文字要求'):''):''}
    ${first?['pair','start','main'].filter(p=>(p==='pair'?v.start&&v.end:v[p])&&(!selected||r.frame!==p)).map(p=>button("applyBoard("+i+",'"+p+"')",'用'+frameLabels[p])).join(''):''}
    ${applied}${applied?button('applyBoard('+i+',null)','撤销采用'):''}
  </div>`;
}
function boardDialog(markup){
  const dialog=document.createElement('dialog');
  dialog.className='board-dialog';
  dialog.innerHTML=markup;
  document.body.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.showModal();
  return dialog;
}
function zoomBoard(button){
  const dialog=boardDialog('<button aria-label="关闭大图">关闭 ×</button>');
  dialog.append(button.querySelector('img').cloneNode());
  dialog.onclick=()=>dialog.close();
}
function pickBoard(i,n){
  boardRecord(state,i).pick=n;
  refreshBoard();
  saveCurrentDraftSilently();
}
function editBoard(i){
  const r=boardRecord(state,i);
  const d=boardDialog(`<form method="dialog"><strong>调整镜头 ${i+1}</strong>
    <textarea maxlength="100" aria-label="画面要求" placeholder="例如，镜头再靠近一点，杯里不要吸管"></textarea>
    <div class="ai-board-actions">${['镜头更近','冰块更明显','阳光更温暖','换个角度'].map(t=>'<button type="button">'+t+'</button>').join('')}</div>
    <p>${boardDemo?'演示版复用已有图片，实际画面不变。':'新要求按张计费。先预演，再决定是否用于拍摄。'}</p>
    <footer><button value="cancel">取消</button><button value="ok" class="board-primary"></button></footer></form>`);
  const input=d.querySelector('textarea'),ok=d.querySelector('[value=ok]');
  input.value=boardTasks.get(state.creative.clips[i])?.retryDirection??r.versions[r.pick].direction;
  const match=()=>r.versions.findIndex(v=>v.direction===input.value.trim());
  input.oninput=()=>{ok.textContent=match()<0?'生成新版 · 1 张':'查看已有版本'};
  input.oninput();
  d.querySelectorAll('[type=button]').forEach(b=>b.onclick=()=>{
    input.value=[...new Set([...input.value.split('，'),b.textContent])].filter(Boolean).join('，').slice(0,100);
    input.oninput();
  });
  d.onclose=()=>{
    if(d.returnValue!=='ok'||state.step!==2||r!==boardRecord(state,i))return;
    if(match()>=0)pickBoard(i,match());
    else generateBoard(i,false,input.value.trim());
  };
}
function applyBoard(i,frame=''){
  const r=boardRecord(state,i);
  if(state.clips[i]||state.clipJobIds[i]||state.clipBatchSubmission||state.isGeneratingVideo)
    return showToast('此镜头已经开拍，预演不会更改已有任务。');
  if(frame && !confirm('镜头 '+(i+1)+' 将'+frameLabels[frame]+'，并采用这版画面要求。已核对商品外观和配料？'))return;
  r.applied=frame===null?null:r.pick;
  r.frame=frame;
  state.clipBatchId=null;
  saveCurrentDraftSilently();
  render();
}
function generateBoards(){
  state.creative.clips.forEach((_,i)=>{if(!boardRecord(state,i))generateBoard(i)});
}
async function generateBoard(i,extra=false,direction=''){
  const project=state,c=project.creative,shot=c.clips[i],scene=directorSummary(shot);
  if(boardTasks.get(shot)?.busy||project.step!==2||!project.productImageUrl)return;
  if(project.shotEdits?.[i]||project.isGeneratingCreative)return showToast('请等分镜更新完成再预演');
  let r=boardRecord(project,i);
  const current=r?.versions[r.pick];
  if(extra&&(!current||i!==1))return;
  if(!extra&&r?.versions.some(v=>v.direction===direction))return;
  const version=extra?current:{direction};
  const parts=extra?['start','end'].filter(p=>!version[p]):['main'];
  const task={busy:true};
  boardTasks.set(shot,task);
  switchBoards(true);
  const valid=()=>project.creative===c&&c.clips[i]===shot&&directorSummary(shot)===scene&&!project.deleted;
  await Promise.all(parts.map(async part=>{
    try{
      const payload={briefVersion:project.briefVersion,productName:project.productName,imageUrl:project.productImageUrl,rhythmId:project.rhythmId,index:i,scene:boardScene(project,i,part,version.direction)};
      const result=await requestBoard(payload,part);
      if(result.is_mock!==boardDemo)throw new Error('没有收到有效效果图');
      const url=result.image_url;
      if(!validPolishImage(url))throw new Error('效果图无效');
      if(!valid())return;
      version[part]=url;
      if(!extra){
        c.boardImages??={};
        r??={scene,versions:[]};
        r.pick=r.versions.push(version)-1;
        c.boardImages[i]=r;
      }
      saveCurrentDraftSilently(project);
    }catch(err){
      if(!extra)task.retryDirection=direction;
      task.error=boardNames[part]+'图未生成，'+(err.message||'可单独重试');
    }
  }));
  task.busy=false;
  if(state===project&&project.step===2&&project.creative===c)refreshBoard();
}
