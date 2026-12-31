'use strict'

// Only this tiny colour sample is used for glass contrast on file:// pages.
const nightPalette={w:24,h:14,step:3,rgb:Uint8Array.from(atob('GjQoGDcqGzwyUXF4IUE7ETEqh6OkyeTpwcnWvrbFk6O2w8vb7e3u4+zu3Ofxz9PgYGRUJyUnLiY3RUJNLC0yCAgKDQ0PDg0RFSUfFCklFjAuU3J7Hjw4DSkkhqCkw9ras6Srta/Lip2vt9Hg2+3z2Ofy09zrxsHSrKa6QTlOPDxHPkFIDQ0PCwsNDQwQDg0SGiYiIDEuIDY1T2l3IDk2DSQhh5+itLrOq2aOvo3Af5CovsnWwtTYwNfhtb/PcnGKt768b2t0NjNDJSYsBwcKDQ0PDQ0PDg4TGCQkJDUzIzc3Tmd1Jz08Fisphp2hwKbQt3O7q6fHeY2i0tjh3+vn2uvscX+UDh45LzhIiYuUTVBdExEWDAoPDQ0ODw0OERAVFiMpHi8yGi0wS2ByIjQ3EiQkeouXrrbJpJu2hoWRcoSduM3iyd3ryNvnTl93FSE5Eh8yVk1lWFloDwsPDwwTDw0NEw4MExIXGyUwHCwyGCowSExgHikvEB8hSUlcdnqJoquzd3B8a3uWscPh0tXssLTIHCtDFSA3FyI2DQ8eISUuFA8UEAwTDg0PFRAQFhYdJy09His1GicxPk1kHCYvDRgeaHSAo7DBmqu/fJetWmqEoKjA0NPnkZqzFCA2FSA2ExstHSEsJigyDw0SDgwRCwsPEg8RFxghLzZHIyo3Hyc1OkhjHCYyDxcgY3SHipSqhm6PcmiKUF56jpy0u8TWlaK4Hik+Ex00Ex40HyUvMDE7EA8SCgoPCgoOCwoQFRYiLzhHHio2Hi47NkhkGig1DBoiYF96hXOdcmSGbmCBSlh3tsXZ7Pr+y9jhJS5BERovDxcpDxYePT9JJh0jCwoMDA0VDxAYGBspJTZEJSo5MyxCPjZUMiU6GR8sY1VvfkdwYWSFVll4QE9slajO4u74z9jYJzZRDx43DBQlCA4WOj9IKiYxCgsOCw0UDxIeGR8wKy5BNhcuKBEgIBAcIg4dGxYlRk9jWlNvSl95NElgLTxYo7DH6+/xyM3UNkFXKzFLGB8vDBQiLzhFJCc1CQ0VCQwUDRMgGyY6JBYmKg8fKxEjIRMfIhMdLhglOURdQlx2NkdhLT9XJjRJPERXRExhQktlGR8rKSxDFBkoCREhMjNINjBHBQ4YBgoUCREeEiAzIw8dHw4ZNBAkMRchLRUgMRMfNCg/MUVeKThQJDROIS5CISw9IjA/IS09CxEWDRUkDBEmCQ8ZFh8rGCIvFR8qGyg0Gys5Hy88GhYmGRMiIxMmJRguIBcvHhYvJCdCJjdOIS9FHSdIGyc8Hik3DRIWCg4SAgMDDxckEBgqFiArMUNRP1NkTWZ6VXGFVW+AZoCQ'),c=>c.charCodeAt(0))}
const screens=['컴퓨터','휴대폰','iPad 가로','iPad 세로']
const centerCrop=(z=100)=>({x:50,y:50,z})
const iosStandalone=navigator.standalone===true ||
  (matchMedia('(display-mode: standalone)').matches &&
    (/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))
