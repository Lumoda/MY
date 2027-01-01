'use strict'
const $ = sel => document.querySelector(sel)
const root = $('#app'), sheet = $('#sheet')
const days = [...'일월화수목금토']
const fmt = (day,year=false)=>`${year?day.slice(0,4)+'년 ':''}${+day.slice(5,7)}월 ${+day.slice(8)}일 (${days[date(day).getDay()]})`
const timeLabel = h=>pad(h%24)+':00'
const escapeHTML = str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
$('#releaseNumber').textContent=schedulerRelease
const paths={
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  trash:'<path d="M4 6h16m-11 0V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7"/>',
  merge:'<rect x="4.5" y="4" width="15" height="16" rx="4"/><path d="M9 9h6m-6 6h6"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M7.8 3v4m8.4-4v4M3 10h18M8 14h.3m3.7 0h.3m3.7 0h.3M8 17.5h.3m3.7 0h.3"/>',
  timer:'<circle cx="12" cy="13.5" r="8.3"/><path d="M10 2h4m-2 0v3m6.5 2.5 1.7-1.7M12 13.5l3-4"/><circle cx="12" cy="13.5" r=".65"/>',
  notes:'<path d="M18 6V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3M2.5 8h3m-3 4h3m-3 4h3M9 7h4m-4 4h2"/><path d="m11 17 1-3 7.1-7.1a1.45 1.45 0 0 1 2 2L14 16z"/>',
  today:'<circle cx="5" cy="6" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="5" cy="18" r="2"/><path d="M11 6h10M11 12h10M11 18h10"/><circle cx="5" cy="6" r=".6" fill="currentColor"/>',
  stats:'<rect x="3" y="13" width="3.6" height="8" rx="1.4"/><rect x="10.2" y="8" width="3.6" height="13" rx="1.4"/><rect x="17.4" y="3" width="3.6" height="18" rx="1.4"/>',
  settings:'<circle cx="12" cy="12" r="3.3"/><path d="M10.5 2h3l.7 2.4 1.7.7L18 4l2 2-1.1 2.1.7 1.7 2.4.7v3l-2.4.7-.7 1.7L20 18l-2 2-2.1-1.1-1.7.7-.7 2.4h-3l-.7-2.4-1.7-.7L6 20l-2-2 1.1-2.1-.7-1.7-2.4-.7v-3l2.4-.7.7-1.7L4 6l2-2 2.1 1.1 1.7-.7z"/>',
  back:'<path d="m15 5-7 7 7 7"/>', next:'<path d="m9 5 7 7-7 7"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>', add:'<path d="M12 4v16M4 12h16"/>',
  move:'<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  resize:'<path d="M9 19 19 9m-5 0h5v5m-10 0v5h5"/>',
  done:'<path d="m4 12 5 5L20 6"/>', lock:'<path d="M2 19 9 5m0 14 7-14m0 14 6-14"/>',
  home:'<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
  homeFill:'<path fill="currentColor" stroke-width="2.3" d="M2.7 10.2 10.6 3a2 2 0 0 1 2.8 0l7.9 7.2V20a1 1 0 0 1-1 1h-5.8v-6a2.5 2.5 0 0 0-5 0v6H3.7a1 1 0 0 1-1-1Z"/>',
  camera:'<path d="M8 6l2-3h4l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="4"/>',
  play:'<path d="M6 4v16l14-8z" fill="currentColor"/>',stop:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
  needle:'<path d="M12 0C11.4 6 10.9 9.8 9.6 12c1.3 2.2 1.8 6 2.4 12 .6-6 1.1-9.8 2.4-12C13.1 9.8 12.6 6 12 0Z" fill="currentColor" stroke="none"/>'
}
function icon(name,size=22){
  const shine=document.documentElement.classList.contains('glassMode')&&size>=16
    ?`<g class="gleam" transform="translate(0 -.48)">${paths[name]}</g>`:''
  return `<svg class="glyph" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths[name]}${shine}</svg>`
}
const button=(action,label,cls='pill',aria='')=>`<button type="button" data-do="${action}" class="${cls}" ${aria?'aria-label="'+aria+'" title="'+aria+'"':''}>${label}</button>`
const circle=(action,name,label)=>button(action,icon(name),'circle glass',label)
const empty=(name,txt,action='',label='')=>`<div class="empty">${icon(name,42)}<p>${txt}</p>${action?button(action,label):''}</div>`
function screenTime(inCalendar=false){
  return `<button type="button" data-do="${inCalendar?'timeMode':'stats'}" class="pill screenTime" ${inCalendar?`aria-pressed="${timeMode}"`:''}>${icon('stats',17)}<span>스크린 타임</span></button>`
}
const menu={calendar:'캘린더',today:'오늘의 일정',timer:'타이머',notes:'오답노트',stats:'공부 기록',settings:'설정'}
let timeMode=false, timeDay=null
const storageKey='lumoda.v1'
let data=initial(), toastTimeout, wallpaper='', page='home', month, selected, report, subjectId, blocking=false
let civil=key(), today=studyDay(), draft, noteUrls=[]
function toast(msg){
  const el=$('#toast')
  el.textContent=msg
  el.showPopover?.()
  clearTimeout(toastTimeout)
  toastTimeout=setTimeout(()=>{el.hidePopover?.();el.textContent=''},3000)
}
function read(){
  try { data={...initial(),...JSON.parse(localStorage.getItem(storageKey))} }
  catch {toast('브라우저의 저장 권한을 확인해 주세요.')}
}
function save(){
  try {localStorage.setItem(storageKey,JSON.stringify(data));return true}
  catch {read();toast('저장할 공간이나 권한이 부족해요.');return false}
  finally {if(scheduledStart!==data.start)scheduleTick()}
}
const dbReady=firstPaint.then(()=>new Promise((resolve,reject)=>{
  const req=indexedDB.open('Lumoda',2)
  req.onupgradeneeded=event=>{
    if(event.oldVersion===0){
      req.result.createObjectStore('media')
      req.result.createObjectStore('notes',{keyPath:'id'})
    }
    req.transaction.objectStore('notes').createIndex('subject','subject')
  }
  req.onsuccess=()=>{
    const conn=req.result
    conn.onversionchange=()=>conn.close()
    resolve(conn)
  }
  req.onblocked=()=>reject(new Error('Lumoda storage is blocked'))
  req.onerror=()=>reject(req.error)
}))
dbReady.catch(()=>toast('사진과 메모를 저장하려면 브라우저 저장 권한이 필요해요.'))
// Some temporary WebKit stores support ArrayBuffer but reject Blob writes.
// Keep the original bytes, type and file name. Normal stores keep native Blobs.
async function packAttachment(value){
  if(Array.isArray(value))return Promise.all(value.map(packAttachment))
  if(value instanceof Blob)return {schedulerBytes:await value.arrayBuffer(),type:value.type,
    name:value.name,lastModified:value.lastModified}
  if(value?.file instanceof Blob)return {...value,file:await packAttachment(value.file)}
  if(Array.isArray(value?.files))return {...value,files:await packAttachment(value.files)}
  return value
}
function unpackAttachment(value){
  if(Array.isArray(value))return value.map(unpackAttachment)
  if(value?.schedulerBytes instanceof ArrayBuffer){
    const {schedulerBytes,type,name,lastModified}=value
    return name===undefined?new Blob([schedulerBytes],{type}):new File([schedulerBytes],name,{type,lastModified})
  }
  if(value?.file?.schedulerBytes)return {...value,file:unpackAttachment(value.file)}
  if(Array.isArray(value?.files))return {...value,files:unpackAttachment(value.files)}
  return value
}
async function writeAttachment(value,write){
  try{return await write(value)}
  catch(error){
    if(!['UnknownError','DataCloneError'].includes(error?.name))throw error
    const files=Array.isArray(value)?value:[value]
    if(!files.some(item=>item instanceof Blob||item?.file instanceof Blob||item?.files?.some(file=>file instanceof Blob)))throw error
    return write(await packAttachment(value))
  }
}
async function db(store,op,...args){
  const conn=await dbReady
  const request=(...values)=>new Promise((resolve,reject)=>{
    const tx=conn.transaction(store,op.startsWith('get')?'readonly':'readwrite')
    const req=tx.objectStore(store)[op](...values)
    tx.oncomplete=()=>resolve(req.result)
    tx.onabort=()=>reject(tx.error)
  })
  if(op==='put')return writeAttachment(args[0],value=>request(value,...args.slice(1)))
  const result=await request(...args)
  return op==='get'||op==='getAll'?unpackAttachment(result):result
}
async function notesForSubject(subject){
  const conn=await dbReady
  return new Promise((resolve,reject)=>{
    const request=conn.transaction('notes').objectStore('notes').index('subject').getAll(subject)
    request.onsuccess=()=>resolve(unpackAttachment(request.result))
    request.onerror=()=>reject(request.error)
  })
}
const themes=['라벤더','블루','민트','로즈','피치']
const themeHex=['#7443cf','#2863c2','#137764','#b42c75','#b34817']
const introHex=['#e3d9ff','#cfe4ff','#bbf1df','#ffdbed','#ffe1d0']
const appName='L.Scheduler'
function colorInfo(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
  const max=Math.max(r,g,b),d=max-Math.min(r,g,b)
  const sector=!d?0:max===r?(g-b)/d:max===g?2+(b-r)/d:4+(r-g)/d
  return {hue:Math.round((sector*60+360)%360),light:r*.213+g*.715+b*.072}
}
// An offline colour sample of lake.webp. A file:// image can't be read back from canvas.
const lakePalette={w:16,h:12,step:3,rgb:Uint8Array.from(atob('qprkrJvlrp3msJ/nsqHptaTruKfsuaftuKbstqXrtKPqsqDpsJ7nrp3nrZzmrJvls6PqtqXruKfsuqrsva3vwbDwxbXzyLf0x7b0xbTywbDwva3uu6vtuKjstqXrtKTqxLTyv7DwwbLxxbXyybn1zr741MT618j72Mn71MX5z8D3y7v1yrv0w7TywbLxx7jz2cr618n508T308T52Mn73c/849b959r959r95Nj939L82cv708X40cL42sv528z60sT31sf45Nf959r95dj96t798OT99Oj99On98eb97OD95tr94tX85Nf84dT81sj5u6vqxLPu3tD46t389On+9+z9+vD9/PP++/L++fD+9uz99ev+8uf+7eH+18j3yLnxo5LbwK/uxrbvwrLt39D48OT9+e/+/vf+//n+/vb/9+3+5tr50sPyy7rvuqnpq5rhZVmhinrDrZzhuKfquajpwa/t2Mf36Nr77d/739D408P1x7bxuajqs6Lln4/UeWuyVUyQXVKac2WtinvEo5LYuqnqwbDtybjxy7rzybjyxbTvuqnnmYnQdWexYFWdVkuSXFKZZlmkeWq1jHzHoJDYt6boxLPu0sL01sb2zLzzwLDtr57jkYHNdWezaFulXVGaeGu2lYXOrp3ir5/kwrLt0MDz49P78+b+9un95tf72Mn4xbXvs6PnrJzhkILNdmi0nY7apZXdsqPktabmwbLtxrfwz7/z2sr33c330sL1yLnwv7Dsuarpt6foppffoZLc'),c=>c.charCodeAt(0))}
let palette=lakePalette, wallRequest=0
function sampleImage(img){
  const c=document.createElement('canvas')
  c.width=c.height=80
  const ctx=c.getContext('2d')
  ctx.fillStyle='#f1ebff'
  ctx.fillRect(0,0,80,80)
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(img,0,0,80,80)
  return {w:80,h:80,step:4,rgb:ctx.getImageData(0,0,80,80).data}
}
// Project the visible crop back to the source, including when an iPad rotates.
function photoSampler(frame,colors,ratio,crop){
  const stock=colors===lakePalette
  const {width,height,x,y}=photoRect(frame,ratio,crop)
  const left=frame.left+x,top=frame.top+y
  const {w,h,step,rgb}=colors
  return function region(rect){
    let r=0,g=0,b=0,lo=255,hi=0
    for(let j=0;j<12;j++){
      const y=Math.min(h-1,Math.max(0,Math.floor((rect.top-top+rect.height*(j+.5)/12)*h/height)))
      for(let i=0;i<12;i++){
        const x=Math.min(w-1,Math.max(0,Math.floor((rect.left-left+rect.width*(i+.5)/12)*w/width)))
        const px=rect.left+rect.width*(i+.5)/12,py=rect.top+rect.height*(j+.5)/12
        if(px<left||px>=left+width||py<top||py>=top+height){
          r+=245;g+=243;b+=250;hi=250;lo=Math.min(lo,243);continue
        }
        const k=(y*w+x)*step
        r+=rgb[k];g+=rgb[k+1];b+=rgb[k+2]
        const level=.213*rgb[k]+.715*rgb[k+1]+.072*rgb[k+2]
        lo=Math.min(lo,level);hi=Math.max(hi,level)
      }
    }
    r=Math.round(r/144);g=Math.round(g/144);b=Math.round(b/144)
    const light=.213*r+.715*g+.072*b
    const color='rgb('+[r,g,b].join(', ')+')'
    const tint=stock?'hsl(var(--h) 67% '+Math.round(light/2.55)+'%)':color
    return {light,tint,rgb:[r,g,b],range:hi-lo}
  }
}
function adaptGlass(box,colors,ratio,crop){
  if(!box || !colors)return
  const frame=box.querySelector('.wall').getBoundingClientRect()
  if(!frame.width || !frame.height)return
  const region=photoSampler(frame,colors,ratio,crop)
  const scene=region(frame)
  box.style.setProperty('--scene',scene.tint)
  const controls=[...box.querySelectorAll('.countdown,.rail,.sideLines')]
  const dock=box.parentElement===root&&root.querySelector(':scope > .tabs')
  if(dock)controls.push(dock)
  for(const control of controls){
    const {light,tint,range}=region(control.getBoundingClientRect())
    control.classList.toggle('on-dark',light<131)
    control.style.setProperty('--local',tint)
    control.style.setProperty('--density',Math.min(76,Math.round(34+range*.17))+'%')
  }
}
function theme(config){
  const {theme:i,customColor,launchColor}=config
  const style=document.documentElement.style
  const hex=customColor||themeHex[i]
  const {hue,light}=colorInfo(hex)
  const h=customColor?hue:[260,216,167,327,19][i]
  style.setProperty('--h',h)
  style.setProperty('--rotate',h-260+'deg')
  style.setProperty('--accent',hex)
  style.setProperty('--chosen',hex)
  style.setProperty('--accent-ink',light>.59?'#16141b':'white')
  style.setProperty('--launch',launchColor||introHex[i])
  $('#splash strong').textContent=config.title?.trim()||appName
  document.title=appName
  document.documentElement.classList.toggle('nightMode',!!config.dark)
  document.documentElement.classList.toggle('glassMode',!!config.glassMode)
}

