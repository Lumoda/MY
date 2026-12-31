'use strict'

const developerExtensions=['html','css','js','mjs','cjs','json','webmanifest','md','txt','cs','ps1','svg','ts','tsx','jsx']
const developerExtension=name=>name.slice(name.lastIndexOf('.')+1).toLowerCase()
const isDeveloperSource=name=>!name.startsWith('.')&&name.includes('.')&&developerExtensions.includes(developerExtension(name))

async function developerFiles(folder,prefix=''){
  const entries=[]
  for await(const entry of folder.values()){
    if(entry.name.startsWith('.')||entry.name==='node_modules')continue
    if(entry.kind==='directory')entries.push(...await developerFiles(entry,prefix+entry.name+'/'))
    else if(isDeveloperSource(entry.name))entries.push([prefix+entry.name,entry])
  }
  return entries
}
function developerPath(value){
  const path=value.trim().replaceAll('\\','/')
  const parts=path.split('/')
  if(parts.some(part=>!part||part.startsWith('.')||/[<>:"|?*\u0000-\u001f]|[. ]$/.test(part))||
    !isDeveloperSource(parts.at(-1)))return ''
  return path
}
async function readDeveloperFile(file){
  const decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true})
  const bytes=await file.arrayBuffer()
  try{return decoder.decode(bytes)}
  catch{throw Error('UTF-8로 저장된 소스 파일을 선택해 주세요.')}
}
function developerToolTemplate(){
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>내 도구</title>
  <style>
    body { margin: 24px auto; max-width: 36rem; padding: 0 16px; font: 16px system-ui, sans-serif; }
    button { padding: 8px 16px; font: inherit; }
  </style>
</head>
<body>
  <h1>내 도구</h1>
  <button type="button" id="increment">횟수 늘리기</button>
  <output id="count" aria-live="polite">0</output>
  <script>
    const count = document.querySelector('#count');
    document.querySelector('#increment').addEventListener('click', () => {
      count.value = Number(count.value) + 1;
    });
  </script>
</body>
</html>
`
}
function openDeveloperMode(trigger,authorized=()=>trigger.isConnected&&trigger.closest('details')?.open){
  if(!authorized()||document.querySelector('#developerMode'))return
  const dialog=document.createElement('dialog')
  dialog.id='developerMode'
  dialog.setAttribute('aria-labelledby','developerHeading')
  dialog.innerHTML=`<header><h2 id="developerHeading">개발자 모드</h2><button type="button" class="circle glass" id="devClose" aria-label="닫기">${icon('close',20)}</button></header>
    <div class="line devActions">
      <button type="button" class="primary" id="devFolder">프로젝트 폴더 연결</button>
      <label class="pill upload">소스 파일 열기<input type="file" id="devImport" accept="${developerExtensions.map(ext=>'.'+ext).join(',')}"></label>
    </div>
    <label for="devFiles">프로젝트 파일</label>
    <select id="devFiles" disabled><option value="">파일 선택</option></select>
    <form id="devCreate">
      <label for="devPath">새 파일 경로</label>
      <div class="line">
        <input id="devPath" type="text" placeholder="tools/my-tool.html" required>
        <button class="pill" type="submit">파일 만들기</button>
      </div>
      <small>HTML 파일을 만들면 바로 실행해 볼 수 있는 도구 예제로 시작합니다.</small>
    </form>
    <label for="devSource" id="devFileName">소스 편집기</label>
    <textarea id="devSource" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" disabled></textarea>
    <div class="line devActions">
      <button type="button" class="primary" id="devSave" disabled>사본 다운로드</button>
      <button type="button" class="pill" id="devPreview" disabled>HTML 미리보기</button>
    </div>
    <p id="devStatus" role="status"></p>
    <div id="devPreviewPane" hidden></div>`
  const find=id=>dialog.querySelector('#'+id)
  const [folderButton,importField,fileList,createForm,pathField,editor,saveButton,previewButton,close,preview,status]=
    ['devFolder','devImport','devFiles','devCreate','devPath','devSource','devSave','devPreview','devClose','devPreviewPane','devStatus'].map(find)
  let directory=null,files=new Map(),source=null,busy=false
  // On iPad the installed web sources can be opened as copies without a folder picker.
  const bundled=new Set()
  if(location.protocol==='https:'||location.protocol==='http:'){
    for(const path of ['index.html','sw.js',...Array.from(document.querySelectorAll('script[src],link[rel=stylesheet],link[rel=manifest]'),
      el=>el.getAttribute('src')||el.getAttribute('href'))]){
      if(path&&developerPath(path)===path)bundled.add(path)
    }
  }
  const picker=typeof window.showDirectoryPicker==='function'
  folderButton.hidden=!picker
  const report=message=>{status.textContent=message}
  const dirty=()=>source&&source.saved!==editor.value
  const discard=()=>!dirty()||window.confirm('저장하지 않은 변경사항을 버릴까요?')

  function updateControls(){
    folderButton.disabled=importField.disabled=pathField.disabled=createForm.querySelector('button').disabled=busy
    fileList.disabled=busy||(!directory&&!bundled.size)
    editor.disabled=saveButton.disabled=busy||!source
    previewButton.disabled=busy||!source||developerExtension(source.path)!=='html'
    saveButton.textContent=source?.inProject?'파일에 저장':'사본 다운로드'
  }
  function updateList(){
    fileList.replaceChildren(new Option('파일 선택',''))
    for(const name of directory?files.keys():bundled)fileList.add(new Option(name,name))
    const listed=directory?source?.inProject&&files.has(source.path):source?.bundled
    fileList.value=listed?source.path:''
  }
  function setSource(path,raw,inProject,handle=null,initial='',bundledCopy=false){
    editor.value=raw===null?initial:raw.replace(/^\uFEFF/,'')
    source={path,raw,handle,inProject,bundled:bundledCopy,saved:editor.value}
    find('devFileName').textContent=path
    preview.hidden=true
    preview.replaceChildren()
    updateList()
  }
  async function work(action){
    if(busy||!authorized())return
    busy=true
    updateControls()
    try{await action()}
    catch(error){
      if(error.name!=='AbortError')report(error.name==='NotAllowedError'?'브라우저에서 폴더나 파일 접근을 허용해 주세요.':error.message)
    }finally{
      busy=false
      updateControls()
    }
  }
  function closeEditor(){
    if(!busy&&discard())dialog.close()
  }
  close.addEventListener('click',closeEditor)
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeEditor()})
  dialog.addEventListener('close',()=>dialog.remove(),{once:true})

  folderButton.addEventListener('click',()=>work(async()=>{
    if(!discard())return
    const next=await window.showDirectoryPicker({id:'lumoda-project',mode:'readwrite'})
    try{
      await next.getFileHandle('index.html')
      await next.getFileHandle('app.js')
    }catch(error){
      if(error.name==='NotFoundError')throw Error('index.html과 app.js가 있는 앱 프로젝트 폴더를 선택해 주세요.')
      throw error
    }
    const entries=await developerFiles(next)
    if(!authorized())return
    directory=next
    files=new Map(entries.sort(([a],[b])=>a.localeCompare(b)))
    const handle=files.get('index.html')
    setSource('index.html',await readDeveloperFile(await handle.getFile()),true,handle)
    report(next.name+' 폴더에 연결했어요.')
  }))
  fileList.addEventListener('change',()=>work(async()=>{
    const path=fileList.value
    if(!path||!discard()){updateList();return}
    const handle=files.get(path)
    try{
      if(!directory&&bundled.has(path)){
        const response=await fetch(path,{mode:'same-origin'})
        if(!response.ok)throw Error('앱 소스 파일을 열 수 없어요.')
        setSource(path,await readDeveloperFile(response),false,null,'',true)
        report('현재 버전의 소스입니다. 편집한 내용은 사본으로 다운로드할 수 있어요.')
        return
      }
      setSource(path,await readDeveloperFile(await handle.getFile()),true,handle)
      report(path+' 파일을 열었어요.')
    }catch(error){
      updateList()
      throw error
    }
  }))
  importField.addEventListener('change',()=>work(async()=>{
    const file=importField.files[0]
    importField.value=''
    if(!file||!discard())return
    if(!isDeveloperSource(file.name))throw Error('HTML, CSS, JavaScript 같은 소스 파일을 선택해 주세요.')
    setSource(file.name,await readDeveloperFile(file),false)
    report('변경한 파일을 사본으로 다운로드할 수 있어요.')
  }))
  createForm.addEventListener('submit',e=>{
    e.preventDefault()
    work(async()=>{
      const path=developerPath(pathField.value)
      if(!path)throw Error('지원하는 확장자로 프로젝트 내부의 상대 경로를 입력해 주세요.')
      if(files.has(path))throw Error('이미 있는 파일은 프로젝트 파일 목록에서 열어 주세요.')
      if(!discard())return
      const template=developerExtension(path)==='html'?developerToolTemplate():''
      setSource(path,null,!!directory,null,template)
      source.saved=null
      report('초안을 만들었어요. 사용하려면 저장해 주세요.')
      requestAnimationFrame(()=>editor.focus())
    })
  })
  saveButton.addEventListener('click',()=>work(async()=>{
    if(!source)return
    const value=editor.value
    const original=source.raw||''
    const content=(original.startsWith('\uFEFF')?'\uFEFF':'')+
      (original.includes('\r\n')?value.replaceAll('\n','\r\n'):value)
    if(!source.inProject){
      const link=document.createElement('a')
      const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}))
      link.href=url
      link.download=source.path.split('/').at(-1)
      dialog.append(link)
      link.click()
      link.remove()
      setTimeout(()=>URL.revokeObjectURL(url),30000)
      source.saved=value
      report('사본 다운로드를 요청했어요.')
      return
    }
    if(!authorized())return
    let handle=source.handle
    if(!handle){
      const parts=source.path.split('/')
      const name=parts.pop()
      let parent=directory
      for(const part of parts)parent=await parent.getDirectoryHandle(part,{create:true})
      try{
        await parent.getFileHandle(name)
        throw Error('같은 이름의 파일이 생겼어요. 다른 경로로 만들어 주세요.')
      }catch(error){
        if(error.name!=='NotFoundError')throw error
      }
      handle=await parent.getFileHandle(name,{create:true})
    }
    const current=await readDeveloperFile(await handle.getFile())
    if(current!==original)throw Error('열어 둔 파일이 다른 곳에서 변경됐어요. 편집 내용을 복사해 둔 뒤 파일을 다시 열어 주세요.')
    if(!authorized())return
    const writable=await handle.createWritable({mode:'exclusive'})
    try{
      await writable.write(content)
      await writable.close()
    }catch(error){
      try{await writable.abort()}catch{}
      throw error
    }
    source.handle=handle
    source.raw=content
    source.saved=value
    files.set(source.path,handle)
    updateList()
    report(source.path+' 파일을 저장했어요. 앱 파일 변경은 새로고침 후 확인할 수 있어요.')
  }))
  previewButton.addEventListener('click',()=>{
    if(!authorized()||!source)return
    const frame=document.createElement('iframe')
    frame.title='HTML 도구 미리보기'
    frame.setAttribute('sandbox','allow-scripts')
    frame.srcdoc=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'">${editor.value}`
    preview.replaceChildren(frame)
    preview.hidden=false
    report('현재 HTML의 미리보기예요.')
  })

  report(picker?'index.html이 있는 앱 프로젝트 폴더를 연결하세요.':'이 브라우저에서는 원본을 열고 편집한 사본을 다운로드할 수 있어요.')
  if(bundled.size)report('앱 '+schedulerRelease+'의 소스를 선택하면 편집한 사본을 다운로드할 수 있어요.')
  updateList()
  updateControls()
  document.body.append(dialog)
  dialog.showModal()
}