document.documentElement.classList.toggle('iosStandalone',iosStandalone)
function screenIndex(){
  const w=innerWidth,h=innerHeight
  if(/iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)return w>h?2:3
  if(/iPhone|Mobile.*Android|Android.*Mobile/.test(navigator.userAgent)||Math.min(w,h)<=540&&Math.max(w,h)<1000)return 1
  if(navigator.maxTouchPoints>0&&(Math.max(w,h)<=1400||/Android/.test(navigator.userAgent)))return w>h?2:3
  return 0
}
function chosenIndex(config){return /^[0-3]$/.test(String(config?.deviceMode))?+config.deviceMode:screenIndex()}
function deviceName(){
  const i=screenIndex()
  if(i===1&&/iPhone/.test(navigator.userAgent))return 'iPhone'
  if(i>1&&!/iPad|MacIntel/.test(navigator.platform+navigator.userAgent))return screens[i].replace('iPad','태블릿')
  return screens[i]
}
const deviceClass=i=>'device d'+i
function cropFor(config,i=chosenIndex(config)){
  const saved=config.crops?.[i] || (i===3&&config.crops?.[2])
  if(saved)return {...saved}
  if(!config.photo&&backgroundChoice(config)==='night'&&(i===1||i===3))return {x:74,y:50,z:100}
  return centerCrop()
}
function backgroundChoice(config){return config.admin?.night&&config.bg==='night'?'night':'lake'}
function sourceFor(config,fileURL){
  if(fileURL)return fileURL
  if(backgroundChoice(config)==='lake')return 'lake.webp'
  const large=screenIndex()!==1 && (innerWidth*devicePixelRatio>1920||innerHeight*devicePixelRatio>1080)
  return large?'night@2x.webp':'night.jpg'
}
function stock(config){
  return backgroundChoice(config)==='lake'?{ratio:1.6,palette:lakePalette}:{ratio:16/9,palette:nightPalette}
}
function paintWallpaper(el,config,fileURL,crop=cropFor(config),frame){
  const lake=!fileURL&&backgroundChoice(config)==='lake'
  el.classList.toggle('lake',lake)
  el.style.backgroundImage='url("'+sourceFor(config,fileURL)+'")'
  const ratio=fileURL?config.ratio:stock(config).ratio
  return positionPhoto(el,crop,ratio,frame)
}
function topColor(frame,colors,ratio,crop){
  const photo=photoRect(frame,ratio,crop)
  if(photo.y>frame.height*.006||photo.y+photo.height<=0)return 'var(--soft)'
  const {rgb}=photoSampler(frame,colors,ratio,crop)({left:frame.left,top:frame.top,width:frame.width,height:frame.height*.006})
  const color='rgb('+rgb.join(', ')+')'
  return colors===lakePalette && CSS.supports('color','hsl(from red h s l)')?
    'hsl(from '+color+' calc(h + var(--h) - 260) s l)':color
}
// LUNE omits the frame to sample the same thumbnail in both orientations.
// AURA follows the visible crop.
function wallpaperAccent(frame,colors,ratio,crop){
  const {w,h,step,rgb}=colors
  let left=0,top=0,right=w,bottom=h
  if(frame){
    const photo=photoRect(frame,ratio,crop)
    left=Math.max(0,-photo.x*w/photo.width)
    top=Math.max(0,-photo.y*h/photo.height)
    right=Math.min(w,(frame.width-photo.x)*w/photo.width)
    bottom=Math.min(h,(frame.height-photo.y)*h/photo.height)
  }
  if(right<=left||bottom<=top)return null
  const groups=[]
  // Bound the work during a continuous pan or pinch. Muted pixels still count,
  // so monochrome wallpapers have their own natural fallback.
  const size=28
  for(let j=0;j<size;j++){
    const y=Math.floor(top+(j+.5)*(bottom-top)/size)
    for(let i=0;i<size;i++){
      const x=Math.floor(left+(i+.5)*(right-left)/size)
      const k=(y*w+x)*step,r=rgb[k],g=rgb[k+1],b=rgb[k+2]
      const chroma=Math.max(r,g,b)-Math.min(r,g,b)
      const level=.213*r+.715*g+.072*b
      const weight=(.06+Math.min(1,chroma/84))*Math.max(.12,Math.min(1,level/48,(255-level)/48))
      let group,nearest=48*48
      for(const candidate of groups){
        const distance=(candidate.r-r)**2+(candidate.g-g)**2+(candidate.b-b)**2
        if(distance<nearest){nearest=distance;group=candidate}
      }
      if(!group){
        group={r,g,b,score:0}
        groups.push(group)
      }
      group.score+=weight
      const share=weight/group.score
      group.r+=(r-group.r)*share
      group.g+=(g-group.g)*share
      group.b+=(b-group.b)*share
    }
  }
  const {r,g,b}=groups.reduce((best,next)=>next.score>best.score?next:best)
  if(colors!==lakePalette)return [r,g,b]
  // Match the hue-rotate filter applied to the bundled lake before testing contrast.
  const angle=(parseFloat(document.documentElement.style.getPropertyValue('--rotate'))||0)*Math.PI/180
  const c=Math.cos(angle),s=Math.sin(angle),l=.213*r+.715*g+.072*b
  return [l+c*(r-l)+s*(b-l),l+c*(g-l)+s*(.143*r+.14*g-.283*b),l+c*(b-l)+s*(l-r)]
}
function barLuminance([r,g,b]){
  const linear=value=>value<=10.31475?value/3294.6:((value/255+.055)/1.055)**2.4
  return .2126*linear(r)+.7152*linear(g)+.0722*linear(b)
}
function homeColors(style,frame,colors,ratio,crop){
  const accent=wallpaperAccent(frame,colors,ratio,crop)
  if(!accent){
    style.setProperty('--home-edge','var(--soft)')
    style.setProperty('--home-ink','var(--ink)')
    return
  }
  // Soften neon and extreme values, then leave headroom for the translucent icons.
  const mid=(Math.max(...accent)+Math.min(...accent))/2
  const tone=Math.min(226,Math.max(34,mid))
  const saturation=Math.min(1,124/(Math.max(...accent)-Math.min(...accent)||1))
  let rgb=accent.map(channel=>Math.round(tone+(channel-mid)*saturation))
  const dark=barLuminance(rgb)<.19
  while(dark?barLuminance(rgb)>.10:barLuminance(rgb)<.34){
    rgb=rgb.map(channel=>Math.round(.94*channel+(dark?0:255*.06)))
  }
  style.setProperty('--home-edge','rgb('+rgb.join(', ')+')')
  style.setProperty('--home-ink',dark?'white':'#101016')
}
// Continue the first few image rows up into the reserved space, without taking
// pixels away from the crop. The topmost edge stays a uniform, opaque colour.
function extendPhoto(target,name,layer,rect){
  if(!iosStandalone)return
  const {x,y,width,height}=rect
  target.setProperty(name,`var(--soft) ${layer.style.backgroundImage} ${x}px ${y*4}px / ${width}px ${height*4}px no-repeat`)
}
function syncStatusColor(){
  const meta=$('meta[name="theme-color"]')
  const color=getComputedStyle($('#iosEdge')).backgroundColor
  if(meta.content!==color)meta.content=color
}
let loadedWall
function wallSignature(config){
  const source=config.photo?'photo':backgroundChoice(config)
  const tint=source==='lake'?(config.customColor||config.theme):null
  return JSON.stringify([source,tint,config.deviceMode??'auto',screens.map((_,i)=>cropFor(config,i))])
}
async function loadWallpaper(beforeRender=false){
  const request=++wallRequest
  const file=data.photo && await db('media','get','wall')
  if(request!==wallRequest)return
  const next=file?URL.createObjectURL(file):''
  let {palette:colors,ratio}=stock(data)
  if(next){
    const img=new Image()
    img.src=next
    try{await img.decode()}catch(e){URL.revokeObjectURL(next);throw e}
    if(request!==wallRequest){URL.revokeObjectURL(next);return}
    colors=sampleImage(img)
    ratio=img.naturalWidth/img.naturalHeight
  }
  const previous=wallpaper
  wallpaper=next;palette=colors;data.ratio=ratio
  loadedWall=wallSignature(data)
  document.body.classList.toggle('custom',!!wallpaper)
  if(!beforeRender)positionHome()
  if(previous)URL.revokeObjectURL(previous)
}
// GIF placement should show the layout currently selected in Settings before saving.
function homeConfig(){
  return gifPlacement&&page==='home'?draft:data
}
function positionHome(){
  const screen=screenIndex()
  root.classList.add('touch')
  root.classList.toggle('phone',screen===1)
  root.classList.toggle('tablet',screen>=2)
  if(screen>=2){
    const viewport=document.documentElement
    root.style.setProperty('--tablet-safe-bottom',getComputedStyle(viewport).getPropertyValue('--safe-bottom'))
  }
  const isHome=page==='home'
  const config=homeConfig()
  const source=config===data?wallpaper:config.wall
  const shared=!isHome&&data.allPages
  document.body.classList.toggle('wallEverywhere',shared)
  const back=$('#backdrop')
  const crop=cropFor(config)
  back.classList.toggle('wallHidden',!isHome&&!shared)
  back.classList.toggle('homeWall',isHome)
  back.classList.toggle('horizonWall',isHome&&config.homeModel==='horizon')
  const rect=paintWallpaper(back,config,source,crop)
  const {palette:colors,ratio}=source?{palette:config.palette||palette,ratio:config.ratio}:stock(config)
  const frame=back.getBoundingClientRect()
  const rootStyle=document.documentElement.style
  if(isHome&&frame.width&&frame.height){
    homeColors(rootStyle,config.homeModel==='horizon'?null:frame,colors,ratio,crop)
    if(config.homeModel!=='horizon')rootStyle.setProperty('--photo-top',topColor(frame,colors,ratio,crop))
  }
  if(shared&&frame.width&&frame.height){
    rootStyle.setProperty('--home-edge',topColor(frame,colors,ratio,crop))
    extendPhoto(rootStyle,'--edge-photo',back,rect)
  }
  syncStatusColor()
  if(!isHome){
    const bar=$('#app>nav.tabs')
    if(!bar)root.insertAdjacentHTML('beforeend',navigation(page))
    positionGif()
    return
  }
  const wall=$('#app>.home .wall')
  if(!wall)return
  const tabs=wall.parentElement.querySelector('.tabs')
  if(screen>=2&&tabs)root.append(tabs)
  if(screen<2&&root.querySelector(':scope > .tabs'))wall.parentElement.append(root.querySelector(':scope > .tabs'))
  if(gifPlacement)root.querySelector('.tabs').inert=true
  // The viewport layer stays mounted between pages. The home node only measures the scene.
  for(const prop of ['backgroundImage','backgroundPosition','backgroundSize'])wall.style[prop]=back.style[prop]
  rootStyle.setProperty('--home-fill',back.style.backgroundImage)
  rootStyle.setProperty('--home-position',back.style.backgroundPosition)
  rootStyle.setProperty('--home-size',back.style.backgroundSize)
  adaptGlass(wall.parentElement,colors,ratio,crop)
  positionGif()
  positionTodo(wall.parentElement)
}