function modal(title,html,drawer=false,focusDialog=false){
  sheet.classList.toggle('drawer',drawer)
  sheet.setAttribute('aria-label',title)
  sheet.toggleAttribute('autofocus',focusDialog)
  sheet.innerHTML=`<header><h2${focusDialog?' tabindex="-1" autofocus':''}>${title}</h2>${circle('close','close','닫기')}</header>${html}`
  if(!sheet.open){
    if(drawer){
      sheet.show()
      sheet.focus({preventScroll:true})
      // Animate only on entry. Checking a task updates the open sheet in place.
      const quiet=reducedMotion()
      opening=sheet.animate([
        {transform:quiet?'none':'translate3d(105%,0,0)',opacity:quiet?0:.62},
        {transform:'translate3d(0,0,0)',opacity:1}
      ],{duration:quiet?220:680,easing:'cubic-bezier(.25,.62,.22,1)'})
    }else sheet.showModal()
  }
  sheet.scrollTop=0
  const field=sheet.querySelector('[autofocus]')
  if(field)field.focus()
}
function fitSheet(){
  const v=window.visualViewport
  if(!v)return
  sheet.style.setProperty('--vh',v.height+'px')
  sheet.style.setProperty('--top',v.offsetTop+'px')
  if(sheet.open && document.activeElement.matches('input,textarea'))document.activeElement.scrollIntoView({block:'nearest'})
}
window.visualViewport?.addEventListener('resize',fitSheet)
window.visualViewport?.addEventListener('scroll',fitSheet)
fitSheet()
sheet.addEventListener('click',e=>{
  if(e.target===sheet){
    const box=sheet.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dismissSheet()
  }
})
const reducedMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
let opening=null,closing=null
function dismissSheet(explicit=false){
  if(closing||!sheet.open)return
  if(!explicit&&sheet.querySelector('#noteForm'))return
  if(!sheet.classList.contains('drawer')){sheet.close();return}
  const {transform,opacity}=getComputedStyle(sheet)
  opening?.cancel()
  sheet.classList.add('leaving')
  const quiet=reducedMotion()
  closing=sheet.animate([{transform,opacity},{transform:quiet?'none':'translate3d(105%,0,0)',opacity:quiet?0:.62}],
    {duration:quiet?180:400,easing:'cubic-bezier(.42,0,.74,.42)',fill:'forwards'})
  closing.onfinish=()=>sheet.close()
}
sheet.addEventListener('close',()=>{
  opening?.cancel()
  closing?.cancel()
  opening=closing=null
  sheet.classList.remove('leaving')
  if(!sheet.open){
    if(sheet.querySelector('.themeRow'))clearUrls()
    if(!gifPlacement)clearGifEditor()
    sheet.replaceChildren()
    fingers.clear()
    drag=null
  }
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&sheet.open&&sheet.classList.contains('drawer')){
    e.preventDefault();dismissSheet()
  }
})
sheet.addEventListener('cancel',e=>{
  if(sheet.querySelector('#noteForm')){e.preventDefault();return}
  if(sheet.classList.contains('drawer')){e.preventDefault();dismissSheet()}
})
function go(to,arg,settingsSaved=false){
  if(gifPlacement)return
  const crossingHome=(page==='home')!==(to==='home')
  const oldColor=$('meta[name="theme-color"]').content
  if(sheet.open)sheet.close()
  if(page==='settings' && draft){
    if(draft.file)URL.revokeObjectURL(draft.wall)
    draft=null
  }
  if(to==='calendar'){
    if(page!=='calendar'){timeMode=false;marking=false}
    if(page!=='calendar'&&page!=='week')yearMode=false
    month=(arg||today).slice(0,7)+'-01'
    timeDay=null
  }
  if(to==='week'){selected=arg||today;blocking=linking=yearMode=false;linkSelection.clear()}
  if(to==='stats')report=arg||civil
  if(to==='subject')subjectId=arg
  page=to
  render()
  window.scrollTo(0,0)
  document.body.classList.remove('pageScrolled')
  const color=$('meta[name="theme-color"]').content
  // Keep the authenticated developer panel in this document, never in storage.
  if(crossingHome&&!liveDeveloper&&color!==oldColor&&refreshRoute(color,settingsSaved))return
  if(settingsSaved)toast('설정을 저장했어요.')
}
function refreshRoute(color,settingsSaved=false){
  try{
    sessionStorage.setItem(routeKey,JSON.stringify({page,month,selected,report,color,settingsSaved,at:Date.now()}))
    document.dispatchEvent(new Event('schedulerreload'))
    location.reload()
    return true
  }catch{
    try{sessionStorage.removeItem(routeKey)}catch{}
    return false
  }
}
function frame(title,body,action='',back='home',cls='',picker=''){
  return `<div class="page ${cls}"><header><div>${circle(back,'back','뒤로')}<h1>${title}</h1></div>${picker}<div>${action}${back!=='home'?circle('home','home','홈'):''}</div></header>${body}</div>`
}
function launchButton(id,name,preview,current=false){
  const running=id==='timer'&&data.start
  return `<button type="button" class="launch${running?' running':''}" ${preview?'':'data-do="'+id+'"'} aria-label="${name}" title="${name}" ${current?'aria-current="page"':''}>${icon(id==='home'?'homeFill':id,26)}</button>`
}
function navigation(active,preview=false,model=data.homeModel){
  const items=model==='horizon'
    ?{home:'홈',calendar:menu.calendar,timer:menu.timer,notes:'요약노트',settings:menu.settings}
    :{home:'홈',...menu}
  const selected=({week:'calendar',subject:'notes'})[active]||active
  return `<nav class="rail glass tabs" aria-label="메뉴">
    ${Object.entries(items).map(([id,name])=>launchButton(id,name,preview,id===selected)).join('')}
  </nav>`
}
function home(config=homeConfig(),preview=false,model=config.homeModel){
  const {exam}=config
  const left=delta(exam,civil)
  const controls=Object.entries(config.controls).some(([name,on])=>name!=='chat'&&on)
  const horizon=model==='horizon'
  const countdown=button('exam',left===0?'D-Day':'D'+(left>0?'-':'+')+Math.abs(left),
    horizon?'countdown':'countdown glass','수능일 설정 · '+fmt(exam,true))
  const top=horizon?`<div class="homeBar">
    ${countdown}${launchButton('stats','스크린 타임',preview)}${launchButton('today',menu.today,preview)}
  </div>`:countdown
  return `<div class="home${horizon?' horizon':''}">
    <div class="wall"></div><div class="mist" aria-hidden="true"></div>
    ${top}
    ${navigation('home',preview,model)}
    <button class="sideLines" type="button" aria-expanded="false" aria-label="위로 밀어 제어판 열기" aria-controls="controlDeck" ${controls||config.admin?.todo||config.admin?.chat&&config.controls.chat!==false?'':'hidden'}>
      <i></i><i></i><i></i><i></i><i></i>
    </button>
  </div>`
}
const examText=value=>value?value.replaceAll('-','. ')+'.':''
function examDateField(id){
  const label=id==='settingsDate'?'aria-labelledby="settingsDateLabel"':'required'
  return `<span class="examDate"><input type="date" id="${id}" ${label} min="2000-01-01" max="2099-12-31" value="${data.exam}"><span aria-hidden="true">${examText(data.exam)}</span></span>`
}
function syncExamDate(input){
  if(input.matches?.('.examDate input'))input.nextElementSibling.textContent=examText(input.value)
}
for(const event of ['input','change'])document.addEventListener(event,e=>syncExamDate(e.target))
function examDialog(){
  modal('수능 D-Day',`<form id="examForm"><label>수능 시험일${examDateField('target')}</label>
    <div class="line center examYears">${button('set:2027-11-18','2028학년도')}${button('set:2028-11-16','2029학년도')}</div><button class="primary">저장</button></form>`,false,true)
  sheet.focus({preventScroll:true})
}
function agendaDialog(changedId){
  const {rows,count}=agenda(data,today)
  const percent=rows.length?Math.round(count/rows.length*100):0
  const summary=count+' / '+rows.length+' 완료 · '+percent+'%'
  // Preserve the native scroll gesture and focus when only one checkbox changed.
  if(changedId&&sheet.open){
    const task=sheet.querySelector('.task[data-do="check:'+CSS.escape(changedId)+'"]')
    if(task){
      const checked=!!data.tasks[changedId].done
      task.classList.toggle('checked',checked)
      task.querySelector('.check').innerHTML=checked?icon('done',15):''
      sheet.querySelector('.spread span').textContent=summary
      sheet.querySelector('progress').value=percent
      return
    }
  }
  const y=sheet.querySelector('.agendaList')?.scrollTop||0
  modal(menu.today,`<div class="line spread"><b>${fmt(today)}</b><span>${summary}</span></div>
    <progress aria-label="일정 완료율" max="100" value="${percent}"></progress>
    <div class="agendaList" role="region" aria-label="오늘의 일정 목록" tabindex="0">
    ${rows.map(t=>button('check:'+t.id,`<span class="check">${t.done?icon('done',15):''}</span><span>${escapeHTML(t.text)}<small>${t.origin===today?'':fmt(t.origin)+' · 이월 · '}${slotTimes(t.ids)}</small></span>`,'task '+(t.done?'checked':''))).join('')||empty('today','예정된 일정이 없어요.')}
    ${button('week:'+today,icon('calendar',19)+'<span>주간 일정 편집</span>'+icon('next',16),'agendaEdit')}</div>`,true,true)
  sheet.querySelector('.agendaList').scrollTop=y
}
function arrows(action,label){
  return `<div class="line arrows">${circle(action+':-1','back','이전 '+label)}${button(action+':0','오늘','subtle') }${circle(action+':1','next','다음 '+label)}</div>`
}
// Calendar, weekly selection and screen time entries are in planner.js.

