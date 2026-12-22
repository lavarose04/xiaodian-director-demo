// Static walkthrough of production endpoints. Never send requests from the demo.
(()=>{
  const $=s=>document.querySelector(s);
  const seed='Seed 2.1 Lite',dream='Seedream 5.5',video='Seedance 2.5 Flash';
  // Examples mirror MARKETING_NARRATION_PRESETS in prompts.py, not the user's script.
  const scripts={
    'pain-point':{
      structure:'痛点共鸣 → 反差解法 → 朋友安利',
      camera:'85mm 微距从低处缓慢上移，绕杯轻转，拍出冰块起伏和饮品分层。',
      rule:'先问一个困扰，再用真实卖点回应。怕甜腻就讲清爽的口感，别突然聊提神。',
      lines:["想喝甜的又怕太腻？", "千目抹茶微苦衬着奶香，清甜不糊嘴，饭后来杯。", "听我的，下课点这杯就对了。"]
    },
    'visual-impact':{
      structure:'情绪钩子 → 口感短句 → 干脆邀约',
      camera:'28mm 广角近摄，8 秒一镜到底。贴近杯口，沿杯壁水珠俯冲，再仰拍拉起，带出吸管轻搅。',
      rule:'开场先抓住注意力，接着用短句说口感。画面拍焦糖碎落下，口播讲「焦糖脆，奶油滑」。',
      lines:["这杯料，也太足了吧！", "焦糖脆，奶油滑，珍珠超有嚼劲，搅匀一口封神。", "就喝珍珠奶茶，下课直接冲！"]
    },
    'vibe-visit':{
      structure:'放松心情 → 品尝风味 → 日常邀约',
      camera:'85mm 微距缓缓推近，画面只留饮品细节和流动的光影，不拍手和店内陈设。',
      rule:'从午后的心情说起，慢慢讲风味。结尾给自己留一点休息时间，不催着下单。',
      lines:["午后慢下来歇会儿，先把忙碌放一边。", "玫瑰香融进奶咖，清甜不腻。", "带杯玫瑰拿铁，给自己放个小假吧。"]
    }
  };
  function promptNote(title){
    const rhythm=getRhythm(state.rhythmId), script=scripts[rhythm.id];
    if(!script)return '';
    const label=rhythm.name+' · ';
    switch(title){
      case '切换镜头节奏':return label+rhythm.durations.join(' / ')+' 秒\n'+script.structure;
      case '画面描述':return label+'第二幕运镜示例\n'+script.camera;
      case '每幕台词':return label+'写作规则\n'+script.rule;
      case '重新生成口播':
      case '重写口播':return label+'预置范文\n'+script.lines.map((line,i)=>'①②③'[i]+' '+line).join('\n');
      default:return '';
    }
  }
  // Element, title, explanation, endpoint, technology, horizontal/vertical anchor.
  const pages={
    0:[
      ['#hero-input','填写新品名','先在浏览器记录品名，进入填写页后再核对商品信息。','','前端'],
      ['.home-inspiration h2,.home-inspiration .sample-select-surface','样片与拍法','读取样片目录。点击做同款可沿用对应的节奏、音色和配乐。','/api/samples','模板配置'],
      ['.sample-use-button','做同款','正式版只带入拍法。此演示使用预录样片，不会提交生成任务。','','前端']
    ],
    1:[
      ['.step1-sample-section','选择拍法','正式版沿用风格、节奏、音色和配乐，不带入样片商品。','','模板配置',.04,.18],
      ['#step1-product-input','商品名称','正式版按完整品名匹配目录，不自动选图。','','前端'],
      ['#selling-tag-group','场景与卖点','商品卖点和饮用场景分开选。完整品名可匹配本地建议，正式版还会按图片推荐。只有勾选项会提交，两组都可留空。','/api/images/quality',seed],
      ['#product-image-section','商品实拍图','上传后用长边 384px 的副本质检，2 秒没结果先放行。','/api/images/quality',seed,.06,.18],
      ['#image-polish-controls button','AI 润色','可对比润色前后效果，也可恢复原图。','/api/polish-image',dream],
      ['.preset-row','预置示例图','正式版手动选用，开拍前再次确认。','','前端'],
      ['#generate-creative-button','进入分镜','一次生成创意思路、三幕画面、口播和宣发初稿。','/api/creative',seed]
    ],
    2:[
      ['.creative-overview-copy h2','创意标题与思路','首次生成时，模型结合商品资料、镜头提示词和营销写作规则，一次写出三幕画面、口播和宣发初稿。','/api/creative',seed],
      ['[onclick="switchCreativeDirection()"]','换个创意方向','重新生成一整套分镜。','/api/creative',seed],
      ['[onclick^="switchRhythmInStep2"]','切换镜头节奏','切换拍法会同时改变每幕时长、镜头动作和口播说服顾客的方式。','','模板配置'],
      ['#board-tools','商品预演','三幕各生成 1 张，第二幕可补起止 2 张。每幕可确认用作视频首帧，第二幕可同时指定尾帧。','/api/images/storyboard',dream],
      ['.director-summary-row','画面描述','只改这一幕的动作和细节。后端按模板补齐焦段、运镜和光线。已拍镜头需重拍才生效。','/api/shots/refine',seed],
      ['.story-line','每幕台词','首次生成按规则写台词，讲想喝的理由，避免复述镜头动作。生成后校验字数、短句和商品全名是否恰好出现一次。','/api/creative',seed],
      ['[onclick="regenerateVoiceoverOnly()"]','重新生成口播','重写时额外提供一篇三幕范文。模型模仿语气和结构，保留当前商品事实和已确认的画面。','/api/voiceover',seed],
      ['[onclick="startGeneration()"]','开始生成视频','正式版将确认的预演图逐幕作为首帧或首尾帧提交。未选用预演图的镜头沿用原拍法。演示版只播放样片。','/api/clips/batch',video]
    ],
    3:[
      ['#gen-headline','生成进度','按任务号查询排队、生成和合成进度。打开标注期间暂停演示。','/api/jobs/{id}','轮询'],
      ['.gen-visual-inner','三幕并行生成','每幕单独生成，按拍法使用首帧、主体参考或纯文字。','/api/clips/batch',video,.16,.22],
      ['.gen-card .gen-status-message','镜头描述','视觉暴击流可补充识别商品外观，分镜格式不符时先修复。','/api/clips/batch',seed],
      ['[onclick="cancelGeneration()"]','停止等待','正式版区分回首页和停止等待。已经提交的云端任务仍可能计费。','','前端']
    ],
    4:[
      ['#preview-video-0','成片播放器','拼接三幕，混合口播、配乐并烧录字幕。','/api/compose','FFmpeg',.1,.2],
      ['#preview-video-0','字幕','用词级时间戳同步配音，按语义切分字幕。','/api/tts','Edge TTS',.1,.72],
      ['.director-rhythm','分镜轨','点击任一镜头即可跳转到对应时间。','','前端'],
      ['[data-tweak-button]','重拍这镜','只重拍当前镜头，另两镜复用。','/api/clips/regenerate',video],
      ['[onclick="openExportModal()"]','导出视频','正式版会提示描述已改、尚未重拍的镜头。','','前端'],
      ['.voice-presets','换音色','重新配音再合成，三幕画面不变。','/api/tts','Edge TTS'],
      ['[data-voice-regenerate]','重写口播','AI 重写会参考当前模板的范文，保留分镜和商品事实。手动改台词不调用此接口。','/api/voiceover',seed],
      ['.bgm-card,.bgm-pill','换配乐','复用配音和画面，只重新混音合成。','/api/compose','FFmpeg'],
      ['#publish-copy-card','通用发布文案','结合商品信息和口播生成通用发布文案。','/api/publish-copy',seed,.05,.16]
    ],
    export:[
      ['[data-modal-action=download]','下载 MP4','1080 × 1920，30 帧，H.264 视频与 AAC 音频。','/api/download/{name}','FFmpeg'],
      ['[data-modal-action=xhs]','小红书 / 抖音','切换标签不调用模型。正式版另写时只更新所选平台。','/api/social-copy',seed],
      ['[data-modal-action=regenerate]','重新生成文案','正式版在导出页另写平台稿，预览页的通用稿由 /api/publish-copy 生成。','/api/social-copy',seed]
    ]
  };
  const toggle=document.createElement('button');
  toggle.id='api-toggle';
  toggle.innerHTML='<span aria-hidden="true">&lt;/&gt;</span> 接口标注';
  const shade=document.createElement('div');
  shade.id='api-shade';
  shade.hidden=true;
  shade.innerHTML='<div id="api-pins"></div><aside id="api-info" aria-live="polite"><div class="api-copy"><header><strong></strong><small></small></header><p></p><div class="api-example"></div><footer><code></code><b></b></footer></div></aside>';
  const nav=document.createElement('div');
  nav.id='api-nav';
  nav.hidden=true;
  nav.innerHTML='<button aria-label="上一处">‹</button><output></output><button aria-label="下一处">›</button>';
  document.body.append(shade,toggle,nav);
  const info=$('#api-info'), pins=$('#api-pins');
  const copy=info.firstElementChild;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let steering=false;
  let items=[],current=0,frame=0,release,view;
  const clamp=(x,a,b)=>Math.min(Math.max(x,a),b);
  const screen=()=>$('#export-modal.is-open')?'export':state.step;
  function layout(){
    frame=0;
    if(shade.hidden)return;
    if(screen()!==view)return close();
    const w=innerWidth,h=innerHeight,top=view==='export'?0:$('#app-header').getBoundingClientRect().bottom;
    const dock=view===4?$('.export-dock')?.getBoundingClientRect():null;
    const points=[];
    for(const [i,item] of items.entries()){
      const {5:fx=.08,6:fy=.5}=item.row;
      const rect=item.node.getBoundingClientRect();
      const x=clamp(rect.left+rect.width*fx,20,w-20);
      let y=rect.top+rect.height*fy;
      for(const prior of points)if(Math.abs(x-prior.x)<36&&Math.abs(y-prior.y)<36)y=prior.y+38;
      points.push({x,y});
      item.pin.hidden=y<top+10||y>h-12||rect.right<0||rect.left>w||
        (dock && y>dock.top-10 && !item.node.closest('.export-dock'));
      item.pin.style.left=x+'px';
      item.pin.style.top=y+'px';
      item.pin.classList.toggle('chosen',i===current);
      item.pin.classList.toggle('reverse',x>w-245);
    }
    const {x,y}=points[current],iw=info.offsetWidth,ih=copy.offsetHeight;
    const limit=h-ih-12;
    const options=[[x+32,y-ih/2],[x-iw-32,y-ih/2],[x-iw/2,y+32],[x-iw/2,y-ih-32]];
    const controls=nav.getBoundingClientRect();
    const candidates=options.map(([a,b])=>{
      const l=clamp(a,12,w-iw-12),t=clamp(b,12,limit);
      let cost=(l<controls.right+8&&t+ih>controls.top-8)?15:0;
      points.forEach((pt,i)=>{
        if(!items[i].pin.hidden&&pt.x>l-22&&pt.x<l+iw+22&&pt.y>t-22&&pt.y<t+ih+22)
          cost+=i===current?100:5;
      });
      return {l,t,cost};
    });
    const best=candidates.sort((a,b)=>a.cost-b.cost)[0];
    const visible=!items[current].pin.hidden;
    if(visible){
      info.style.transform=`translate3d(${best.l}px,${best.t}px,0)`;
      info.style.height=ih+'px';
    }
    info.classList.toggle('offscreen',!visible);
  }
  function queue(){if(!shade.hidden&&!frame)frame=requestAnimationFrame(layout)}
  function select(i,scroll=false){
    const next=(i+items.length)%items.length;
    const moving=shade.classList.contains('ready');
    if(moving && next===current)return;
    const dir=i<current?-1:1;
    const animate=moving&&!reduced.matches;
    steering=scroll;
    info.querySelector('.outgoing')?.remove();
    if(animate){
      const previous=copy.cloneNode(true);
      previous.classList.add('outgoing');
      previous.setAttribute('aria-hidden','true');
      info.append(previous);
      const fade=previous.animate([{opacity:1},{opacity:0,transform:'translateX('+(-dir*12)+'px)'}],
        {duration:130,easing:'ease-out',fill:'forwards'});
      fade.onfinish=()=>previous.remove();
    }
    current=next;
    const {node,row:[,title,desc,api,model]}=items[current];
    info.querySelector('strong').textContent=(current+1)+' · '+title;
    info.querySelector('small').textContent='正式版逻辑';
    info.querySelector('p').textContent=desc;
    copy.querySelector('.api-example').textContent=promptNote(title);
    info.querySelector('code').textContent=api;
    info.querySelector('b').textContent=model;
    nav.querySelector('output').textContent=(current+1)+' / '+items.length;
    if(animate){
      copy.getAnimations().forEach(a=>a.cancel());
      copy.animate([{opacity:0,transform:'translateX('+(dir*15)+'px)'},{opacity:1,transform:'none'}],
        {duration:235,delay:50,fill:'backwards',easing:'cubic-bezier(.2,.75,.25,1)'});
      const count=nav.querySelector('output');
      count.getAnimations().forEach(a=>a.cancel());
      count.animate([{opacity:.35,transform:'translateX('+(dir*6)+'px)'},{opacity:1,transform:'none'}],{duration:215,easing:'ease-out'});
    }
    // Avoid moving the page when both annotations are already in view.
    if(scroll){
      const pin=items[current].pin;
      const y=parseFloat(pin.style.top);
      const outside=pin.hidden||y<105||y>innerHeight-90;
      if(outside)node.scrollIntoView({block:'center',inline:'nearest',behavior:animate?'smooth':'instant'});
      else if(view!=='export')window.scrollTo({top:scrollY,behavior:'instant'});
    }
    layout();
  }
  function open(){
    view=screen();
    items=[];
    for(const row of pages[view]){
      let node=$(row[0]);
      if(row[0].startsWith('.home-inspiration'))node=$('.home-inspiration h2')?.offsetWidth?$('.home-inspiration h2'):$('.home-inspiration .sample-select-surface');
      if(row[0]==='.gen-card .gen-status-message')node=node?.parentElement;
      if(!node||!node.getClientRects().length)continue;
      const i=items.length,pin=document.createElement('button');
      pin.className='api-pin';
      pin.textContent=i+1;
      pin.setAttribute('aria-label',row[1]);
      pin.dataset.label=row[3]||row[1];
      pin.onclick=()=>select(i);
      pin.onpointerenter=e=>{if(e.pointerType==='mouse'&&!steering)select(i)};
      pin.onfocus=()=>select(i);
      pins.append(pin);
      items.push({row,node,pin});
    }
    if(!items.length)return;
    window.demoNotesHold=new Promise(resolve=>release=resolve);
    shade.hidden=nav.hidden=false;
    toggle.setAttribute('aria-expanded','true');
    toggle.innerHTML='<span aria-hidden="true">×</span> 关闭标注';
    document.getAnimations().filter(a=>a.animationName==='home-rise').forEach(a=>a.finish());
    layout();
    select(Math.max(0,items.findIndex(x=>!x.pin.hidden)));
    info.getBoundingClientRect();
    shade.classList.add('ready');
  }
  function close(){
    shade.classList.remove('ready');
    info.querySelector('.outgoing')?.remove();
    shade.hidden=nav.hidden=true;
    pins.replaceChildren();
    items=[];
    toggle.innerHTML='<span aria-hidden="true">&lt;/&gt;</span> 接口标注';
    toggle.setAttribute('aria-expanded','false');
    toggle.focus({preventScroll:true});
    release?.();
    window.demoNotesHold=null;
  }
  toggle.setAttribute('aria-expanded','false');
  toggle.onclick=()=>shade.hidden?open():close();
  shade.onclick=e=>{if(e.target===shade)close()};
  nav.firstChild.onclick=()=>select(current-1,true);
  nav.lastChild.onclick=()=>select(current+1,true);
  document.addEventListener('keydown',e=>{
    if(shade.hidden)return;
    e.stopImmediatePropagation();
    if(['Escape','ArrowLeft','ArrowRight','Tab'].includes(e.key))e.preventDefault();
    if(e.key==='Escape')close();
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')select(current+(e.key==='ArrowRight'?1:-1),true);
    if(e.key==='Tab'){
      const controls=[toggle,nav.firstChild,nav.lastChild];
      controls[(controls.indexOf(document.activeElement)+(e.shiftKey?2:1))%3].focus();
    }
  },true);
  shade.addEventListener('pointermove',e=>{
    if(e.movementX||e.movementY)steering=false;
  });
  shade.addEventListener('wheel',event=>{
    if(view==='export')$('#export-modal-content').scrollTop+=event.deltaY;
  });
  window.addEventListener('scroll',queue,true);
  window.addEventListener('resize',queue);
  new ResizeObserver(queue).observe($('#app'));
})();