const liveDeveloperScreens={home:'홈',calendar:'캘린더',week:'주간 일정',timer:'타이머',notes:'오답노트',stats:'공부 기록',settings:'설정'}
let liveDeveloper=null
function developerTarget(key){
  const parts=key.split('.').map(Number)
  const index=parts.pop()
  let element=root
  for(const part of parts)element=element?.children[part]
  const node=element?.childNodes[index]
  return node?.nodeType===Node.TEXT_NODE?node:null
}
function developerTargetKey(node){
  const path=[Array.prototype.indexOf.call(node.parentNode.childNodes,node)]
  for(let element=node.parentElement;element!==root;element=element.parentElement){
    path.unshift(Array.prototype.indexOf.call(element.parentNode.children,element))
  }
  return path.join('.')
}
function applyDeveloperText(){
  for(const [key,entry] of Object.entries(data.devText?.[page]||{})){
    const node=developerTarget(key)
    if(node?.data===entry.original&&node.data!==entry.text)node.data=entry.text
  }
}
document.addEventListener('DOMContentLoaded',()=>{
  const observer=new MutationObserver(applyDeveloperText)
  observer.observe(root,{childList:true,subtree:true,characterData:true})
  applyDeveloperText()
},{once:true})

function makeDeveloperPanelMovable(panel,handle){
  let drag=null,position=null,moved=false
  const moveTo=(x,y)=>{
    const {width,height}=panel.getBoundingClientRect()
    position={
      x:Math.max(8,Math.min(x,innerWidth-width-8)),
      y:Math.max(8,Math.min(y,innerHeight-height-8))
    }
    Object.assign(panel.style,{left:position.x+'px',top:position.y+'px',right:'auto',bottom:'auto'})
  }
  handle.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0)return
    const rect=panel.getBoundingClientRect()
    moved=false
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:rect.left,top:rect.top}
    event.target.setPointerCapture(event.pointerId)
  })
  handle.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y
    if(!moved&&Math.hypot(dx,dy)<4)return
    moved=true
    moveTo(drag.left+dx,drag.top+dy)
  })
  // A drag starting on Close must not also activate it on release.
  handle.addEventListener('click',event=>{
    if(moved&&event.detail){event.preventDefault();event.stopPropagation()}
  },true)
  handle.addEventListener('lostpointercapture',()=>{drag=null})
  handle.addEventListener('keydown',event=>{
    if(event.target.id!=='liveMove')return
    const offset={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[event.key]
    if(!offset)return
    event.preventDefault()
    const {left,top}=panel.getBoundingClientRect()
    moveTo(left+offset[0],top+offset[1])
  })
  const keepVisible=()=>{if(position)moveTo(position.x,position.y)}
  const observer=new ResizeObserver(keepVisible)
  observer.observe(panel)
  window.addEventListener('resize',keepVisible)
  return ()=>{
    observer.disconnect()
    window.removeEventListener('resize',keepVisible)
  }
}