const todoName='やること'
function todoDialog(){
  const lines=data.todo.items.map(item=>item.text).join('\n')
  modal(todoName+' 설정',`<form id="todoForm">
    <label>한 줄에 하나씩 입력해 주세요.
      <textarea name="todoText" rows="6" spellcheck="false" placeholder="예: 수학 오답 정리">${escapeHTML(lines)}</textarea>
    </label>
    <button class="primary" type="submit">저장</button>
  </form>`)
}
function saveTodos(text){
  const previous=new Map()
  for(const item of data.todo.items){
    if(!previous.has(item.text))previous.set(item.text,[])
    previous.get(item.text).push(item)
  }
  data.todo.items=text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean)
    .map(line=>previous.get(line)?.shift()??{text:line,done:false})
  if(!save())return
  drawTodoItems()
  sheet.close()
}
function drawTodoItems(){
  const list=$('#homeTodo .todoItems')
  if(!list)return
  const top=list.scrollTop
  list.innerHTML=data.todo.items.length?data.todo.items.map(({text,done},index)=>
    `<button type="button" class="todoItem" data-do="toggleTodo:${index}" aria-pressed="${done}"><span>${escapeHTML(text)}</span></button>`
  ).join(''):button('todoSettings',todoName+' 추가','subtle')
  list.scrollTop=top
}
function toggleTodo(index){
  const item=data.todo.items[index]
  if(!data.admin?.todo||!item)return
  item.done=!item.done
  if(save())$(`#homeTodo [data-do="toggleTodo:${index}"]`)?.setAttribute('aria-pressed',String(item.done))
}
function todoBounds(area,layout){
  const maxWidth=area.clientWidth,maxHeight=area.clientHeight
  const width=Math.min(layout.width,maxWidth),height=Math.min(layout.height,maxHeight)
  return {width,height,left:(maxWidth-width)*layout.x,top:(maxHeight-height)*layout.y}
}
function paintTodo(area,layout){
  const {left,top,width,height}=todoBounds(area,layout)
  Object.assign(area.firstElementChild.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
}
function adjustTodo(area,layout,resize,dx,dy){
  const fit=(value,min,max)=>Math.min(Math.max(value,min),max)
  const maxWidth=area.clientWidth,maxHeight=area.clientHeight
  let {left,top,width,height}=todoBounds(area,layout)
  if(resize){
    width=fit(Math.round(width+dx),176,maxWidth-left)
    height=fit(Math.round(height+dy),144,maxHeight-top)
    layout={...layout,width:dx?width:layout.width,height:dy?height:layout.height}
  }else{
    left=fit(left+dx,0,maxWidth-width)
    top=fit(top+dy,0,maxHeight-height)
  }
  return {...layout,x:maxWidth>width?left/(maxWidth-width):layout.x,y:maxHeight>height?top/(maxHeight-height):layout.y}
}
function mountTodo(home){
  home.insertAdjacentHTML('beforeend',`<div class="todoArea">
    <section id="homeTodo" aria-labelledby="todoTitle">
      <h2 id="todoTitle"><button type="button" class="todoMove" data-todo-adjust="move" title="드래그하거나 방향키로 위치 조정">${todoName}${icon('move',17)}</button></h2>
      <div class="todoItems"></div>
      <button type="button" class="todoResize" data-todo-adjust="resize" aria-label="${todoName} 크기 조정" title="드래그하거나 방향키로 크기 조정">${icon('resize',18)}</button>
    </section>
  </div>`)
  const area=home.lastElementChild
  let gesture=null
  const commit=layout=>{
    data.todo.layout=layout
    save()
    paintTodo(area,data.todo.layout)
  }
  area.addEventListener('pointerdown',e=>{
    const handle=e.target.closest('[data-todo-adjust]')
    if(!handle||gesture||!e.isPrimary||e.button!==0)return
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,layout:data.todo.layout,resize:handle.dataset.todoAdjust==='resize'}
    handle.setPointerCapture(e.pointerId)
  })
  const adjusted=e=>adjustTodo(area,gesture.layout,gesture.resize,e.clientX-gesture.x,e.clientY-gesture.y)
  area.addEventListener('pointermove',e=>{
    if(gesture?.id===e.pointerId)paintTodo(area,adjusted(e))
  })
  area.addEventListener('pointerup',e=>{
    if(gesture?.id!==e.pointerId)return
    const layout=adjusted(e)
    const changed=e.clientX!==gesture.x||e.clientY!==gesture.y
    gesture=null
    if(changed)commit(layout)
    else paintTodo(area,data.todo.layout)
  })
  area.addEventListener('lostpointercapture',e=>{
    if(gesture?.id!==e.pointerId)return
    gesture=null
    paintTodo(area,data.todo.layout)
  })
  area.addEventListener('keydown',e=>{
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    const mode=e.target.dataset.todoAdjust
    if(!mode||!direction||gesture)return
    e.preventDefault()
    const step=e.shiftKey?24:8
    commit(adjustTodo(area,data.todo.layout,mode==='resize',direction[0]*step,direction[1]*step))
  })
  drawTodoItems()
  return area
}
function positionTodo(home){
  let area=home.querySelector('.todoArea')
  if(!data.admin?.todo){area?.remove();return}
  area??=mountTodo(home)
  area.inert=!!gifPlacement
  paintTodo(area,data.todo.layout)
}

