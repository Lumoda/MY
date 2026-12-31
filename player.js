'use strict'
;(()=>{
  const token=document.querySelector('meta[name="local-media"]')?.content
  const audio=new Audio()
  audio.hidden=true
  document.body.append(audio)
  const picker=document.createElement('input')
  picker.type='file'
  picker.multiple=true
  picker.accept='audio/*,.m4a,.mp3,.wav,.aac,.ogg,.opus,.flac,.webm'
  picker.hidden=true
  // Keep the audio picker out of the page flow, even when an input style overrides hidden.
  picker.style.display='none'
  const player=document.createElement('section')
  player.id='player'
  player.setAttribute('aria-label','오디오 재생')
  const glyph=(d,size=24)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+d+'"/></svg>'
  const play=glyph('M5 4Q5 1 8 3L21 11Q23 12 21 13L8 21Q5 23 5 20Z',32)
  const pause=glyph('M5 4Q5 2.5 6.5 2.5H9.5Q11 2.5 11 4V20Q11 21.5 9.5 21.5H6.5Q5 21.5 5 20ZM13 4Q13 2.5 14.5 2.5H17.5Q19 2.5 19 4V20Q19 21.5 17.5 21.5H14.5Q13 21.5 13 20Z',40)
  const skip=back=>`<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="${back?'translate(40 0) scale(-1 1)':''}"><path d="M20 6a15.4 15.4 0 1 0 9 3" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"/><path d="M19 1.5V11L26 6Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round"/></g><text x="20" y="27" font-weight="700" font-size="16" text-anchor="middle" fill="currentColor">10</text></svg>`
  const speaker=loud=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 9h3l5-4q1-1 1 .5v13q0 1.5-1 .5l-5-4H2Z"/>${loud?'<path d="M14 9q3 3 0 6m2-9q6 6 0 12m3-14q7 8 0 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>':''}</svg>`
  player.innerHTML=`<div class="plate">
    <div class="cover"><img alt="" hidden></div>
    <div class="trackInfo">
      <div class="names" aria-live="polite"><button data-key="open">오디오 열기</button><strong></strong><small></small></div>
      <button data-key="list" aria-label="재생 목록과 오디오 열기" aria-expanded="false">
        <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>
      </button>
    </div>
    <div class="details">
      <input type="range" min="0" max="1000" value="0" aria-label="재생 위치">
      <div class="times"><span></span><span></span></div>
      <div class="transport">
        <button data-key="rewind" aria-label="10초 뒤로">${skip(true)}</button>
        <button data-key="toggle" aria-label="재생"></button>
        <button data-key="forward" aria-label="10초 앞으로">${skip(false)}</button>
      </div>
      <div class="volume"><button data-key="mute" aria-label="음소거">${speaker(false)}</button><input type="range" min="0" max="100" value="100" aria-label="음량"><button data-key="louder" aria-label="음량 높이기">${speaker(true)}</button></div>
      <button data-key="route" data-output="speaker">${speaker(true)}<span>기본 출력</span></button>
    </div>
    <div class="sources">
      <button data-key="pick">${icon('add',17)}오디오 열기</button>
      <button data-key="system" hidden>Windows 재생</button>
      <div class="queue"><button data-key="previous">이전</button><small class="source"></small><button data-key="next">다음</button></div>
      <div class="merrySongList" hidden></div>
      <button data-key="fold">접기</button>
    </div></div>`
  const find=selector=>player.querySelector(selector)
  const keyButton=name=>find('[data-key="'+name+'"]')
  const slider=find('input')
  const volume=find('.volume input')
  const route=find('[data-key=route] span')
  const pods=glyph('M7 3C3 3 2 6 2 9s2 4 5 4v6a2 2 0 0 0 4 0V7Q11 3 7 3Zm10 0q-4 0-4 4v12a2 2 0 0 0 4 0v-6q5 0 5-4t-5-6Z',16)
  function output(label=''){
    const usePods=/airpods|buds|headphones?|headset|earphones?|이어폰|에어팟|버즈|헤드[폰셋]|헤드세트/i.test(label)
    const button=keyButton('route')
    button.dataset.output=usePods?'earphones':'speaker'
    button.querySelector('svg').remove()
    button.insertAdjacentHTML('afterbegin',usePods?pods:speaker(true))
    route.textContent=label||'기본 출력'
  }
  async function detectOutput(){
    try{
      const list=await navigator.mediaDevices?.enumerateDevices()
      const current=list?.find(d=>d.kind==='audiooutput'&&d.deviceId===(!system&&audio.sinkId||'default'))
      output(current?.label)
    }catch{output()}
  }
  navigator.mediaDevices?.addEventListener?.('devicechange',detectOutput)
  const supportsVolume=(()=>{audio.volume=.7;const ok=audio.volume<.9;audio.volume=1;return ok})()
  function setVolume(){
    const enabled=supportsVolume&&!system
    volume.disabled=!enabled
    volume.value=system?0:Math.round((audio.muted?0:audio.volume)*100)
    volume.style.setProperty('--progress',volume.value+'%')
    volume.title=enabled?'음량':'기기의 음량 버튼을 사용하세요'
    keyButton('mute').disabled=keyButton('louder').disabled=!enabled
    keyButton('mute').setAttribute('aria-label',audio.muted?'음소거 해제':'음소거')
  }
  volume.addEventListener('input',()=>{audio.muted=false;audio.volume=+volume.value/100;setVolume()})
  audio.addEventListener('volumechange',setVolume)
  async function chooseOutput(){
    try{
      if(!system&&audio.webkitShowPlaybackTargetPicker){audio.webkitShowPlaybackTargetPicker();return}
      if(!system&&navigator.mediaDevices?.selectAudioOutput&&audio.setSinkId){
        const device=await navigator.mediaDevices.selectAudioOutput()
        await audio.setSinkId(device.deviceId)
        output(device.label)
        return
      }
      toast('기기에서 오디오 출력 장치를 선택해 주세요.')
    }catch{toast('출력 장치를 변경하지 않았어요.')}
  }
  function openList(open){
    player.classList.toggle('listing',open)
    keyButton('list').setAttribute('aria-expanded',String(open))
    if(open)showMerryList()
  }
  function showMerryList(){
    const list=find('.merrySongList')
    const songs=data.admin?.merry?merryTracks:[]
    list.hidden=!songs.length
    list.replaceChildren()
    if(!songs.length)return
    const label=document.createElement('small')
    label.textContent='메리 노래'
    list.append(label)
    for(const {id,title} of songs){
      const track=document.createElement('button')
      track.type='button'
      track.dataset.key='merryTrack'
      track.dataset.track=id
      track.textContent=title
      list.append(track)
    }
  }
  const image=find('img')
  const handle=()=>document.querySelector('#app>.home .sideLines')
  const isOpen=()=>deck.isConnected&&deck.classList.contains('open')
  let tracks=[],index=-1,objectURL='',system=!!token,current=null,coverId='',poll=0,version=0,dragging=false,warning=''
  const time=t=>{
    const s=Math.max(0,Math.floor(t||0))
    return (s>=3600?Math.floor(s/3600)+':'+pad(Math.floor(s/60)%60):Math.floor(s/60))+':'+pad(s%60)
  }
  function setCover(url){
    if(url)image.src=url
    else image.removeAttribute('src')
    image.hidden=!url
  }
  image.onerror=()=>{image.hidden=true}
  // Read common ID3v2.3/2.4 text and artwork locally. No upload or artwork search.
  let tags={},artURL=''
  async function readTags(file){
    const head=new Uint8Array(await file.slice(0,10).arrayBuffer())
    if(head.length<10||head[0]!==73||head[1]!==68||head[2]!==51||![3,4].includes(head[3]))return
    const size=(bytes,start,base)=>bytes.slice(start,start+4).reduce((n,b)=>n*base+b,0)
    const length=Math.min(8*1024*1024,size(head,6,128))
    const bytes=new Uint8Array(await file.slice(10,10+length).arrayBuffer())
    const result={}
    let art
    for(let i=0;i+10<=length;){
      const id=String.fromCharCode(...bytes.subarray(i,i+4))
      const count=size(bytes,i+4,head[3]===4?128:256)
      if(!count||i+10+count>bytes.length)break
      const frame=bytes.subarray(i+10,i+10+count)
      i+=10+count
      if(id==='TIT2'||id==='TPE1'||id==='TALB'){
        const format=['windows-1252','utf-16','utf-16be','utf-8'][frame[0]]
        const key={TIT2:'title',TPE1:'artist',TALB:'album'}[id]
        if(format)result[key]=new TextDecoder(format).decode(frame.subarray(1,2048)).replaceAll('\0','').trim()
      }else if(id==='APIC'&&!art){
        const offset=frame.findIndex((b,j)=>j>3&&((b===255&&frame[j+1]===216&&frame[j+2]===255)||(b===137&&frame[j+1]===80&&frame[j+2]===78)))
        if(offset>=0)art=new Blob([frame.subarray(offset)],{type:frame[offset]===255?'image/jpeg':'image/png'})
      }
    }
    if(tracks[index]?.file!==file||system)return
    tags=result
    if(art){artURL=URL.createObjectURL(art);setCover(artURL)}
    local()
    publishTrack()
  }
  function show(item){
    current=item
    const active=!!item?.active
    const selected=tracks[index]
    const title=active?(item.title||'재생 중인 오디오'):''
    const by=active?(item.artist||item.album||(system?'Windows 미디어':'오디오 파일')):warning
    if(find('strong').textContent!==title)find('strong').textContent=title
    find('strong').title=title
    if(find('.names small').textContent!==by)find('.names small').textContent=by
    keyButton('open').hidden=active
    player.classList.toggle('emptyPlayer',!active)
    player.classList.toggle('merryPlaying',active&&!system&&!!selected?.cover)
    setVolume()
    keyButton('system').hidden=!token||system
    find('.source').textContent=active?(system?'Windows':selected?((index+1)+' / '+tracks.length):''):''
    if(!active){setCover(null);coverId='';dragging=false}
    const duration=active&&Number.isFinite(item.duration)?item.duration:0
    const pos=Math.max(0,Math.min(duration,item?.position||0))
    if(!dragging){
      slider.value=duration?pos/duration*1000:0
      paintTime(pos,duration)
    }
    slider.disabled=!duration||!item.seek
    keyButton('rewind').disabled=keyButton('forward').disabled=slider.disabled
    const playing=active&&!!item.playing
    if(keyButton('toggle').dataset.playing!==String(playing)){
      keyButton('toggle').dataset.playing=String(playing)
      keyButton('toggle').innerHTML=playing?pause:play
    }
    keyButton('toggle').setAttribute('aria-label',!active?'오디오 선택 후 재생':playing?'일시정지':'재생')
    keyButton('toggle').disabled=active&&!item.toggle&&!(playing?item.pause:item.play)
    keyButton('previous').disabled=!item?.previous
    keyButton('next').disabled=!item?.next
  }
  function paintTime(position,duration){
    slider.style.setProperty('--progress',slider.value/10+'%')
    find('.times span').textContent=time(position)
    find('.times span:last-child').textContent=duration?'−'+time(duration-position):'–:––'
  }
  function trackInfo(){
    const track=tracks[index]
    if(track.id)return {title:track.title,artist:'메리 노래',album:''}
    const file=track.file
    const name=file?.name.replace(/\.[^.]+$/,'')||''
    const parts=name.split(' - ')
    return {title:tags.title||(parts.length>1?parts.slice(1).join(' - '):name),
      artist:tags.artist||(parts.length>1?parts[0]:file.name.split('.').pop().toUpperCase()+' 오디오'),
      album:tags.album||''}
  }
  function local(){
    if(system)return
    const track=tracks[index]&&trackInfo()
    show(track?{active:true,title:track.title,artist:warning||track.artist,
      duration:audio.duration,position:audio.currentTime,playing:!audio.paused,
      seek:true,previous:true,next:index+1<tracks.length,toggle:true}:null)
  }
  // The system controls follow local audio even when the player card is closed.
  const session=navigator.mediaSession
  function publishTrack(){
    if(!session||!window.MediaMetadata||system||!tracks[index])return
    try{
      const cover=tracks[index].cover
      const artwork=cover?[{src:new URL(cover,document.baseURI).href,sizes:'1280x720',type:'image/png'}]:
        artURL?[{src:artURL}]:[]
      session.metadata=new MediaMetadata({...trackInfo(),artwork})
    }catch{ /* Metadata is optional for local playback. */ }
  }
  function syncPlayback(){
    if(!session||system||!tracks[index])return
    session.playbackState=audio.paused||audio.ended?'paused':'playing'
    const {duration,currentTime,playbackRate}=audio
    if(Number.isFinite(duration)&&duration>0&&Number.isFinite(currentTime)&&playbackRate){
      session.setPositionState?.({duration,playbackRate,position:Math.max(0,Math.min(duration,currentTime))})
    }else session.setPositionState?.()
  }
  function seekLocal(seconds,fast=false){
    if(system||!Number.isFinite(seconds)||!Number.isFinite(audio.duration))return
    const position=Math.max(0,Math.min(seconds,audio.duration))
    if(fast&&audio.fastSeek)audio.fastSeek(position)
    else audio.currentTime=position
    syncPlayback()
    if(isOpen())local()
  }
  function connectSession(enabled){
    if(!session)return
    const actions={
      play:start,pause:()=>audio.pause(),stop:()=>{audio.pause();seekLocal(0)},
      seekbackward:({seekOffset=10}={})=>seekLocal(audio.currentTime-seekOffset),
      seekforward:({seekOffset=10}={})=>seekLocal(audio.currentTime+seekOffset),
      seekto:({seekTime,fastSeek})=>seekLocal(seekTime,fastSeek),
      previoustrack:previous,nexttrack:index+1<tracks.length?()=>load(index+1):null
    }
    for(const [name,handler] of Object.entries(actions)){
      try{session.setActionHandler(name,enabled?handler:null)}catch{ /* Supported actions vary by browser. */ }
    }
    if(enabled){
      publishTrack()
      syncPlayback()
    }else{
      session.metadata=null
      session.playbackState='none'
      session.setPositionState?.()
    }
  }
  async function start(){
    try{await audio.play();warning=''}catch(e){
      if(e.name!=='AbortError')warning=e.name==='NotAllowedError'?'재생 버튼을 눌러 주세요':'재생할 수 없는 파일입니다'
    }
    local()
  }
  function load(i,resume){
    const track=tracks[i]
    if(!track)return
    openList(false)
    system=false;version++;clearTimeout(poll);index=i;warning='';coverId=''
    setCover(track.cover)
    if(artURL)URL.revokeObjectURL(artURL)
    artURL='';tags={}
    if(objectURL)URL.revokeObjectURL(objectURL)
    objectURL=track.file?URL.createObjectURL(track.file):''
    audio.src=objectURL||track.src
    local()
    if(resume){
      audio.volume=resume.volume
      audio.currentTime=resume.time
    }
    if(!resume||resume.playing)start()
    if(track.file&&!track.id)readTags(track.file).catch(()=>{})
    connectSession(true)
  }
  // Transfer File references through this history entry only, then discard them.
  document.addEventListener('schedulerreload',()=>{
    if(system||!tracks[index])return
    const music={tracks,index,time:audio.currentTime,playing:!audio.paused,volume:audio.volume}
    try{history.replaceState({...history.state,schedulerMusic:music},'')}catch{}
  })
  if(history.state?.schedulerMusic){
    const {schedulerMusic:music,...state}=history.state
    history.replaceState(state,'')
    if(resumeRoute){
      tracks=music.tracks
      load(music.index,music)
    }
  }
  function previous(){
    if(audio.currentTime>3||index===0)seekLocal(0)
    else load(index-1)
  }
  for(const event of ['play','playing','pause','loadedmetadata','durationchange','ratechange','seeked','ended']){
    audio.addEventListener(event,()=>{syncPlayback();if(isOpen())local()})
  }
  audio.addEventListener('timeupdate',()=>{if(isOpen())local()})
  audio.addEventListener('ended',()=>{if(!system)load(index+1)})
  picker.addEventListener('change',()=>{
    if(!picker.files.length)return
    tracks=Array.from(picker.files,file=>({file}));picker.value='';load(0)
  })
  document.addEventListener('merrypermissionchange',()=>{
    if(player.classList.contains('listing'))showMerryList()
    if(data.admin?.merry||!tracks[index]?.id)return
    tracks=[];index=-1
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    if(objectURL)URL.revokeObjectURL(objectURL)
    objectURL=''
    if(!system){warning='';connectSession(false);local()}
  })
  async function request(op){
    const r=await fetch('/media/'+op,{method:'POST',headers:{'X-Player':token},cache:'no-store'})
    if(!r.ok)throw Error('media')
    return r.json()
  }
  async function refresh(op='status'){
    clearTimeout(poll)
    if(!token||!system||!isOpen()||player.hidden||document.hidden)return
    const ticket=++version
    try{
      const item=await request(op)
      if(ticket!==version)return
      warning=item.error?'Windows 재생 정보에 접근할 수 없어요':''
      show(item)
      const id=JSON.stringify([item.title,item.artist,item.album])
      if(item.active&&id!==coverId){
        coverId=id;setCover(null)
        const {cover}=await request('cover')
        if(ticket===version)setCover(cover)
      }
    }catch{
      if(ticket===version){warning='Windows 연결을 확인해 주세요';show(null)}
    }
    if(ticket===version&&isOpen())poll=setTimeout(()=>refresh(),op==='status'?1100:300)
  }
  const deck=document.createElement('div')
  deck.id='controlDeck'
  const tiles=document.createElement('div')
  tiles.className='quickTiles'
  deck.append(player,tiles)
  function deckEdges(){
    deck.classList.toggle('aboveFold',deck.scrollTop>2)
    deck.classList.toggle('belowFold',deck.scrollHeight-deck.clientHeight-deck.scrollTop>2)
  }
  deck.addEventListener('scroll',deckEdges,{passive:true})
  new ResizeObserver(deckEdges).observe(deck)
  const moon=glyph('M20 15.6A9 9 0 0 1 8.4 4a9 9 0 1 0 11.6 11.6')
  const chat='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"><path d="M21 11.5c0 5-4 8.5-9 8.5a10 10 0 0 1-4-.8L3 21l1.5-5A8 8 0 0 1 3 11.5C3 6.8 7 3 12 3s9 3.8 9 8.5Z"/><path d="M7 11.5h2m2 0h2m2 0h2"/></svg>'
  const device='<svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none"><rect x="4.5" y="2.5" width="15" height="19" rx="3.2"/><path d="M9 18.2h6M8.5 10.5l2.5 2.7 4.8-5" stroke-linejoin="round" stroke-linecap="round"/></svg>'
  let storageStatus=''
  async function checkStorage(){
    try{
      localStorage.getItem(storageKey)
      await db('media','getKey','wall')
      storageStatus='저장 정상'
    }catch{storageStatus='저장소 확인 필요'}
    updateCards()
  }
  function updateCards(){
    if(document.hidden||!deck.isConnected||deck.hidden)return
    const d=new Date()
    const values={
      day:(d.getMonth()+1)+'월 '+d.getDate()+'일',
      weekday:days[d.getDay()]+'요일',
      time:duration(records(data,key(d)).total),
      device:deviceName(),connection:[navigator.onLine?'온라인':'오프라인',storageStatus].filter(Boolean).join(' · ')
    }
    for(const [id,text] of Object.entries(values)){
      const el=tiles.querySelector('[data-info="'+id+'"]')
      if(el&&el.textContent!==text)el.textContent=text
    }
    const mode=tiles.querySelector('.quickDark')
    if(mode){
      mode.setAttribute('aria-pressed',String(data.dark))
      mode.querySelector('small').textContent=data.dark?'켬':'끔'
    }
  }
  function mountDeck(button){
    const enabled={...initial().controls,...data.controls}
    enabled.chat=data.admin?.chat&&enabled.chat!==false
    enabled.todo=data.admin?.todo
    if(!deck.isConnected){
      player.classList.remove('open')
      deck.classList.remove('open')
      button.after(deck)
    }
    const parts={
      study:`<button type="button" data-do="stats" class="quickStudy wideTile"><span>${icon('timer')}오늘 공부 시간</span><strong data-info="time"></strong></button>`,
      dark:`<button type="button" class="quickDark"><span>${moon}</span><b>다크 모드</b><small></small></button>`,
      date:`<button type="button" data-do="calendar" class="quickDate">${icon('calendar',24)}<b data-info="day"></b><small data-info="weekday"></small></button>`,
      device:`<div class="quickDevice">${device}<b data-info="device"></b><small data-info="connection"></small></div>`,
      chat:`<a class="quickChat" href="codex://threads/01a2c163-d17b-7c63-937a-9ba825e71826" title="이 대화 열기">${chat}<b>대화로 이동</b><small>Codex ↗</small></a>`,
      todo:`<button type="button" data-do="todoSettings" class="quickTodo">${icon('today',24)}<b>${todoName}</b></button>`
    }
    tiles.innerHTML=Object.entries(parts).filter(([name])=>enabled[name]).map(([,tile])=>tile).join('')
    player.hidden=!enabled.music
    tiles.hidden=!tiles.childElementCount
    const narrow=tiles.querySelectorAll(':scope > :not(.wideTile)')
    if(narrow.length%2)narrow[narrow.length-1].classList.add('wideTile')
    deck.hidden=false
    deck.inert=true
    deck.scrollTop=0
    openList(false)
    updateCards()
    if(enabled.device)checkStorage()
    if(enabled.music){
      detectOutput()
      if(system){warning='Windows 재생 정보 확인 중';show(null)}else local()
    }
    deckEdges()
  }
  tiles.addEventListener('click',e=>{
    if(e.target.closest('.quickTodo')){toggleCard(false);return}
    if(!e.target.closest('.quickDark'))return
    data.dark=!data.dark
    save();theme(data);updateCards()
  })
  let cardTimer
  function scheduleCards(){
    clearTimeout(cardTimer)
    if(document.hidden||!deck.isConnected||!isOpen())return
    updateCards()
    cardTimer=setTimeout(scheduleCards,data.start?1000:60000-Date.now()%60000+10)
  }
  document.addEventListener('visibilitychange',scheduleCards)
  for(const name of ['online','offline','resize'])window.addEventListener(name,updateCards)
  let glide=0
  const rise=button=>Number(button.style.getPropertyValue('--rise'))
  const drawBars=(button,t)=>{
    button.style.setProperty('--rise',t)
    const home=button.parentElement
    home.style.setProperty('--quick',t)
    if(t>0&&(!deck.isConnected||deck.hidden))mountDeck(button)
    if(t===0&&deck.isConnected&&!isOpen())deck.hidden=true
  }
  function settleBars(button,open){
    cancelAnimationFrame(glide)
    const from=rise(button),to=Number(open),start=performance.now()
    const duration=reducedMotion()?0:500*Math.sqrt(Math.abs(to-from))
    function frame(now){
      if(!button.isConnected)return
      const p=duration?Math.min(1,Math.max(0,(now-start)/duration)):1
      drawBars(button,from+(to-from)*p*p*(3-2*p))
      if(p<1)glide=requestAnimationFrame(frame)
    }
    frame(start)
  }
  function toggleCard(open){
    const button=handle()
    if(!button)return
    if(open&&(deck.hidden||!deck.isConnected))mountDeck(button)
    button.setAttribute('aria-expanded',String(open))
    button.setAttribute('aria-label',open?'아래로 밀어 제어판 닫기':'위로 밀어 제어판 열기')
    deck.classList.toggle('open',open)
    scheduleCards()
    deck.inert=!open
    player.classList.toggle('open',open&&!player.hidden)
    if(open){
      openList(false)
      if(system&&!player.hidden)refresh()
    }else{
      version++;clearTimeout(poll);dragging=false
    }
    settleBars(button,open)
  }
  document.addEventListener('schedulerexit',()=>{
    audio.pause()
    if(isOpen())toggleCard(false)
  })
  player.addEventListener('click',e=>{
    const target=e.target.closest('button')
    const action=target?.dataset.key
    if(!action)return
    if(action==='list'){openList(!player.classList.contains('listing'));return}
    if(action==='merryTrack'){
      if(!data.admin?.merry)return
      const song=merryTracks.findIndex(track=>track.id===target.dataset.track)
      if(song>=0){tracks=merryTracks;load(song)}
      return
    }
    if(action==='route'){chooseOutput();return}
    if(action==='mute'){audio.muted=!audio.muted;return}
    if(action==='louder'){audio.muted=false;audio.volume=Math.min(1,audio.volume+.1);return}
    if(action==='forward'||action==='rewind'){
      const t=Math.max(0,Math.min(current.duration,(system?current.position:audio.currentTime)+(action==='forward'?10:-10)))
      if(system)refresh('seek/'+Math.round(t*1000))
      else seekLocal(t)
      return
    }
    if(action==='fold'){toggleCard(false);handle()?.focus();return}
    if(action==='open'||action==='pick'||(action==='toggle'&&!current?.active)){picker.click();return}
    if(action==='system'){audio.pause();system=true;connectSession(false);detectOutput();toggleCard(true);return}
    if(system){
      refresh(action==='toggle'&&!current.toggle?(current.playing?'pause':'play'):action)
    }else if(action==='toggle'){if(audio.paused)start();else audio.pause()}
    else if(action==='previous')previous()
    else if(action==='next')load(index+1)
  })
  slider.addEventListener('input',()=>{
    dragging=true
    paintTime(current.duration*slider.value/1000,current.duration)
  })
  slider.addEventListener('change',()=>{
    dragging=false
    const t=current.duration*slider.value/1000
    if(system)refresh('seek/'+Math.round(t*1000))
    else seekLocal(t)
  })
  slider.addEventListener('pointercancel',()=>{dragging=false})
  let touch=null
  document.addEventListener('pointerdown',e=>{
    const button=handle()
    if(!button || !e.isPrimary || e.button!==0)return
    if(!button.contains(e.target)){
      if(isOpen()&&!deck.contains(e.target))toggleCard(false)
      return
    }
    const lift=Math.min(innerHeight*.16,112)
    cancelAnimationFrame(glide)
    touch={x:e.clientX,y:e.clientY,id:e.pointerId,lift,initial:rise(button)}
    button.setPointerCapture(e.pointerId)
  })
  document.addEventListener('pointermove',e=>{
    if(touch?.id!==e.pointerId||!handle())return
    const delta=touch.y-e.clientY
    drawBars(handle(),Math.max(0,Math.min(1,touch.initial+delta/touch.lift)))
  })
  function end(e){
    if(touch?.id!==e.pointerId)return
    const b=handle(),dy=touch.y-e.clientY
    if(b){
      if(e.type==='pointerup'&&Math.abs(dy)>=22&&Math.abs(dy)>Math.abs(touch.x-e.clientX)&&isOpen()!==(dy>0)){
        toggleCard(dy>0)
      }else settleBars(b,isOpen())
    }
    touch=null
  }
  document.addEventListener('pointerup',end)
  document.addEventListener('pointercancel',end)
  document.addEventListener('lostpointercapture',end)
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&isOpen())toggleCard(false)
    if(e.target===handle()&&['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();toggleCard(e.key==='ArrowUp')
    }
  })
  document.addEventListener('visibilitychange',()=>{if(isOpen()&&system)refresh();else syncPlayback()})
})()