function openLiveDeveloper(trigger){
  if(!trigger.isConnected||!trigger.closest('.adminSettings')?.open||liveDeveloper)return
  const panel=document.createElement('aside')
  liveDeveloper=panel
  panel.id='liveDeveloper'
  panel.setAttribute('aria-label','개발자 모드')
  panel.innerHTML=`<header><h2><button type="button" id="liveMove" title="드래그하거나 방향키로 위치 조정">개발자 모드 ${icon('move',16)}</button></h2><button type="button" id="liveClose" aria-label="개발자 모드 닫기">닫기</button></header>
    <details open><summary>앱 화면</summary>
      <div class="liveRoutes">${Object.entries(liveDeveloperScreens).map(([id,label])=>
        `<button type="button" data-dev-page="${id}">${label}</button>`).join('')}
      <button type="button" data-dev-page="today">오늘의 일정</button></div>
    </details>
    <details open><summary>CORD 기능</summary><div class="liveFlags">
      ${adminCords.map(feature=>feature.command
        ?`<button type="button" data-dev-command="${feature.command}">${feature.label}</button>`
        :`<label><input type="checkbox" data-dev-flag="${feature.key}" ${data.admin?.[feature.key]?'checked':''}>${feature.label}</label>`).join('')}
    </div></details>
    <details id="liveActions"><summary>현재 화면의 기능</summary><ul></ul></details>
    <details open><summary>화면 텍스트</summary>
      <button type="button" id="livePick" aria-pressed="false">화면에서 선택</button>
      <label for="liveText">선택한 글자</label><textarea id="liveText" rows="2" disabled></textarea>
      <div class="line"><button type="button" id="liveSave" disabled>적용</button><button type="button" id="liveRestore" disabled>원래 글자로</button></div>
    </details>
    <p id="liveStatus" role="status">화면이나 기능을 선택할 수 있어요.</p>
    <button type="button" id="liveSource">소스 파일 편집</button>`
  const find=id=>panel.querySelector('#'+id)
  const pick=find('livePick'),input=find('liveText'),saveText=find('liveSave'),restore=find('liveRestore'),status=find('liveStatus')
  const actions=find('liveActions')
  const stopMoving=makeDeveloperPanelMovable(panel,panel.querySelector('header'))
  const targetSelector='h1,h2,h3,h4,label,button,summary,p,small,b,strong,span'
  let target=null,picking=false,highlight=null
  const active=()=>liveDeveloper===panel&&panel.isConnected
  function highlightElement(element){
    if(element===highlight)return
    highlight?.classList.remove('liveTarget')
    highlight=element
    highlight?.classList.add('liveTarget')
  }
  function setPicking(on){
    picking=on
    panel.classList.toggle('picking',on)
    root.classList.toggle('livePicking',on)
    pick.setAttribute('aria-pressed',String(on))
    pick.textContent=on?'선택 취소':'화면에서 선택'
    if(!on)highlightElement(null)
  }
  function resetTarget(){
    target=null
    input.value=''
    input.disabled=saveText.disabled=restore.disabled=true
  }
  function findText(element){
    const chosen=element.closest?.(targetSelector)
    if(!chosen||!root.contains(chosen)||chosen.closest('.device,[inert]'))return null
    const walker=document.createTreeWalker(chosen,NodeFilter.SHOW_TEXT,{
      acceptNode:node=>node.data.trim()&&!node.parentElement.closest('svg,[hidden]')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT
    })
    return walker.nextNode()
  }
  function move(e){if(picking)highlightElement(findText(e.target)?.parentElement||null)}
  function choose(e){
    if(!picking)return
    const node=findText(e.target)
    if(!node)return
    e.preventDefault()
    e.stopImmediatePropagation()
    const key=developerTargetKey(node)
    const entry=data.devText?.[page]?.[key]
    const original=entry?.text===node.data?entry.original:node.data
    target={node,key,page,original}
    input.value=node.data.trim()
    input.disabled=saveText.disabled=restore.disabled=false
    setPicking(false)
    status.textContent='선택한 글자를 편집할 수 있어요.'
    input.focus()
  }
  function updateText(reset){
    if(!target||target.page!==page||!target.node.isConnected){
      resetTarget()
      status.textContent='화면에서 글자를 다시 선택해 주세요.'
      return
    }
    if(!reset&&!input.value.trim()){
      status.textContent='글자를 입력해 주세요.'
      return
    }
    const {node,key,original}=target
    const text=reset?original:original.replace(original.trim(),()=>input.value)
    data.devText??={}
    data.devText[page]??={}
    if(text===original)delete data.devText[page][key]
    else data.devText[page][key]={original,text}
    if(!save())return
    node.data=text
    input.value=text.trim()
    status.textContent=reset?'원래 글자로 돌렸어요.':'이 기기에 글자 변경을 저장했어요.'
  }
  function showActions(){
    if(!actions.open)return
    const list=actions.querySelector('ul')
    list.replaceChildren()
    const found=new Set()
    for(const control of root.querySelectorAll('[data-do]')){
      const action=control.dataset.do.split(':')[0]
      if(found.has(action)||control.closest('.device,[inert]')||!control.getClientRects().length)continue
      found.add(action)
      const item=document.createElement('li')
      const label=control.getAttribute('aria-label')||control.textContent.trim()||action
      item.textContent=label+' · '+action
      list.append(item)
    }
  }
  actions.addEventListener('toggle',showActions)
  const actionObserver=new MutationObserver(showActions)
  actionObserver.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','inert']})
  find('liveClose').addEventListener('click',()=>{
    setPicking(false)
    root.removeEventListener('pointerover',move)
    root.removeEventListener('click',choose,true)
    actionObserver.disconnect()
    stopMoving()
    panel.remove()
    liveDeveloper=null
  })
  pick.addEventListener('click',()=>{
    setPicking(!picking)
    if(picking){
      status.textContent='앱 화면에서 바꿀 글자를 누르세요.'
    }
  })
  panel.addEventListener('click',e=>{
    const command=e.target.closest('[data-dev-command]')?.dataset.devCommand
    if(command){
      const feature=adminCords.find(item=>item.command===command)
      if(page!=='settings'){status.textContent='설정 화면에서 이 명령을 선택해 주세요.';return}
      $('.adminSettings').open=true
      $('#adminCode').value=feature.cord??feature.label
      adminFeature()
      $('#adminFeature').scrollIntoView({block:'center'})
      status.textContent='설정의 CORD에서 확인을 눌러 실행하세요.'
      return
    }
    const destination=e.target.closest('[data-dev-page]')?.dataset.devPage
    if(!destination)return
    setPicking(false)
    resetTarget()
    if(destination==='today')agendaDialog()
    else go(destination)
    status.textContent=(liveDeveloperScreens[destination]||'오늘의 일정')+' 화면을 열었어요.'
  })
  panel.addEventListener('change',e=>{
    const feature=adminCords.find(item=>item.key===e.target.dataset.devFlag)
    if(feature){
      setAdminFeature(feature,e.target.checked)
      e.target.checked=!!data.admin?.[feature.key]
    }
  })
  saveText.addEventListener('click',()=>updateText(false))
  restore.addEventListener('click',()=>updateText(true))
  const source=find('liveSource')
  source.addEventListener('click',()=>openDeveloperMode(source,active))
  root.addEventListener('pointerover',move)
  root.addEventListener('click',choose,true)
  document.body.append(panel)
  find('liveClose').focus()
}