let resizeFrame,tabletResizeTimer,tabletResizeLimit=Infinity
function refreshLayout(){
  tabletResizeLimit=Infinity
  root.classList.remove('resizing')
  root.style.removeProperty('--tablet-rotation-limit')
  positionHome()
  if(!splash.hidden)syncIntroWall()
  if(page==='settings')stylePreviews()
  if(sheet.open&&$('#homeModels'))paintModelChoices()
  if(sheet.open&&draft&&$('#movePhoto')){
    if(cropMode==='auto'&&deviceIndex!==screenIndex())cropDialog(screenIndex(),'auto')
    else drawCrop()
  }
}
function resizeApp(){
  cancelAnimationFrame(resizeFrame)
  clearTimeout(tabletResizeTimer)
  if(root.classList.contains('tablet')||screenIndex()>=2){
    // Safari emits intermediate viewport sizes during rotation. Crop once after the burst.
    const height=document.documentElement.clientHeight
    if(height>0){
      root.classList.add('resizing')
      tabletResizeLimit=Math.min(tabletResizeLimit,height)
      root.style.setProperty('--tablet-rotation-limit',tabletResizeLimit+'px')
    }
    tabletResizeTimer=setTimeout(()=>{resizeFrame=requestAnimationFrame(refreshLayout)},220)
  }else resizeFrame=requestAnimationFrame(refreshLayout)
}
function watchViewport(){
  window.addEventListener('resize',resizeApp)
  // A WebKit safe-area change can resize just the fixed wallpaper, without a
  // window resize. Observe the real box rather than assuming physical screen size.
  const observer=new ResizeObserver(resizeApp)
  observer.observe($('#backdrop'))
  let recovery
  function recover(){
    clearTimeout(recovery)
    if(document.hidden)return
    recovery=setTimeout(()=>{
      fitSheet()
      resizeApp()
    },80)
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)recover()})
  window.addEventListener('orientationchange',recover)
  for(const name of ['visibilitychange','fullscreenchange','webkitfullscreenchange','webkitendfullscreen']){
    document.addEventListener(name,recover,true)
  }
}