function timer(){
  return frame('공부 타이머',`<section class="glass panel timer">
    <div class="ring ${data.start?'active':''}">
      ${data.start?`<i class="orbitNeedle" aria-hidden="true" style="animation-delay:-${Math.max(0,Date.now()-data.start)%60000}ms">${icon('needle',27)}</i>`:''}
      <small>${data.start?clock(data.start)+' 시작':'집중할 준비가 됐나요?'}</small>
      <strong id="elapsed">${duration(data.start?Math.max(0,Date.now()-data.start):0)}</strong>
      ${button('toggleTimer',icon(data.start?'stop':'play',18)+(data.start?'종료':'시작'),'primary')}
    </div>
    <div>오늘 공부 시간 <b id="sum">${duration(records(data,civil).total)}</b></div>
  </section>`,screenTime())
}
function stats(){
  const {rows,total}=records(data,report)
  const dates=weekOf(report), totals=dates.map(d=>records(data,d).total)
  return frame('스크린 타임',`<section class="glass panel">
    <div class="line spread bar"><h2>${fmt(report,true)}</h2>${arrows('report','날')}</div>
    <div class="report"><small>총 공부 시간</small><strong id="sum">${duration(total)}</strong>
    <div class="chart">${dates.map((d,i)=>`<button type="button" data-do="stats:${d}" class="${d===report?'chosen':''}" aria-label="${fmt(d)} ${duration(totals[i])}"><i style="height:${totals[i]*100/Math.max(1,...totals)}%"></i><span>${days[i]}</span></button>`).join('')}</div></div>
    <h3>공부 기록 · ${rows.length}회</h3>
    ${rows.length?recordList(rows,report):empty('stats','이날의 공부 기록이 없어요.','timer','타이머 열기')}
  </section>`,circle('timer','timer','공부 타이머'),'returnStats')
}
const findSubject=()=>data.subjects.find(s=>s.id===subjectId)
function notes(){
  return frame('오답노트',`<div class="folders">${data.subjects.map(s=>button('subject:'+s.id,icon('notes',30)+'<b>'+escapeHTML(s.name)+'</b>'+icon('next',18),'glass folder')).join('')}</div>
  ${data.subjects.length?'':`<section class="glass panel">${empty('notes','과목을 만들고 문제 사진과 메모를 모아 보세요.','newSubject','첫 과목 만들기')}</section>`}`,(data.subjects.length?circle('deleteAllNotes','trash','오답노트 모두 삭제'):'')+button('newSubject',icon('add',18)+'과목 추가'))
}
function subjectDialog(edit){
  modal(edit?'과목 이름 변경':'과목 추가',`<form id="subjectForm" data-edit="${edit?subjectId:''}">
    <label>과목 이름<input id="subjectName" autofocus required maxlength="24" placeholder="예: 국어" value="${edit?escapeHTML(findSubject().name):''}"></label>
    <button class="primary">저장</button></form>`)
}
function clearUrls(){ noteUrls.forEach(u=>URL.revokeObjectURL(u)); noteUrls=[] }
function url(file){ const u=URL.createObjectURL(file);noteUrls.push(u);return u }
async function showNotes(){
  const id=subjectId
  const list=(await notesForSubject(id)).sort((a,b)=>b.updated-a.updated)
  if(page!=='subject'||id!==subjectId)return
  $('#entries').innerHTML=list.length?list.map(note=>{
    const photos=notePhotos(note)
    const preview=photos.length?`<img loading="lazy" src="${url(photos[0])}" alt="첫 번째 문제 사진">`:''
    const photoCount=photos.length>1?`사진 ${photos.length}장 · `:''
    const content=`${preview}<span>${escapeHTML(note.text)}</span><small>${photoCount}${fmt(key(new Date(note.updated)),true)}</small>`
    return button('edit:'+note.id,content,'glass entry')
  }).join(''):empty('notes','저장된 오답이 없어요.','newNote','첫 오답 작성')
}
function subject(){
  return frame(escapeHTML(findSubject().name),`<div class="line actions">${button('rename','이름 변경','subtle')}${button('deleteSubject','요약노트 삭제하기','subtle danger')}</div><div id="entries" class="folders"></div>`,button('newNote',icon('add',18)+'오답 추가'),'notes')
}
let editing
const notePhotos=note=>Array.isArray(note.files)?note.files:note.file?[note.file]:[]
async function noteDialog(id){
  editing=id?await db('notes','get',id):{id:crypto.randomUUID(),subject:subjectId,text:''}
  editing.files=[...notePhotos(editing)]
  delete editing.file
  modal(id?'오답 편집':'새 오답',`<form id="noteForm">
    <div id="attachment"></div>
    <label class="pill upload">${icon('camera',18)} 사진 첨부<input type="file" id="noteFile" accept="image/*" multiple></label>
    <label>메모<textarea id="memo" rows="6" placeholder="틀린 이유와 다음에 기억할 점을 적어 보세요.">${escapeHTML(editing.text)}</textarea></label>
    <div class="line">${id?button('removeNote','삭제'):''}<button class="primary grow">저장</button></div></form>`)
  drawAttachment()
}
function drawAttachment(){
  const attachment=$('#attachment')
  for(const img of attachment.querySelectorAll('img'))URL.revokeObjectURL(img.src)
  attachment.innerHTML=editing.files.map((file,index)=>`<div class="notePhoto"><img src="${url(file)}" alt="문제 사진 ${index+1}">${button('clearNoteFile:'+index,'사진 빼기','subtle')}</div>`).join('')
}

