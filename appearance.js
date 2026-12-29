'use strict'

// Only this tiny colour sample is used for glass contrast on file:// pages.
const nightPalette={w:24,h:14,step:3,rgb:Uint8Array.from(atob('GjQoGDcqGzwyUXF4IUE7ETEqh6OkyeTpwcnWvrbFk6O2w8vb7e3u4+zu3Ofxz9PgYGRUJyUnLiY3RUJNLC0yCAgKDQ0PDg0RFSUfFCklFjAuU3J7Hjw4DSkkhqCkw9ras6Srta/Lip2vt9Hg2+3z2Ofy09zrxsHSrKa6QTlOPDxHPkFIDQ0PCwsNDQwQDg0SGiYiIDEuIDY1T2l3IDk2DSQhh5+itLrOq2aOvo3Af5CovsnWwtTYwNfhtb/PcnGKt768b2t0NjNDJSYsBwcKDQ0PDQ0PDg4TGCQkJDUzIzc3Tmd1Jz08Fisphp2hwKbQt3O7q6fHeY2i0tjh3+vn2uvscX+UDh45LzhIiYuUTVBdExEWDAoPDQ0ODw0OERAVFiMpHi8yGi0wS2ByIjQ3EiQkeouXrrbJpJu2hoWRcoSduM3iyd3ryNvnTl93FSE5Eh8yVk1lWFloDwsPDwwTDw0NEw4MExIXGyUwHCwyGCowSExgHikvEB8hSUlcdnqJoquzd3B8a3uWscPh0tXssLTIHCtDFSA3FyI2DQ8eISUuFA8UEAwTDg0PFRAQFhYdJy09His1GicxPk1kHCYvDRgeaHSAo7DBmqu/fJetWmqEoKjA0NPnkZqzFCA2FSA2ExstHSEsJigyDw0SDgwRCwsPEg8RFxghLzZHIyo3Hyc1OkhjHCYyDxcgY3SHipSqhm6PcmiKUF56jpy0u8TWlaK4Hik+Ex00Ex40HyUvMDE7EA8SCgoPCgoOCwoQFRYiLzhHHio2Hi47NkhkGig1DBoiYF96hXOdcmSGbmCBSlh3tsXZ7Pr+y9jhJS5BERovDxcpDxYePT9JJh0jCwoMDA0VDxAYGBspJTZEJSo5MyxCPjZUMiU6GR8sY1VvfkdwYWSFVll4QE9slajO4u74z9jYJzZRDx43DBQlCA4WOj9IKiYxCgsOCw0UDxIeGR8wKy5BNhcuKBEgIBAcIg4dGxYlRk9jWlNvSl95NElgLTxYo7DH6+/xyM3UNkFXKzFLGB8vDBQiLzhFJCc1CQ0VCQwUDRMgGyY6JBYmKg8fKxEjIRMfIhMdLhglOURdQlx2NkdhLT9XJjRJPERXRExhQktlGR8rKSxDFBkoCREhMjNINjBHBQ4YBgoUCREeEiAzIw8dHw4ZNBAkMRchLRUgMRMfNCg/MUVeKThQJDROIS5CISw9IjA/IS09CxEWDRUkDBEmCQ8ZFh8rGCIvFR8qGyg0Gys5Hy88GhYmGRMiIxMmJRguIBcvHhYvJCdCJjdOIS9FHSdIGyc8Hik3DRIWCg4SAgMDDxckEBgqFiArMUNRP1NkTWZ6VXGFVW+AZoCQ'),c=>c.charCodeAt(0))}
const screens=['컴퓨터','휴대폰','iPad 가로','iPad 세로']
const centerCrop=(z=100)=>({x:50,y:50,z})
const previewShape=()=>innerWidth/innerHeight
function screenIndex(){
  const w=innerWidth,h=innerHeight
  if(/iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)return w>h?2:3
  if(/iPhone|Mobile.*Android|Android.*Mobile/.test(navigator.userAgent)||Math.min(w,h)<=540&&Math.max(w,h)<1000)return 1
  if(navigator.maxTouchPoints>0&&(Math.max(w,h)<=1400||/Android/.test(navigator.userAgent)))return w>h?2:3
  return 0
}
function deviceName(){
  const i=screenIndex()
  if(i===1&&/iPhone/.test(navigator.userAgent))return 'iPhone'
  if(i>1&&!/iPad|MacIntel/.test(navigator.platform+navigator.userAgent))return screens[i].replace('iPad','태블릿')
  return screens[i]
}
const deviceClass=i=>'device d'+Math.min(i,2)
function cropFor(config,i=screenIndex()){
  const saved=config.crops?.[i] || (i===3&&config.crops?.[2])
  if(saved)return {...saved}
  if(!config.photo&&config.bg==='night'&&(i===1||i===3))return {x:74,y:50,z:100}
  return centerCrop()
}
function sourceFor(config,fileURL){
  if(fileURL)return fileURL
  if(config.bg==='lake')return 'lake.png'
  const large=screenIndex()!==1 && (innerWidth*devicePixelRatio>1920||innerHeight*devicePixelRatio>1080)
  return large?'night@2x.webp':'night.jpg'
}
function stock(config){
  return config.bg==='lake'?{ratio:1.6,palette:lakePalette}:{ratio:16/9,palette:nightPalette}
}
function paintWallpaper(el,config,fileURL,crop=cropFor(config)){
  const lake=!fileURL&&config.bg==='lake'
  el.classList.toggle('lake',lake)
  el.style.backgroundImage='url("'+sourceFor(config,fileURL)+'")'
  const ratio=fileURL?config.ratio:stock(config).ratio
  return positionPhoto(el,crop,ratio)
}
async function loadWallpaper(){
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
  if(wallpaper)URL.revokeObjectURL(wallpaper)
  wallpaper=next;palette=colors;data.ratio=ratio
  document.body.classList.toggle('custom',!!wallpaper)
  positionHome()
}
function positionHome(){
  root.classList.add('touch')
  root.classList.toggle('phone',screenIndex()===1)
  const shared=page!=='home'&&data.allPages
  document.body.classList.toggle('wallEverywhere',shared)
  const back=$('#backdrop')
  back.hidden=!shared
  if(shared)paintWallpaper(back,data,wallpaper)
  if(page!=='home'){
    const bar=$('#app>nav.tabs')
    if(!bar)root.insertAdjacentHTML('beforeend',navigation(page))
    return
  }
  const wall=$('#app>.home .wall')
  if(!wall)return
  const crop=cropFor(data)
  paintWallpaper(wall,data,wallpaper,crop)
  adaptGlass(wall.parentElement,wallpaper?palette:stock(data).palette,wallpaper?data.ratio:stock(data).ratio,crop)
}
let resizeFrame,landscape=innerWidth>innerHeight
function resizeApp(){
  cancelAnimationFrame(resizeFrame)
  resizeFrame=requestAnimationFrame(()=>{
    const turned=landscape!==(innerWidth>innerHeight)
    landscape=innerWidth>innerHeight
    positionHome()
    if(!splash.hidden)syncIntroWall()
    if(page==='settings')stylePreviews()
    if(sheet.open&&draft&&$('#movePhoto')){
      if(deviceIndex!==screenIndex())cropDialog(screenIndex())
      else drawCrop()
    }
    if(turned&&!reducedMotion()){
      for(const el of document.querySelectorAll('#app>.home .wall, #backdrop:not([hidden]), .previews .device, #movePhoto')){
        el.animate([{opacity:.84,transform:'scale(1.018)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.7,.28,1)'})
      }
    }
  })
}

const quickNames={dark:'다크 모드',music:'음악',study:'오늘 공부 시간',date:'오늘 날짜',chat:'이 대화로 이동',device:'기기 상태'}
const toggleRow=(id,name,on)=>`<div class="line spread switch"><label for="${id}">${name}</label><input type="checkbox" id="${id}" ${on?'checked':''}></div>`
function settings(){
  draft={...data,controls:{...initial().controls,...data.controls},wall:wallpaper,palette,crops:screens.map((_,i)=>cropFor(data,i))}
  if(!draft.wall)Object.assign(draft,stock(draft))
  return frame('설정',`<section class="glass panel prefs">
    <h2>홈 화면 미리보기</h2>
    <div class="previews"><div class="currentDevice"><div class="device" inert></div><small></small>${button('adjustCurrent','','coverBtn','사진 위치 조정 열기')}</div></div>
    <div class="line center"><label class="pill upload">${icon('camera',18)}배경 사진 선택<input type="file" accept="image/*" id="wallFile"></label>${button('resetWall','기본 배경')}</div>
    <div class="cropAction">${button('adjustCurrent','사진 위치 조정','subtle')}</div>
    ${toggleRow('allPages','모든 화면에 배경 적용',data.allPages)}
    <hr><div class="palettes">${colorPicker('color','테마 색상',themeHex,data.customColor)}${colorPicker('introColor','시작 화면 배경',introHex,data.launchColor)}</div>
    ${toggleRow('dark','다크 모드',data.dark)}
    <div class="line center">${button('storeTheme','테마 저장하기')+button('themes','테마 불러오기')}</div>
    <hr><label class="titleField">시작 화면 이름<input id="appTitle" type="text" maxlength="28" value="${escapeHTML(data.title||appName)}" placeholder="L.Scheduler"></label>
    <div class="line spread switch"><label for="intro">시작 애니메이션</label><div class="line">${button('replay',icon('play',14)+'미리보기','subtle')}<input type="checkbox" id="intro" ${data.intro?'checked':''}></div></div>
    <hr><div class="line spread"><b>수능 시험일</b><input type="date" id="settingsDate" min="2000-01-01" max="2099-12-31" value="${data.exam}"></div>
    ${toggleRow('late','자정 이후 일정 <small id="cutoff"></small>',data.late)}
    ${button('controls','간편 모드 설정'+icon('next',17),'settingLink')}
    <hr><div class="line spread storage"><small>기록과 사진은 이 기기의 현재 브라우저에 저장됩니다.</small>${button('resetData','기록 초기화','subtle danger')}</div>
    </section>`,button('apply','저장','primary'))
}
function fitPreview(box){
  const home=box.querySelector('.home')
  if(!home)return
  const px=n=>n/innerWidth*100+'cqw'
  const min=Math.min(innerWidth,innerHeight),phone=screenIndex()===1
  const tablet=screenIndex()===2&&matchMedia('(min-width:768px) and (min-height:520px) and (any-pointer:coarse)').matches
  home.style.setProperty('--bar-height',px(phone?(innerHeight<=480&&innerWidth>innerHeight?44:54):56))
  home.style.setProperty('--symbol',px(phone?Math.min(24,Math.max(21,innerWidth*.059)):24))
  home.style.setProperty('--handle',px(44))
  const handle=home.querySelector('.sideLines')
  if(tablet)handle.style.cssText='width:'+px(76)+';padding:0 '+px(24)+' 0 '+px(18)
  else handle.removeAttribute('style')
  const badge=home.querySelector('.countdown')
  const edge=px(Math.min(36,Math.max(18,min*.031)))
  Object.assign(badge.style,{left:edge,top:edge,fontSize:px(Math.min(24,Math.max(18,min*.026))),minHeight:px(Math.min(56,Math.max(44,min*.064)))})
}
function stylePreviews(){
  const i=screenIndex(),box=$('.previews .device')
  box.className=deviceClass(i)
  box.parentElement.style.setProperty('--shape',previewShape())
  box.nextElementSibling.textContent=deviceName()
  fitPreview(box)
  const wall=box.querySelector('.wall')
  if(!wall)return
  paintWallpaper(wall,draft,draft.wall,draft.crops[i])
  adaptGlass(wall.parentElement,draft.palette,draft.ratio,draft.crops[i])
}
function updateCutoff(){
  $('#cutoff').textContent=$('#late').checked?'07:00 – 01:00':'07:00 – 00:00'
}
function controlSettings(){
  modal('간편 모드 설정',Object.entries(quickNames).map(([k,name])=>toggleRow('quick-'+k,name,draft.controls[k])).join('')+button('close','완료','primary full'))
}
document.addEventListener('change',e=>{
  if(!draft)return
  const {id,checked}=e.target
  if(id.startsWith('quick-')){draft.controls[id.slice(6)]=checked;preview()}
  if(id==='dark'||id==='allPages'){draft[id]=checked;preview()}
  if(id==='late')updateCutoff()
})
function appearance(config){
  const {theme,customColor,launchColor,dark,allPages,crops,ratio,bg}=config
  return {theme,customColor,launchColor,dark,allPages,crops,ratio,bg}
}
function chooseWallpaper(bg){
  if(draft.file)URL.revokeObjectURL(draft.wall)
  Object.assign(draft,{bg,wall:'',file:null,photo:false,crops:null},stock({bg}))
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
  const list=[['night','자판기 불빛','night.jpg'],['lake','라벤더 호수','lake.png']]
  clearUrls()
  for(const k of keys){
    const saved=await db('media','get',k)
    if(saved)list.push([k,saved.name,saved.file?url(saved.file):saved.settings.bg==='lake'?'lake.png':'night.jpg'])
  }
  if(page!=='settings')return
  modal('테마 불러오기',list.map(([k,name,src])=>button('loadTheme:'+k,`<img alt="" src="${src}"><b>${escapeHTML(name)}</b>${icon('next',17)}`,'themeRow')).join(''))
}
async function loadTheme(id){
  if(id==='night'||id==='lake'){
    chooseWallpaper(id)
    Object.assign(draft,{theme:0,customColor:null,launchColor:null,dark:false})
  }else{
    const saved=await db('media','get',id)
    if(!saved||!draft)return
    if(draft.file)URL.revokeObjectURL(draft.wall)
    const file=saved.file
    Object.assign(draft,saved.settings,{photo:!!file,file,wall:file?URL.createObjectURL(file):''})
    if(file){
      const img=new Image()
      img.src=draft.wall
      await img.decode()
      draft.palette=sampleImage(img)
    }else Object.assign(draft,stock(draft))
  }
  $('#dark').checked=draft.dark
  $('#allPages').checked=draft.allPages
  sheet.close();clearUrls();preview();toast('설정을 저장하면 적용돼요.')
}
async function resetApp(){
  if(!confirm('모든 일정, 공부 기록, 오답노트, 사진, 테마와 설정을 삭제하고 처음 상태로 되돌릴까요? 이 작업은 취소할 수 없습니다.'))return
  const conn=await dbReady
  await new Promise((resolve,reject)=>{
    const tx=conn.transaction(['notes','media'],'readwrite')
    for(const name of ['notes','media'])tx.objectStore(name).clear()
    tx.oncomplete=resolve
    tx.onabort=()=>reject(tx.error)
  })
  localStorage.removeItem(storageKey)
  location.reload()
}