const quickNames={dark:'다크 모드',music:'음악',study:'오늘 공부 시간',date:'오늘 날짜',device:'기기 상태'}
const toggleRow=(id,name,on)=>`<div class="line spread switch"><label for="${id}">${name}</label><input type="checkbox" id="${id}" ${on?'checked':''}></div>`
function settings(){
  draft={...data,controls:{...initial().controls,...data.controls},wall:wallpaper,palette,crops:screens.map((_,i)=>cropFor(data,i))}
  if(!draft.wall)Object.assign(draft,stock(draft))
  return frame('설정',`<section class="glass panel prefs">
    <h2>홈 화면 미리보기</h2>
    <div class="previews"><div class="currentDevice"><div class="device" inert></div><small></small>${button('adjustCurrent','','coverBtn','사진 위치 조정 열기')}</div></div>
    <div class="line center wallActions"><label class="pill upload">${icon('camera',18)}배경 선택<input type="file" accept="image/*" id="wallFile"></label>${button('resetWall','기본 배경')}${button('homeModels','Model')}</div>
    <div class="cropAction">${button('adjustCurrent','사진 위치 조정','subtle')}</div>
    ${toggleRow('allPages','모든 화면에 배경 적용',data.allPages)}
    ${toggleRow('glassMode','Liquid Glass Mode',data.glassMode)}
    <hr><div class="palettes">${colorPicker('color','테마 색상',themeHex,data.customColor)}${colorPicker('introColor','시작 화면 배경',introHex,data.launchColor)}</div>
    ${toggleRow('dark','다크 모드',data.dark)}
    <div class="line center">${button('storeTheme','테마 저장하기')+button('themes','테마 불러오기')}</div>
    <hr><label class="titleField">시작 화면 이름<input id="appTitle" type="text" maxlength="28" value="${escapeHTML(data.title||appName)}" placeholder="L.Scheduler"></label>
    <div class="line spread switch"><label for="intro">시작 애니메이션</label><div class="line">${button('replay',icon('play',14)+'미리보기','subtle')}<input type="checkbox" id="intro" ${data.intro?'checked':''}></div></div>
    <hr><div class="line spread"><b id="settingsDateLabel">수능 시험일</b>${examDateField('settingsDate')}</div>
    ${toggleRow('late','자정 이후 일정 <small id="cutoff"></small>',data.late)}
    <details class="quickSettings"><summary>간편 모드 설정 <span class="disclosureArrow" aria-hidden="true">▸</span></summary>
      ${Object.entries(quickNames).map(([k,name])=>toggleRow('quick-'+k,name,draft.controls[k]??true)).join('')}
      <div id="quickChatSetting" ${data.admin?.chat?'':'hidden'}>${toggleRow('quick-chat','대화로 바로가기',draft.controls.chat??true)}</div>
      <div id="quickGifSetting" ${data.admin?.gif?'':'hidden'}>${button('gifSettings','GIF 설정 '+icon('next',17),'quickSettingAction')}</div>
      <div id="quickMerrySetting" ${data.admin?.merry?'':'hidden'}>${button('merrySettings','메리 노래 '+icon('next',17),'quickSettingAction')}</div>
    </details>
    <hr><div class="line spread storage"><small>기록과 사진은 이 기기의 현재 브라우저에 저장됩니다.</small>${button('resetData','기록 초기화','subtle danger')}</div>
    <section class="calendarTransfer">
      <h3>캘린더 일정</h3>
      <div class="line">${button('exportPlan','내보내기','pill')}${button('importPlan','가져오기','pill')}</div>
      <input hidden type="file" id="planFile" accept=".json,application/json">
    </section>
    <details class="adminSettings"><summary>CORD <span class="disclosureArrow" aria-hidden="true">▸</span></summary>
      <input id="adminCode" type="text" aria-label="CORD" autocomplete="off">
      <div id="adminFeature"></div>
    </details>
    </section>`,button('apply','저장','primary'))
}
// Preserve the key used in saved settings and themes when renaming a model.
const homeModels={aura:'AURA',horizon:'LUNE'}
function showHomeModels(){
  const options=Object.entries(homeModels).map(([id,name])=>`
    <div class="modelChoice">
      <div class="device" inert>${home(draft,true,id)}</div>
      <button type="button" data-do="pickHomeModel:${id}" aria-pressed="${draft.homeModel===id}">
        ${name}<span>${icon('done',14)}</span>
      </button>
    </div>`).join('')
  modal('Model',`<div id="homeModels">${options}</div>`,false,true)
  paintModelChoices()
}
function paintModelChoices(){
  const crop=draft.crops[chosenIndex(draft)]
  for(const box of sheet.querySelectorAll('#homeModels .device')){
    box.className=deviceClass(screenIndex())
    paintPreview(box,crop)
  }
}
function fitPreview(box,editIndex=null){
  const home=box.querySelector('.home')
  if(!home)return
  // Only the editor can simulate a different device. Settings always shows the
  // selected crop as it will be drawn on this screen, even with a manual preset.
  const current=screenIndex(),index=editIndex??current,simulate=index!==current
  const frame=$('#backdrop').getBoundingClientRect()
  const top=simulate?0:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--home-top'))||0
  // A desktop scrollbar on Settings disappears when returning to Home.
  const width=simulate?[1440,390,1194,834][index]:current===0?innerWidth:frame.width
  const height=simulate?[900,845,834,1194][index]:frame.bottom
  const bottom=simulate?0:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-bottom'))||0
  const px=n=>n/width*100+'cqw'
  const min=Math.min(width,height),phone=index===1
  const tablet=index===2&&matchMedia('(min-width:768px) and (min-height:520px) and (any-pointer:coarse)').matches
  const holder=editIndex===null?box.parentElement:box
  holder.style.setProperty('--shape',width/height)
  home.style.setProperty('--home-top',px(top))
  home.style.setProperty('--safe-bottom',px(bottom))
  const barHeight=phone?(height<=480&&width>height?44:54):56
  const topBarHeight=Math.min(48,barHeight)
  home.style.setProperty('--top-bar-height',px(topBarHeight))
  home.style.setProperty('--bar-height',px(barHeight))
  home.style.setProperty('--symbol',px(phone?(height<=480&&width>height?21:Math.min(24,Math.max(21,width*.059))):24))
  home.style.setProperty('--handle',px(44))
  const handle=home.querySelector('.sideLines')
  if(tablet)handle.style.cssText='width:'+px(76)+';padding:0 '+px(24)+' 0 '+px(18)
  else handle.removeAttribute('style')
  const badge=home.querySelector('.countdown')
  const edge=Math.min(36,Math.max(18,min*.031))
  badge.style.fontSize=px(Math.min(24,Math.max(18,min*.026)))
  if(home.classList.contains('horizon'))return {width,height:height-top-topBarHeight}
  Object.assign(badge.style,{left:px(edge),top:px(edge+top),minHeight:px(Math.min(56,Math.max(44,min*.064)))})
  return {width,height}
}
function paintPreview(box,crop,editIndex){
  const frame=fitPreview(box,editIndex)
  const wall=box.querySelector('.wall')
  if(!wall)return
  const rect=paintWallpaper(wall,draft,draft.wall,crop,frame)
  const home=wall.parentElement
  const lune=home.classList.contains('horizon')
  if(lune)home.style.setProperty('--home-fill',wall.style.backgroundImage)
  homeColors(home.style,lune?null:frame,draft.palette,draft.ratio,crop)
  adaptGlass(home,draft.palette,draft.ratio,crop)
  return rect
}
function stylePreviews(){
  const i=chosenIndex(draft),box=$('.previews .device')
  box.className=deviceClass(screenIndex())
  const description=i===screenIndex()?deviceName():deviceName()+' · '+screens[i]+' 구도'
  box.nextElementSibling.textContent=description+' · '+homeModels[draft.homeModel]
  paintPreview(box,draft.crops[i])
  syncStatusColor()
}
function updateCutoff(){
  $('#cutoff').textContent=$('#late').checked?'07:00 – 02:00':'07:00 – 00:00'
}
document.addEventListener('change',e=>{
  if(!draft)return
  const {id,checked}=e.target
  if(id.startsWith('quick-')){draft.controls[id.slice(6)]=checked;preview()}
  if(id==='dark'||id==='allPages'||id==='glassMode'){draft[id]=checked;preview()}
  if(id==='late')updateCutoff()
})
function appearance(config){
  const {theme,customColor,launchColor,dark,allPages,glassMode,crops,ratio,bg,deviceMode,homeModel}=config
  return {theme,customColor,launchColor,dark,allPages,glassMode,crops,ratio,bg,deviceMode,homeModel}
}
function chooseWallpaper(bg){
  if(draft.file)URL.revokeObjectURL(draft.wall)
  Object.assign(draft,{bg,wall:'',file:null,photo:false,crops:null},stock({bg,admin:draft.admin}))
  draft.crops=screens.map((_,i)=>cropFor(draft,i))
}
function askTheme(){
  modal('테마 저장하기',`<form id="themeForm"><label>테마 이름<input id="themeName" maxlength="32" required autofocus></label><button class="primary">저장</button></form>`)
}
async function storeTheme(){
  const name=$('#themeName').value.trim()
  if(!name)return $('#themeName').focus()
  const settings=appearance(draft)
  const file=draft.wall?(draft.file||await db('media','get','wall')):null
  await db('media','put',{name,settings,file},'theme-'+crypto.randomUUID())
  sheet.close();toast('테마를 저장했어요.')
}
async function showThemes(){
  const keys=(await db('media','getAllKeys')).filter(k=>String(k).startsWith('theme-'))
  const list=[]
  clearUrls()
  for(const k of keys){
    const saved=await db('media','get',k)
    if(saved)list.push([k,saved.name,saved.file?url(saved.file):sourceFor({...saved.settings,admin:data.admin})])
  }
  if(page!=='settings')return
  modal('테마 불러오기',list.length?list.map(([k,name,src])=>`<div class="savedTheme" data-theme="${k}">${button('loadTheme:'+k,`<img alt="" src="${src}"><b>${escapeHTML(name)}</b>${icon('next',17)}`,'themeRow')}${button('deleteTheme:'+k,'삭제','subtle danger themeDelete')}</div>`).join(''):'<p>저장한 테마가 없어요.</p>')
}
async function deleteTheme(id){
  const saved=await db('media','get',id)
  if(!saved||!confirm('저장한 테마 “'+saved.name+'”을 삭제할까요?'))return
  await db('media','delete',id);await showThemes();toast('테마를 삭제했어요.')
}
let themeSwipe=null
let themeSwiped=false
document.addEventListener('pointerdown',e=>{
  const row=e.target.closest('.savedTheme:has(.themeDelete)')
  if(row)themeSwipe={row,x:e.clientX,y:e.clientY}
})
document.addEventListener('pointerup',e=>{
  if(!themeSwipe)return
  const {row,x,y}=themeSwipe;themeSwipe=null
  if(Math.abs(e.clientY-y)>45)return
  if(e.clientX-x< -35){row.classList.add('revealed');themeSwiped=true}
  if(e.clientX-x>35){row.classList.remove('revealed');themeSwiped=true}
  if(themeSwiped)setTimeout(()=>themeSwiped=false,400)
})
document.addEventListener('click',e=>{
  if(themeSwiped&&e.target.closest('.themeRow')){e.preventDefault();e.stopImmediatePropagation();themeSwiped=false}
},true)
// Each directory display value is stored as base64(12-byte IV + AES-GCM ciphertext + 16-byte tag).
const cordDirectorySalt='0ZbjMSwfaMyh82f7fpU0oA=='
const adminCords=[
  {
    key:'gif',id:'adminGif',label:'GIF 허용',
    hint:'GIF를 켜면 각 화면의 GIF를 설정할 수 있습니다.',
    sealed:'p/ZbsWBMFfrNZXkwjBFEAXd8Ipb213lQ8LqAXLAwzl5SeglEc7U='
  },
  {
    key:'chat',id:'adminChat',label:'대화로 바로가기',
    sealed:'sqcj4gwn9ub0ma0Pk0ufpfg9UnY2CBkAPn8vVKplH0zRLrlkU8dyhVQe+EVTZnT44mI='
  },
  {
    key:'night',id:'adminNight',label:'철야의 노래',
    sealed:'G5sPTimotGCK6JMNrxlQD5Si9NXxeTOFqXuylCPcIM6mxFholoG8OLi4YnA='
  },
  {
    key:'todo',id:'adminTodo',cord:'할일',label:todoName,
    sealed:'4IqmY167MtQ0e7sww4opXG4wWy/tpZHUR2Zi1buccecKCQ=='
  },
  {
    key:'merry',id:'adminMerry',label:'메리 노래',
    sealed:'2C5S2BN2Fo730eXS0zMsuqLNvHt8ZV77Ak/TAvJRx3vQmG8KpYKl7H4='
  },
  {label:'나가기',command:'exitApp',sealed:'rA1TEIgsuAEIh1IYu/PFnTrTJX0u+xBSaQq/yAvlO0pM0B2+Og=='}
]
const cordBytes=new TextEncoder()
const decodeCordBytes=value=>Uint8Array.from(atob(value),char=>char.charCodeAt(0))
const normalizeCord=value=>value.trim().replace(/\s+/g,' ').toLowerCase()
function adminFeature(){
  const field=$('#adminCode'),panel=$('#adminFeature')
  if(!field||!panel)return
  panel.replaceChildren()
  const code=normalizeCord(field.value)
  if(code==='lumoda'){
    panel.innerHTML=`<form id="cordDirectoryForm">
      <label for="cordPin">목록 비밀번호</label>
      <div class="line">
        <input id="cordPin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required aria-describedby="cordPinStatus">
        <button class="primary" type="submit">확인</button>
      </div>
      <small id="cordPinStatus" role="status"></small>
    </form>`
    return
  }
  const feature=adminCords.find(entry=>normalizeCord(entry.cord??entry.label)===code)
  if(feature?.command){
    panel.innerHTML=button(feature.command,'확인','primary')+(isShortcutIPad()?`
      ${toggleRow('ipadExitShortcut','Apple 단축어로 홈 화면 이동',data.ipadExitShortcut)}
      <small>단축어 앱에서 ‘L.Scheduler 나가기’를 만들고 ‘홈 화면으로 이동’ 동작을 넣어 주세요.</small>`:'')
    return
  }
  if(feature){
    panel.innerHTML=toggleRow(feature.id,feature.label,data.admin?.[feature.key])+
      (feature.hint?`<small>${feature.hint}</small>`:'')
  }
}
function isShortcutIPad(){
  return /iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
}
function exitApp(){
  if($('#appExitScreen')||page!=='settings'||!$('.adminSettings')?.open||
    normalizeCord($('#adminCode')?.value||'')!=='나가기')return
  document.dispatchEvent(new Event('schedulerexit'))
  const dialog=document.createElement('dialog')
  dialog.id='appExitScreen'
  dialog.setAttribute('aria-labelledby','appExitTitle')
  dialog.innerHTML='<h2 id="appExitTitle">L.Scheduler</h2><p>앱을 다시 열 수 있어요.</p><button type="button" class="primary">앱 열기</button>'
  let wasHidden=false
  const onVisibility=()=>{
    if(document.hidden)wasHidden=true
    else if(wasHidden)dialog.close()
  }
  dialog.querySelector('button').addEventListener('click',()=>dialog.close())
  dialog.addEventListener('close',()=>{
    document.removeEventListener('visibilitychange',onVisibility)
    dialog.remove()
    go('home')
  },{once:true})
  document.addEventListener('visibilitychange',onVisibility)
  document.body.append(dialog)
  dialog.showModal()
  if(isShortcutIPad()&&data.ipadExitShortcut)location.href='shortcuts://run-shortcut?name='+encodeURIComponent('L.Scheduler 나가기')
}
async function openCordDirectory(form){
  const pin=form.querySelector('#cordPin')
  const submit=form.querySelector('button')
  const status=form.querySelector('#cordPinStatus')
  if(submit.disabled)return
  if(!crypto.subtle){
    status.textContent='목록은 로컬 파일이나 보안 연결에서 열어 주세요.'
    return
  }
  submit.disabled=pin.disabled=true
  const supplied=cordBytes.encode(pin.value)
  pin.value=''
  pin.removeAttribute('aria-invalid')
  status.textContent='비밀번호를 확인하고 있어요.'
  try{
    const material=await crypto.subtle.importKey('raw',supplied,'PBKDF2',false,['deriveKey'])
    const key=await crypto.subtle.deriveKey({
      name:'PBKDF2',salt:decodeCordBytes(cordDirectorySalt),iterations:600000,hash:'SHA-256'
    },material,{name:'AES-GCM',length:256},false,['decrypt'])
    const decoder=new TextDecoder()
    const cords=await Promise.all(adminCords.map(async ({sealed})=>{
      const payload=decodeCordBytes(sealed)
      const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:payload.subarray(0,12)},key,payload.subarray(12))
      return decoder.decode(plain)
    }))
    if(!form.isConnected||!form.closest('details').open)return
    const title=document.createElement('h3')
    title.textContent='관리 CORD 목록'
    title.tabIndex=-1
    const list=document.createElement('ul')
    for(const cord of cords){
      const item=document.createElement('li')
      const name=document.createElement('span')
      name.textContent=cord
      const copy=document.createElement('button')
      copy.type='button'
      copy.className='subtle'
      copy.textContent='복사'
      copy.setAttribute('aria-label',cord+' 복사')
      copy.addEventListener('click',()=>copyCord(cord,copy))
      item.append(name,copy)
      list.append(item)
    }
    const developer=document.createElement('button')
    developer.type='button'
    developer.id='devModeButton'
    developer.className='pill'
    developer.textContent='개발자 모드'
    developer.addEventListener('click',()=>openLiveDeveloper(developer))
    form.replaceWith(title,list,developer)
    title.focus()
  }catch(error){
    if(!form.isConnected||!form.closest('details').open)return
    submit.disabled=pin.disabled=false
    if(error.name==='OperationError'){
      pin.setAttribute('aria-invalid','true')
      status.textContent='비밀번호가 맞지 않아요.'
    }else status.textContent='목록을 열 수 없어요. 다시 시도해 주세요.'
    pin.focus()
  }finally{
    supplied.fill(0)
  }
}
async function copyCord(cord,button){
  try{
    if(!navigator.clipboard?.writeText)throw new Error('Clipboard API unavailable')
    await navigator.clipboard.writeText(cord)
  }catch{
    if(!button.isConnected)return
    const field=document.createElement('textarea')
    field.value=cord
    field.readOnly=true
    field.className='cordClipboard'
    button.after(field)
    field.select()
    field.setSelectionRange(0,field.value.length)
    let copied=false
    try{copied=document.execCommand('copy')}catch{}
    field.remove()
    button.focus()
    if(!copied)return toast('CORD 글자를 선택해 복사해 주세요.')
  }
  toast('CORD를 복사했어요.')
}
document.addEventListener('submit',e=>{
  if(e.target.id!=='cordDirectoryForm')return
  e.preventDefault()
  openCordDirectory(e.target)
})
document.addEventListener('toggle',e=>{
  const section=e.target
  if(!section.matches('.adminSettings')||section.open)return
  section.querySelector('#adminCode').value=''
  section.querySelector('#adminFeature').replaceChildren()
},true)