function photoRect(frame,ratio,crop){
  const w=frame.width,h=frame.height
  const full=Math.max(w,h*ratio)
  const width=crop.fit?Math.min(w,h*ratio):full*crop.z/100,height=width/ratio
  const x=crop.free?w-(w+width)*crop.x/100:(w-width)*crop.x/100
  const y=crop.free?h-(h+height)*crop.y/100:(h-height)*crop.y/100
  return {width,height,x,y,z:width/full*100}
}
let pageGifs=[], gifEditor=null, gifWrite=null, gifPlacement=null
const gifScreens={home:'홈',calendar:'캘린더',week:'주간 일정',timer:'타이머',notes:'오답노트',
  subject:'과목별 오답노트',stats:'공부 기록',settings:'설정'}
const bundledGif='default-animation.webp'
const defaultGif=(screen='home')=>({...initial().gif,screen,name:'기본 GIF',file:null})
const gifSource=gif=>gif.url||bundledGif
let gifReady
function ensureGifs(){
  return gifReady??=loadGif().catch(error=>{gifReady=null;throw error})
}
async function loadGif(){
  const stored=await db('media','get','homeGifs')
  if(stored){setPageGifs(stored);return}
  const file=await db('media','get','homeGif')
  setPageGifs([{...defaultGif(),...data.gif,...(file?{name:file.name||'GIF',file}:{})}])
}
function setPageGifs(items){
  const previous=pageGifs
  pageGifs=items.map(gif=>({...gif,screen:gif.screen??'home',url:gif.file?URL.createObjectURL(gif.file):''}))
  positionGif()
  for(const gif of previous)if(gif.url)URL.revokeObjectURL(gif.url)
}
function positionGif(){
  const canvas=page==='home'?$('#app>.home'):root
  if(!canvas)return
  const items=gifPlacement?gifEditor.items:data.admin?.gif?pageGifs:[]
  const gifs=items.filter(gif=>gif.screen===page)
  let layer=canvas.querySelector(':scope > .gifLayer')
  if(!gifs.length&&!gifPlacement){layer?.remove();return}
  if(!layer){
    layer=document.createElement('div')
    layer.className='gifLayer'
    canvas.append(layer)
  }
  const images=[...layer.querySelectorAll('.pageGif')]
  gifs.forEach((gif,slot)=>{
    let img=images[slot]
    if(!img){
      img=document.createElement('img')
      img.className=page==='home'?'pageGif homeGif':'pageGif'
      if(page==='home'&&slot===0)img.id='homeGif'
      img.alt='';img.draggable=false
      layer.append(img)
    }
    if(img.getAttribute('src')!==gifSource(gif))img.src=gifSource(gif)
    img.style.cssText=`left:${gif.x}%;top:${gif.y}%;width:${gif.width}px`
    img.classList.toggle('gifMoving',!!gifPlacement&&gif===gifEditor.items[gifEditor.index])
  })
  for(const img of images.slice(gifs.length))img.remove()
  if(gifPlacement)paintGifPlacement(canvas,layer)
}
function clearGifEditor(){
  if(!gifEditor)return
  for(const src of gifEditor.urls)URL.revokeObjectURL(src)
  gifEditor=null
}
async function gifDialog(){
  await ensureGifs()
  if(gifWrite)await gifWrite
  if(page!=='settings'||!data.admin?.gif||gifPlacement)return
  clearGifEditor()
  gifEditor={items:pageGifs.map(gif=>({...gif})),urls:[]}
  selectGifScreen('home')
}
function selectGifScreen(screen){
  gifEditor.screen=screen
  gifEditor.index=gifEditor.items.findIndex(gif=>gif.screen===screen)
  drawGifEditor()
}
function drawGifEditor(){
  const {items,index,screen}=gifEditor
  const selected=items[index]
  const entries=items.flatMap((gif,i)=>gif.screen===screen?[{gif,i}]:[])
  const screens=Object.entries(gifScreens).filter(([key])=>
    key!=='subject'||data.subjects.length||items.some(gif=>gif.screen==='subject'))
  const canPlace=screen!=='subject'||data.subjects.length
  const scroll=sheet.open?sheet.scrollTop:0
  modal('GIF 설정',`<div id="gifEditor">
    <label>배치할 화면<select id="gifScreen">${screens.map(([key,name])=>
      `<option value="${key}" ${key===screen?'selected':''}>${name}</option>`).join('')}</select></label>
    <div class="line">
      <label class="pill upload">GIF 추가<input type="file" id="gifFile" accept=".gif,image/gif" multiple></label>
      ${entries.some(({gif})=>!gif.file)?'':button('addDefaultGif','기본 GIF 추가','subtle')}
    </div>
    ${selected?`<label>편집할 GIF<select id="gifChoice">${entries.map(({gif,i})=>
      `<option value="${i}" ${index===i?'selected':''}>${escapeHTML(gif.name)}</option>`).join('')}</select></label>
      <label>크기<input id="gifWidth" type="range" min="40" max="600" value="${selected.width}"></label>
      ${canPlace?button('placeGif',gifScreens[screen]+'에서 위치 조정','pill'):''}`:'<p>이 화면에 추가한 GIF가 없어요.</p>'}
    <div class="line">${selected?button('removeGif','삭제','subtle danger'):''}${button('saveGif','저장','primary grow')}</div>
  </div>`)
  sheet.scrollTop=scroll
}
function startGifPlacement(){
  if(!gifEditor||gifWrite||gifPlacement||page!=='settings')return
  const gif=gifEditor.items[gifEditor.index]
  if(!gif||gif.screen==='subject'&&!data.subjects.length)return
  gifPlacement={nodes:[...root.childNodes],scroll:window.scrollY,x:gif.x,y:gif.y,
    page,draft,month,selected,report,subjectId,noteUrls}
  noteUrls=[]
  sheet.close()
  page=gif.screen
  month??=today.slice(0,7)+'-01'
  selected??=today
  report??=civil
  if(page==='subject'&&!findSubject())subjectId=data.subjects[0].id
  render()
  window.scrollTo(0,0)
  $('#gifDrag').focus({preventScroll:true})
}
function finishGifPlacement(keep){
  if(!gifPlacement)return
  const original=gifPlacement
  if(!keep)Object.assign(gifEditor.items[gifEditor.index],{x:original.x,y:original.y})
  clearUrls()
  gifPlacement=null
  ;({page,draft,month,selected,report,subjectId,noteUrls}=original)
  root.replaceChildren(...original.nodes)
  positionHome()
  if(page==='settings')preview()
  window.scrollTo(0,original.scroll)
  drawGifEditor()
}
function paintGifPlacement(canvas,layer){
  const gif=gifEditor.items[gifEditor.index]
  let handle=layer.querySelector('#gifDrag')
  if(!handle){
    layer.classList.add('placing')
    for(const child of canvas.children)if(child!==layer)child.inert=true
    layer.insertAdjacentHTML('beforeend',`<button type="button" id="gifDrag" aria-label="GIF 위치 이동" title="GIF를 끌거나 방향키로 옮기기">${icon('move',19)}</button>
      <div class="gifPlacementBar">
        <p>GIF를 끌어 원하는 곳에 놓으세요.</p>
        ${button('cancelGifPlace','취소')}${button('finishGifPlace','완료','primary')}
      </div>`)
    handle=layer.querySelector('#gifDrag')
    bindGifDrag(layer,handle)
  }
  handle.style.setProperty('--gif-x',gif.x+'%')
  handle.style.setProperty('--gif-y',gif.y+'%')
}
function bindGifDrag(layer,handle){
  const gif=gifEditor.items[gifEditor.index]
  let drag=null
  const clamp=value=>Math.max(0,Math.min(100,value))
  const edge=(cursor,offset,size)=>cursor<=2?0:cursor>=size-2?100:clamp((cursor-offset)/size*100)
  layer.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#gifDrag,.gifMoving')||!e.isPrimary||e.button!==0||drag)return
    const rect=layer.getBoundingClientRect()
    drag={id:e.pointerId,x:e.clientX-rect.left-rect.width*gif.x/100,y:e.clientY-rect.top-rect.height*gif.y/100}
    layer.setPointerCapture(e.pointerId)
  })
  layer.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const rect=layer.getBoundingClientRect()
    gif.x=edge(e.clientX-rect.left,drag.x,rect.width)
    gif.y=edge(e.clientY-rect.top,drag.y,rect.height)
    positionGif()
  })
  layer.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
  layer.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();finishGifPlacement(false);return}
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(e.target!==handle||!direction)return
    e.preventDefault()
    const step=e.shiftKey?5:1
    gif.x=clamp(gif.x+direction[0]*step)
    gif.y=clamp(gif.y+direction[1]*step)
    positionGif()
  })
}
function addGifs(files){
  if(!gifEditor||gifWrite)return
  const additions=[...files].filter(file=>file.type==='image/gif'||!file.type&&/\.gif$/i.test(file.name))
  if(additions.length!==files.length)toast('GIF 파일을 선택해 주세요.')
  if(!additions.length)return
  gifEditor.index=gifEditor.items.length
  for(const file of additions){
    const url=URL.createObjectURL(file)
    gifEditor.urls.push(url)
    gifEditor.items.push({...defaultGif(gifEditor.screen),name:file.name,file,url})
  }
  drawGifEditor()
}
async function saveGifs(){
  if(!gifEditor||gifWrite)return
  const editor=gifEditor
  const items=editor.items.map(({x,y,width,screen,name,file})=>({x,y,width,screen,name,file}))
  const submit=sheet.querySelector('[data-do=saveGif]')
  submit.disabled=true
  gifWrite=dbReady.then(conn=>writeAttachment(items,values=>new Promise((resolve,reject)=>{
    const tx=conn.transaction('media','readwrite')
    const store=tx.objectStore('media')
    store.put(values,'homeGifs')
    store.delete('homeGif')
    tx.oncomplete=resolve
    tx.onabort=()=>reject(tx.error)
  }))).then(()=>setPageGifs(items))
  try{
    await gifWrite
    if(gifEditor===editor&&sheet.open)sheet.close()
  }finally{
    gifWrite=null
    submit.disabled=false
  }
}
function positionPhoto(el,crop,ratio,frame){
  // Project the full-size crop onto the thumbnail without rounding its edges.
  const box=el.getBoundingClientRect()
  const rect=photoRect(frame||box,ratio,crop)
  const sx=frame?box.width/frame.width:1,sy=frame?box.height/frame.height:1
  const x=rect.x*sx,y=rect.y*sy,width=rect.width*sx,height=rect.height*sy
  el.style.backgroundPosition=`${x}px ${y}px`
  el.style.backgroundSize=`${width}px ${height}px`
  return {x,y,width,height,z:rect.z}
}

let working,deviceIndex,cropMode,drag
function cropDialog(index,mode=draft.deviceMode){
  if(!sheet.open||!$('#movePhoto'))working=draft.crops.map(c=>({...c}))
  deviceIndex=index
  cropMode=mode
  fingers.clear()
  drag=null
  modal('사진 위치 조정',`<div class="cropDevices">${button('adjust:auto','자동','subtle '+(mode==='auto'?'selected':''))}${screens.map((name,i)=>button('adjust:'+i,name,'subtle '+(mode===String(i)?'selected':''))).join('')}</div>
    <div id="movePhoto" class="${deviceClass(index)}" tabindex="0" aria-label="드래그하거나 방향키로 사진 위치 조정"><div inert class="scene">${home(draft,true)}</div></div>
    <div class="line zoom"><label for="zoom">배율</label><input id="zoom" type="range" min="1" max="500" value="${working[index].z}"><output></output></div>
    <div class="line cropTools">${button('fit','사진 전체','subtle')}${button('cover','화면 채우기','subtle')}${button('center','가운데로','subtle')}</div>
    <small>두 손가락이나 휠로 크기를 바꾸고 드래그해 보세요.</small>
    <button type="button" data-do="finishCrop" class="primary full">적용</button>`)
  drawCrop()
}
function drawCrop(){
  const c=working[deviceIndex]
  const rect=paintPreview($('#movePhoto'),c,deviceIndex)
  $('#movePhoto').classList.toggle('atX',c.x===50)
  $('#movePhoto').classList.toggle('atY',c.y===50)
  $('#zoom').value=rect.z
  $('.zoom output').textContent=Math.round(rect.z)+'%'
}
const fingers=new Map()
const boundZoom=n=>Math.max(1,Math.min(500,Math.round(n)))
function movePhoto(frame,width,x,y){
  const c=working[deviceIndex],height=width/draft.ratio
  const place=(size,image,offset)=>{
    const edge=Math.min(size,image)*.06
    if(Math.abs(offset-(size-image)/2)<2)return 50
    return 100*Math.max(edge,Math.min(size+image-edge,size-offset))/(size+image)
  }
  Object.assign(c,{free:true,x:place(frame.width,width,x),y:place(frame.height,height,y)})
  drawCrop()
}
function scalePhoto(value,origin,target=origin){
  const c=working[deviceIndex],box=$('#movePhoto .wall').getBoundingClientRect()
  const {width,x,y,z}=photoRect(box,draft.ratio,c)
  c.fit=false;c.z=boundZoom(value)
  const k=c.z/z
  const px=origin?origin.x-box.left:box.width/2,py=origin?origin.y-box.top:box.height/2
  movePhoto(box,width*k,px+(x-px)*k+(target?target.x-origin.x:0),py+(y-py)*k+(target?target.y-origin.y:0))
}
sheet.addEventListener('input',e=>{
  if(e.target.id==='zoom')scalePhoto(+e.target.value)
})
sheet.addEventListener('wheel',e=>{
  if(!e.target.closest('#movePhoto'))return
  e.preventDefault()
  const z=+$('#zoom').value
  scalePhoto(z-Math.sign(e.deltaY)*Math.max(1,z*.055),{x:e.clientX,y:e.clientY})
},{passive:false})
function gesture(){
  const [a,b]=fingers.values()
  if(!a)return null
  if(!b)return a
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
}
sheet.addEventListener('pointerdown',e=>{
  const box=e.target.closest('#movePhoto')
  if(!box||fingers.size>=2)return
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  drag=gesture()
  box.setPointerCapture(e.pointerId)
})
function updateDrag(e){
  if(!drag||!fingers.has(e.pointerId)||!$('#movePhoto'))return
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const p=gesture()
  if(drag.d && p.d)scalePhoto(+$('#zoom').value*p.d/drag.d,drag,p)
  else if(p.x!==drag.x||p.y!==drag.y){
    const frame=$('#movePhoto .wall').getBoundingClientRect()
    const {x,y,width}=photoRect(frame,draft.ratio,working[deviceIndex])
    movePhoto(frame,width,x+p.x-drag.x,y+p.y-drag.y)
  }
  drag=p
}
sheet.addEventListener('pointermove',updateDrag)
sheet.addEventListener('pointerup',updateDrag)
sheet.addEventListener('lostpointercapture',e=>{fingers.delete(e.pointerId);drag=gesture()})
// Keep native page zoom separate from the photo editor's pointer gestures.
window.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false})
window.addEventListener('gesturechange',e=>e.preventDefault(),{passive:false})
window.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)e.preventDefault()
},{passive:false})
window.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&['+','=','-','0'].includes(e.key))e.preventDefault()
})
sheet.addEventListener('keydown',e=>{
  if(e.target.id!=='movePhoto'||!e.key.startsWith('Arrow'))return
  e.preventDefault()
  const frame=$('#movePhoto .wall').getBoundingClientRect()
  const {x,y,width}=photoRect(frame,draft.ratio,working[deviceIndex])
  movePhoto(frame,width,x+(e.key==='ArrowLeft'?-5:e.key==='ArrowRight'?5:0),y+(e.key==='ArrowUp'?-5:e.key==='ArrowDown'?5:0))
})
function colorPicker(field,label,colors,selected){
  return `<div class="paletteGroup"><h3>${label}</h3><div class="line colors">
    ${themes.map((name,i)=>button(field+':'+i,icon('done',19),'swatch shade'+i,label+' '+name)).join('')}
    <label class="picker"><input type="color" id="${field}" aria-label="${label} 직접 선택" value="${selected||colors[data.theme]}"></label>
  </div></div>`
}