const merryTracks=[{
  id:'merry-final-confession',
  title:'지구 최후의 고백을 (地球最後の告白を) - kemu',
  src:'merry-final-confession.m4a',
  cover:'merry-final-confession.webp'
}]
function merrySettings(){
  if(!data.admin?.merry||page!=='settings')return
  modal('메리 노래',`<div class="merrySettings">
    <p>음악의 재생 목록에서 곡을 선택할 수 있어요.</p>
    <ul>${merryTracks.map(({title})=>`<li><span>${escapeHTML(title)}</span></li>`).join('')}</ul>
  </div>`)
}
async function loadTheme(id){
  const saved=await db('media','get',id)
  if(!saved||!draft)return
  if(draft.file)URL.revokeObjectURL(draft.wall)
  const file=saved.file
  Object.assign(draft,{homeModel:'aura',glassMode:false},saved.settings,{photo:!!file,file,wall:file?URL.createObjectURL(file):''})
  if(file){
    const img=new Image()
    img.src=draft.wall
    await img.decode()
    draft.ratio=img.naturalWidth/img.naturalHeight
    draft.palette=sampleImage(img)
  }else Object.assign(draft,stock(draft))
  $('#dark').checked=draft.dark
  $('#allPages').checked=draft.allPages
  $('#glassMode').checked=draft.glassMode
  sheet.close();clearUrls();preview();toast('설정을 저장하면 적용돼요.')
}
async function resetApp(){
  if(!confirm('모든 일정, 공부 기록, 오답노트, 사진, 테마와 설정을 삭제하고 처음 상태로 되돌릴까요? 이 작업은 취소할 수 없습니다.'))return
  ++introRun
  splash.setAttribute('data-resetting','')
  splash.classList.remove('play','ready','paused')
  splash.hidden=false
  try{
    const conn=await dbReady
    await new Promise((resolve,reject)=>{
      const tx=conn.transaction(['notes','media'],'readwrite')
      for(const name of ['notes','media'])tx.objectStore(name).clear()
      tx.oncomplete=resolve
      tx.onabort=()=>reject(tx.error)
    })
    localStorage.removeItem(storageKey)
    location.reload()
  }catch(error){
    splash.hidden=true
    splash.removeAttribute('data-resetting')
    throw error
  }
}