function preview(){
  theme(draft)
  const el=$('.previews')
  el.classList.toggle('custom',!!draft.wall)
  el.style.setProperty('--photo',draft.wall?'url("'+draft.wall+'")':'none')
  document.querySelectorAll('.paletteGroup').forEach((group,n)=>{
    const choices=n?introHex:themeHex, field=n?'introColor':'color'
    const selected=(n?draft.launchColor:draft.customColor)||choices[draft.theme]
    group.querySelectorAll('.swatch').forEach((s,i)=>{
      s.style.backgroundColor=choices[i]
      s.setAttribute('aria-pressed',String(choices[i]===selected))
    })
    group.querySelector('.picker').classList.toggle('chosen',!choices.includes(selected))
    if($('#'+field).value!==selected)$('#'+field).value=selected
  })
  $('.previews .device').innerHTML=home(draft,true)
  updateCutoff()
  stylePreviews()
}

function render(){
  const top=$('.tableBox tbody')?.scrollTop
  clearUrls();theme(homeConfig())
  root.innerHTML=({home,calendar,week,timer,stats,notes,subject,settings})[page]()
  positionHome()
  if(page==='settings')preview()
  if(page==='subject')showNotes().catch(fail)
  if(page==='week'&&top!=null) $('.tableBox tbody').scrollTop=top
}
function fail(e){console.error(e);toast('저장 공간과 브라우저 권한을 확인해 주세요.')}
let lastPage='home'
async function act(action){
  const cut=action.indexOf(':'),what=cut<0?action:action.slice(0,cut),id=cut<0?undefined:action.slice(cut+1)
  switch(what){
    case 'home':go('home');break
    case 'close':dismissSheet(true);break
    case 'replay':playIntro();break
    case 'adjustCurrent':cropDialog(chosenIndex(draft));break
    case 'adjust':cropDialog(id==='auto'?screenIndex():+id,id);break
    case 'fit':working[deviceIndex]={...centerCrop(),fit:true};drawCrop();break
    case 'cover':working[deviceIndex]=centerCrop();drawCrop();break
    case 'center':Object.assign(working[deviceIndex],{x:50,y:50});drawCrop();break
    case 'finishCrop':draft.crops=working;draft.deviceMode=cropMode;sheet.close();preview();break
    case 'timeMode':
      timeMode=!timeMode;timeDay=null;yearMode=marking=false;render();break
    case 'timeDay':
      timeDay=timeDay===id?null:id;render()
      $('.detail')?.scrollIntoView({block:'nearest'});break
    case 'settings':case 'calendar':case 'week':case 'notes':case 'subject':case 'timer':go(what,id);break
    case 'stats':
      if(page!=='stats')lastPage=page
      go('stats',id);break
    case 'returnStats':go(lastPage,({calendar:month,subject:subjectId,week:selected})[lastPage]);break
    case 'exam':examDialog();break
    case 'set':$('#target').value=id;syncExamDate($('#target'));break
    case 'today':agendaDialog();break
    case 'check':
      if(data.tasks[id]){
        const done=data.tasks[id].done?null:today
        for(const k of taskSlots(data,id))data.tasks[k].done=done
        const saved=save()
        if(page==='calendar'||page==='week')render()
        agendaDialog(saved?id:null)
      }break
    case 'month':{
      const m=date(month);m.setMonth(m.getMonth()+Number(id))
      go('calendar',+id?key(m):today);break
    }
    case 'backMonth':go('calendar',selected);break
    case 'weekMove':go('week',+id?shift(selected,7*Number(id)):today);break
    case 'slot':slot(id);break
    case 'exportPlan':await exportPlan();break
    case 'importPlan':$('#planFile').click();break
    case 'block':case 'chain':case 'groupSlots':case 'editSlot':case 'remove':case 'unlink':case 'mark':case 'special':case 'unmark':
    case 'rest':case 'view':case 'year':case 'pickMonth':case 'deleteRecord':planAction(what,id);break
    case 'toggleTimer':
      if(data.start){
        const end=Date.now()
        if(end<data.start)return toast('기기 시간을 확인해 주세요.')
        data.sessions.push({start:data.start,end});data.start=null
        if(save())toast('공부 기록을 저장했어요.')
      }else{data.start=Date.now();save()}
      render();break
    case 'report':go('stats',+id?shift(report,+id):civil);break
    case 'newSubject':case 'rename':subjectDialog(what==='rename');break
    case 'deleteSubject':
      if(confirm('이 요약노트와 안에 저장한 오답을 모두 삭제할까요?')){
        for(const note of await notesForSubject(subjectId))await db('notes','delete',note.id)
        data.subjects=data.subjects.filter(s=>s.id!==subjectId);save();go('notes')
      }break
    case 'deleteAllNotes':
      if(confirm('모든 과목과 오답을 삭제할까요?')){
        const conn=await dbReady
        await new Promise((resolve,reject)=>{const tx=conn.transaction('notes','readwrite');tx.objectStore('notes').clear();tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)})
        data.subjects=[];save();render()
      }break
    case 'edit':case 'newNote':await noteDialog(id);break
    case 'clearNoteFile':editing.files.splice(Number(id),1);drawAttachment();break
    case 'removeNote':
      if(confirm('이 오답을 삭제할까요?')){
        await db('notes','delete',editing.id);sheet.close();render()
      }break
    case 'color':draft.theme=+id;draft.customColor=null;preview();break
    case 'introColor':draft.launchColor=introHex[+id];preview();break
    case 'resetWall':chooseWallpaper(draft.admin?.night?'night':'lake');preview();break
    case 'homeModels':showHomeModels();break
    case 'pickHomeModel':
      draft.homeModel=id
      sheet.close()
      preview()
      break
    case 'storeTheme':askTheme();break
    case 'themes':await showThemes();break
    case 'loadTheme':await loadTheme(id);break
    case 'deleteTheme':await deleteTheme(id);break
    case 'resetData':await resetApp();break
    case 'todoSettings':if(data.admin?.todo)todoDialog();break
    case 'toggleTodo':toggleTodo(+id);break
    case 'gifSettings':await gifDialog();break
    case 'merrySettings':merrySettings();break
    case 'placeGif':startGifPlacement();break
    case 'cancelGifPlace':finishGifPlacement(false);break
    case 'finishGifPlace':finishGifPlacement(true);break
    case 'addDefaultGif':
      if(gifEditor&&!gifWrite){
        gifEditor.index=gifEditor.items.length
        gifEditor.items.push(defaultGif(gifEditor.screen))
        drawGifEditor()
      }break
    case 'removeGif':
      if(gifEditor&&!gifWrite){
        gifEditor.items.splice(gifEditor.index,1)
        selectGifScreen(gifEditor.screen)
      }break
    case 'saveGif':await saveGifs();break
    case 'apply':{
      if(!$('#settingsDate').value||!$('#settingsDate').checkValidity())return toast('수능 시험일을 확인해 주세요.')
      const newWall=!!draft.file||wallSignature(draft)!==loadedWall
      if(draft.file)await db('media','put',draft.file,'wall')
      else if(!draft.wall && data.photo)await db('media','delete','wall')
      Object.assign(data,appearance(draft),{exam:draft.exam,title:draft.title?.trim()||appName,photo:!!draft.wall,
        controls:draft.controls,late:$('#late').checked,intro:$('#intro').checked})
      today=studyDay(new Date(),data.late)
      if(save()){
        if(newWall&&!liveDeveloper){
          root.inert=true
          location.reload()
          return
        }
        if(newWall)await loadWallpaper(true)
        go('home',null,true)
      }break
    }
  }
}
// A touch on the rail can be cancelled by a scroll or an iPad app switch.
let pressedLaunch
function releaseLaunch(e){
  if(!pressedLaunch||e.pointerId!=null&&e.pointerId!==pressedLaunch.id)return
  pressedLaunch.button.classList.remove('touching')
  pressedLaunch=null
}
window.addEventListener('pointerup',releaseLaunch,true)
window.addEventListener('pointercancel',releaseLaunch,true)
window.addEventListener('blur',releaseLaunch)
document.addEventListener('pointerdown',e=>{
  if(!document.documentElement.classList.contains('glassMode'))return
  const target=e.target.closest('button,.upload')
  if(!target)return
  if(target.classList.contains('launch')){
    if(e.pointerType==='touch'&&e.isPrimary&&!target.disabled){
      pressedLaunch?.button.classList.remove('touching')
      pressedLaunch={button:target,id:e.pointerId}
      target.classList.add('touching')
    }
    return
  }
  const box=target.getBoundingClientRect()
  target.style.setProperty('--touch-x',(e.clientX-box.left)+'px')
  target.style.setProperty('--touch-y',(e.clientY-box.top)+'px')
},{passive:true})
root.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return
  const glass=e.target.closest('.rail,.countdown,.arrows,.glassMode .page>header')
  if(!glass)return
  const rect=glass.getBoundingClientRect()
  glass.style.setProperty('--lx',(e.clientX-rect.left)+'px')
  glass.style.setProperty('--ly',(e.clientY-rect.top)+'px')
})
root.addEventListener('pointerout',e=>{
  const glass=e.target.closest('.rail,.countdown,.arrows,.glassMode .page>header')
  if(glass && !glass.contains(e.relatedTarget))glass.style.removeProperty('--lx')
})
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]')
  if(sheet.open && sheet.classList.contains('drawer') && !sheet.contains(e.target)){
    if(!b?.matches('.tabs .launch')||b.dataset.do==='today'||b.dataset.do===page){
      dismissSheet()
      return
    }
  }
  if(b?.matches('.tabs .launch')&&b.dataset.do===page){
    window.scrollTo(0,0)
    return
  }
  if(b && !b.disabled)act(b.dataset.do).catch(fail)
})
root.addEventListener('input',e=>{
  if(page!=='settings')return
  const {id,value}=e.target
  if(id==='appTitle'){draft.title=value;theme(draft);return}
  if(id==='color')draft.customColor=value
  else if(id==='introColor')draft.launchColor=value
  else return
  preview()
})
document.addEventListener('input',e=>{
  if(e.target.id==='adminCode')adminFeature()
  if(e.target.id==='gifWidth'&&gifEditor&&!gifWrite)gifEditor.items[gifEditor.index].width=+e.target.value
})
function setAdminFeature(feature,enabled){
  data.admin={...initial().admin,...data.admin,[feature.key]:enabled}
  if(feature.key==='gif'&&enabled)ensureGifs().catch(fail)
  const settingId={chat:'quickChatSetting',gif:'quickGifSetting',merry:'quickMerrySetting'}[feature.key]
  const setting=settingId&&document.getElementById(settingId)
  if(setting)setting.hidden=!enabled
  const bg=enabled?'night':'lake'
  if(feature.key==='night'&&!data.photo){data.bg=bg;data.crops=null}
  if(draft){
    draft.admin=data.admin
    if(feature.key==='night'&&!draft.photo)chooseWallpaper(bg)
    preview()
  }
  save()
  if(feature.key==='merry')document.dispatchEvent(new Event('merrypermissionchange'))
  if(page==='home')render()
  else positionGif()
}
document.addEventListener('change',async e=>{
  if(e.target.id==='planFile'){const file=e.target.files[0];e.target.value='';if(file)await importPlan(file);return}
  const input=e.target
  const feature=input.closest('#adminFeature')&&adminCords.find(entry=>entry.id===input.id)
  if(feature){setAdminFeature(feature,input.checked);return}
  if(input.id==='gifFile'){
    addGifs(input.files)
    input.value=''
    return
  }
  if(input.id==='gifChoice'){
    if(gifEditor&&!gifWrite){
      gifEditor.index=+input.value
      drawGifEditor()
      $('#gifChoice').focus()
    }
    return
  }
  if(input.id==='gifScreen'){
    if(gifEditor&&!gifWrite){
      selectGifScreen(input.value)
      $('#gifScreen').focus()
    }
    return
  }
  if(input.id==='settingsDate' && input.value && input.checkValidity()){draft.exam=input.value;preview()}
  if(input.id==='noteFile'){
    const files=Array.from(input.files||[])
    input.value=''
    const note=editing,submit=$('#noteForm .primary')
    input.disabled=submit.disabled=true
    try{
      for(const file of files){
        const src=URL.createObjectURL(file),image=new Image()
        image.src=src
        try{
          await image.decode()
          if(!input.isConnected||editing!==note)return
          note.files.push(file)
        }catch{toast('열 수 없는 사진을 제외했어요.')}
        finally{URL.revokeObjectURL(src)}
      }
      if(input.isConnected&&editing===note)drawAttachment()
    }finally{input.disabled=submit.disabled=false}
    return
  }
  if(input.id!=='wallFile')return
  const file=input.files?.[0]
  if(!file)return
  input.value=''
  const img=new Image(), src=URL.createObjectURL(file)
  img.src=src
  try {await img.decode()}catch{URL.revokeObjectURL(src);return toast('이 사진을 열 수 없어요. 다른 형식으로 시도해 주세요.')}
  if(!input.isConnected){URL.revokeObjectURL(src);return}
  if(draft.file)URL.revokeObjectURL(draft.wall)
  draft.ratio=img.naturalWidth/img.naturalHeight
  draft.palette=sampleImage(img)
  draft.crops=screens.map(()=>centerCrop())
  draft.file=file;draft.wall=src;draft.photo=true;preview()
})
sheet.addEventListener('submit',async e=>{
  e.preventDefault()
  const f=e.target,id=f.dataset.id
  try{
    if(f.id==='themeForm'){await storeTheme();return}
    if(f.id==='todoForm'){saveTodos(f.elements.todoText.value);return}
    if(f.id==='noteForm'){
      editing.text=$('#memo').value.trim()
      if(!editing.text&&!editing.files.length)return toast('사진이나 메모를 추가해 주세요.')
      if($('#noteFile').disabled)return
      editing.updated=Date.now()
      await db('notes','put',editing)
    }else{
      if(f.id==='slotForm'){
        const text=$('#taskText').value.trim()
        if(!text)return $('#taskText').focus()
        const ids=f.dataset.slots.split(' ')
        if(ids.some(k=>data.locked[k]))return toast('제외된 시간이에요.')
        saveSlots(ids,text)
        linkSelection.clear()
      }
      if(f.id==='specialForm'){
        const text=$('#specialName').value.trim()
        if(!text)return $('#specialName').focus()
        data.special[id]=[...specials(id),text]
      }
      if(f.id==='examForm')data.exam=$('#target').value
      if(f.id==='subjectForm'){
        const name=$('#subjectName').value.trim()
        if(!name)return $('#subjectName').focus()
        if(data.subjects.some(s=>s.name===name && s.id!==f.dataset.edit))return toast('이미 있는 과목이에요.')
        if(f.dataset.edit)findSubject().name=name
        else data.subjects.push({id:crypto.randomUUID(),name})
      }
      if(!save())return
    }
    sheet.close();render()
  }catch(err){fail(err)}
})
let lastUpdate
function refreshTimes(){
  // Keep the actual buttons in place while a touch or keyboard press is in progress.
  const second=Math.floor((Date.now()-data.start)/1000)
  if(lastUpdate===second)return
  lastUpdate=second
  const fresh=document.createElement('template')
  fresh.innerHTML=calendar()
  const cells=fresh.content.querySelectorAll('.day')
  document.querySelectorAll('.day').forEach((cell,i)=>{
    const next=cells[i]
    if(cell.innerHTML!==next.innerHTML){
      cell.innerHTML=next.innerHTML
      cell.className=next.className
      for(const attr of ['aria-label','title'])cell.setAttribute(attr,next.getAttribute(attr))
    }
  })
  $('footer b').textContent=fresh.content.querySelector('footer b').textContent
  if($('.detail')){
    $('.detail h3').textContent=fresh.content.querySelector('.detail h3').textContent
    if($('#live'))$('#live').textContent=fresh.content.querySelector('#live').textContent
  }
}
let clockTimer,scheduledStart
function scheduleTick(){
  clearTimeout(clockTimer)
  scheduledStart=data.start
  if(document.hidden)return
  const now=Date.now()
  const delay=data.start?1000-(now-data.start)%1000:60000-now%60000
  clockTimer=setTimeout(()=>{tick();scheduleTick()},delay+10)
}
function tick(){
  if(civil!==key()||today!==studyDay(new Date(),data.late)){
    const current=report===civil
    civil=key();today=studyDay(new Date(),data.late)
    if(current)report=civil
    if(page!=='settings'&&page!=='subject')render()
    if(sheet.open&&sheet.querySelector('progress'))agendaDialog()
  }
  if(data.start){
    if(page==='calendar' && timeMode && !yearMode && !document.hidden)refreshTimes()
    if($('#elapsed'))$('#elapsed').textContent=duration(Math.max(0,Date.now()-data.start))
    if($('#sum')){
      const r=records(data,page==='stats'?report:civil)
      $('#sum').textContent=duration(r.total)
      if($('#live')&&r.rows[0])$('#live').textContent=duration(Math.max(0,r.rows[0].to-r.rows[0].from))
    }
  }
}
window.addEventListener('storage',e=>{
  if(e.key!==storageKey)return
  if(e.newValue===null){location.reload();return}
  read();loadWallpaper().catch(fail)
  scheduleTick()
  if(data.admin?.gif)ensureGifs().catch(fail)
  if(page==='subject'&&!findSubject())go('notes')
  if(page!=='settings')render()
  if(sheet.open&&sheet.querySelector('progress'))agendaDialog()
})
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)tick()
  scheduleTick()
})
setupBrush()
for(const name of ['copy','contextmenu','selectstart','dragstart']){
  document.addEventListener(name,e=>{
    if(!e.target.closest?.('input:not([type]),input[type=text],input[type=search],input[type=number],input[type=date],textarea,[contenteditable=true]'))e.preventDefault()
  })
}
let introRun=0
const splash=$('#splash')
window.addEventListener('scroll',()=>{
  document.body.classList.toggle('pageScrolled',page!=='home'&&window.scrollY>8)
},{passive:true})
function syncIntroWall(){
  if(document.documentElement.classList.contains('starting'))return
  const layer=$('#splash .intro-wall')
  const config=draft||data,src=draft?draft.wall:wallpaper
  const crop=cropFor(config,chosenIndex(config))
  const rect=paintWallpaper(layer,config,src,crop)
  const frame=layer.getBoundingClientRect()
  if(!frame.width||!frame.height)return
  const {palette:colors,ratio}=src?{palette:draft?.palette||palette,ratio:config.ratio}:stock(config)
  const region=photoSampler(frame,colors,ratio,crop)
  const {rgb}=region({left:frame.left,top:frame.bottom-4,width:frame.width,height:4})
  const canvas=document.documentElement.style
  canvas.setProperty('--intro-edge',topColor(frame,colors,ratio,crop))
  extendPhoto(canvas,'--intro-edge-photo',layer,rect)
  syncStatusColor()
  canvas.setProperty('--intro-bottom','rgb('+rgb.join(', ')+')')
  canvas.setProperty('--intro-wall-image',layer.style.backgroundImage)
  canvas.setProperty('--intro-wall-position',layer.style.backgroundPosition)
  canvas.setProperty('--intro-wall-size',layer.style.backgroundSize)
  const tint=colorInfo(config.launchColor||introHex[config.theme]).light
  const dark=region(splash.querySelector('strong').getBoundingClientRect()).light/255*.43+tint*.57<.47
  canvas.setProperty('--launch-ink',dark?'white':'#251651')
}
function startLogo(){
  for(const path of splash.querySelectorAll('.inkLines path')){
    path.style.setProperty('--length',Math.ceil(path.getTotalLength())+'px')
  }
  splash.classList.toggle('paused',document.hidden)
  splash.classList.add('play','ready')
}
function hideIntro(){
  ++introRun
  splash.hidden=true
  splash.classList.remove('loading','play','ready','paused')
  splash.querySelector('.intro-wall').style.removeProperty('background-image')
  for(const name of ['--intro-wall-image','--intro-edge-photo'])document.documentElement.style.removeProperty(name)
  root.inert=false
  syncStatusColor()
}
// Settings replays the complete animation independently of startup.
function playIntro(){
  const run=++introRun
  splash.hidden=false
  syncIntroWall()
  startLogo()
  const exit=splash.getAnimations().find(a=>a.animationName==='exitIntro')
  const finish=()=>{if(run===introRun)hideIntro()}
  if(exit)exit.finished.then(finish,()=>{})
  else finish()
}
document.addEventListener('visibilitychange',()=>splash.classList.toggle('paused',document.hidden))
let skipLogo
splash.addEventListener('click',()=>{
  if(splash.hasAttribute('data-resetting'))return
  if(skipLogo)skipLogo()
  else hideIntro()
})
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
async function prepareWallpaper(){
  try{await loadWallpaper()}finally{document.documentElement.classList.remove('starting')}
  syncIntroWall()
  if(!wallpaper){
    const image=new Image()
    image.src=sourceFor(data)
    await image.decode()
  }
}
async function prepareGifs(){
  if(!data.admin?.gif)return
  await ensureGifs()
  await Promise.allSettled([...root.querySelectorAll('.homeGif')].map(img=>img.decode()))
}
async function launchApp(){
  await firstPaint
  read()
  today=studyDay(new Date(),data.late)
  scheduleTick()
  if(resumeRoute){
    splash.classList.remove('loading')
    const validDay=value=>/^\d{4}-\d{2}-\d{2}$/.test(value)?value:today
    page=resumeRoute.page
    month=validDay(resumeRoute.month)
    selected=validDay(resumeRoute.selected)
    report=validDay(resumeRoute.report)
    loadedWall=wallSignature(data)
    if(data.photo||data.admin?.gif)await Promise.all([
      data.photo&&loadWallpaper(true).catch(fail),
      data.admin?.gif&&ensureGifs().catch(fail)
    ])
    render()
    document.documentElement.classList.remove('resuming')
    watchViewport()
    if(resumeRoute.settingsSaved)toast('설정을 저장했어요.')
    return
  }
  watchViewport()
  const run=++introRun
  let skip=false
  const skipped=new Promise(resolve=>{skipLogo=()=>{skip=true;resolve()}})
  splash.classList.add('loading')
  root.inert=true
  render()
  syncIntroWall()
  const ready=Promise.allSettled([dbReady,prepareWallpaper().catch(fail),prepareGifs().catch(fail),
    document.fonts.ready,document.readyState==='loading'?new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true})):null])
  try{
    if(data.intro)startLogo()
    // Keep the original 5.16s drawing and 0.8s fade. Slow loads hold the final frame.
    const fadeEnabled=data.intro&&!reducedMotion()
    const hold=splash.animate([{opacity:1},{opacity:1}],fadeEnabled?5160:5960)
    await Promise.race([hold.finished,skipped])
    hold.cancel()
    await ready
    await nextFrame()
    if(run!==introRun)return
    await nextFrame()
    if(fadeEnabled&&!skip&&run===introRun){
      const fade=splash.animate([{opacity:1},{opacity:0}],{duration:800,easing:'ease-in-out'})
      await Promise.race([fade.finished,skipped])
      fade.cancel()
    }
  }finally{
    skipLogo=null
    if(run===introRun){
      hideIntro()
      // Only the first completed launch in this tab. A route resume skips the intro.
      const key=routeKey+':opened'
      try{
        if(!sessionStorage.getItem(key)){
          sessionStorage.setItem(key,'1')
          refreshRoute($('meta[name="theme-color"]').content)
        }
      }catch{} // Storage may be disabled. Leave the ready home screen visible.
    }
  }
}
launchApp()
window.addEventListener('pageshow',e=>{if(e.persisted){tick();scheduleTick()}})
firstPaint.then(()=>{
  if(location.protocol!=='file:'&&!$('meta[name="local-media"]')&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(console.warn)
})
