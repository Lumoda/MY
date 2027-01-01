'use strict'

let marking=false,linking=false,yearMode=false
const linkSelection=new Set()
const viewPicker=active=>`<div class="segments viewPicker" aria-label="달력 보기">${['주','월','년'].map((name,n)=>
  `<button type="button" data-do="view:${n}" aria-pressed="${active===n}" class="${active===n?'chosen':''}">${name}</button>`).join('')}</div>`

function yearCalendar(){
  const year=+month.slice(0,4)
  const cards=Array.from({length:12},(_,i)=>{
    const first=year+'-'+pad(i+1)+'-01',count=new Date(year,i+1,0).getDate()
    const offset=date(first).getDay(),prefix=first.slice(0,8)
    const grid=Array.from({length:count},(_,n)=>{
      const day=prefix+pad(n+1)
      const style=day===civil?'current':data.special[day]?'specialDate':timeMode&&records(data,day).total?'hasStudy':''
      return `<span class="${style}" ${n===0?'style="grid-column:'+(1+offset)+'"':''}>${n+1}</span>`
    }).join('')
    return button('pickMonth:'+first,`<b>${i+1}월</b><span class="miniGrid">${days.map(d=>'<small>'+d+'</small>').join('')}${grid}</span>`,'miniMonth '+(civil.startsWith(prefix)?'currentMonth':''))
  }).join('')
  return `<div class="line bar spread"><h2>${year}년</h2>${arrows('year','연도')}</div><div class="yearGrid">${cards}</div>`
}
function calendar(){
  const start=sunday(month)
  const end=new Date(+month.slice(0,4),+month.slice(5,7),0)
  const cells=Math.ceil((end.getDate()+date(month).getDay())/7)*7
  const wrap=content=>frame('캘린더',`<section class="glass panel calendarPanel">${content}</section>`,yearMode?'':screenTime(true),'home','',viewPicker(yearMode?2:1))
  if(yearMode)return wrap(yearCalendar())
  const dates=Array.from({length:cells},(_,i)=>shift(start,i))
  const now=Date.now()
  const times=timeMode?dates.map(d=>records(data,d,now).total):[]
  const peak=Math.max(1,...times)
  const total=times.reduce((sum,t,i)=>sum+(dates[i].slice(0,7)===month.slice(0,7)?t:0),0)
  return wrap(`<div class="spread line bar"><h2>${month.slice(0,4)}년 ${+month.slice(5,7)}월</h2>${arrows('month','달')}</div>
    <div class="month ${timeMode?'timed':''} ${marking?'marking':''}">${days.map(d=>'<b>'+d+'</b>').join('')}
    ${dates.map((day,i)=>{
      const base='day '+(day.slice(0,7)!==month.slice(0,7)?'dim ':'')
      if(timeMode){
        const ms=times[i], full=duration(ms)
        return button('timeDay:'+day,`<strong>${+day.slice(8)}</strong>
          <time>${full.slice(0,5)}<em>${full.slice(5)}</em></time>
          <i><b style="width:${ms?Math.max(5,ms/peak*100):0}%"></b></i>`,
          base+(day===civil?'now ':'')+(ms?'recorded ':'')+(timeDay===day?'picked':''),fmt(day)+' 공부 시간 '+full)
      }
      const {rows,perfect}=agenda(data,day),special=specials(day)
      const badge=special.map(label=>`<span class="specialLabel">${escapeHTML(label)}</span>`).join('')
      return button((marking?'special:':'week:')+day,`<strong>${+day.slice(8)}</strong>${badge}${rows.map(t=>`<span class="${t.done && t.done<=day?'strike':''}">${t.origin<day?'↳ ':''}${escapeHTML(t.text)}</span>`).join('')}`,
        base+(perfect?'perfect ':'')+(day===today?'now':''),fmt(day)+' '+(marking?'특별한 날 편집':'주간 일정')+(special.length?' · '+escapeHTML(special.join(', ')):''))
    }).join('')}</div>
    ${timeMode?`<footer class="spread line"><span>월간 공부 시간</span><b>${duration(total)}</b></footer>
      ${timeDay?dayDetail(timeDay):''}`:
      `<footer class="line legends"><span><i></i> 모두 완료</span>
        <button data-do="mark" aria-pressed="${marking}"><i></i> 특별한 날</button></footer>`}`)
}
function specialEditor(day){
  const labels=specials(day)
  modal('특별한 날',`<form id="specialForm" data-id="${day}"><label>${fmt(day,true)}
    <input autofocus id="specialName" maxlength="50" required placeholder="이름"></label>
    <div class="specialList">${labels.map((label,i)=>`<div class="line spread"><span>${escapeHTML(label)}</span>${button('unmark:'+day+':'+i,'삭제','subtle danger')}</div>`).join('')}</div>
    <div class="line"><button class="primary grow">추가</button></div></form>`)
}
function specials(day){const value=data.special[day];return Array.isArray(value)?value:typeof value==='string'&&value?[value]:[]}
function dayDetail(day){
  const {rows,total}=records(data,day)
  return `<section class="detail"><div class="spread line"><h3>${fmt(day)} · ${duration(total)}</h3>${circle('timeDay:'+day,'close','기록 접기')}</div>
    ${rows.length?recordList(rows,day):'<small>공부 기록이 없어요.</small>'}</section>`
}
function recordList(rows,day){
  return rows.map(r=>`<div class="record line spread"><span>${clock(r.from)} – ${r.live?'측정 중':r.to===+date(shift(day,1))?'24:00:00':clock(r.to)}
    <b>(<span ${r.live?'id="live"':''}>${duration(Math.max(0,r.to-r.from))}</span>)</b></span>
    ${r.running?'':button('deleteRecord:'+r.index,icon('trash',18),'recordRemove','공부 기록 삭제')}</div>`).join('')
}
function removeRecord(i){
  const entry=data.sessions[i]
  if(!entry)return
  if(!confirm(fmt(key(new Date(entry.start)),true)+' '+clock(entry.start)+' – '+clock(entry.end)+'\n이 측정 기록을 삭제할까요?'))return
  data.sessions.splice(i,1)
  save();render()
}
function cellStyle(id){
  const day=id.slice(0,10),h=+id.slice(11),t=data.tasks[id],lock=data.locked[id]
  if(!t&&!lock)return ''
  const join=other=>lock?data.locked[other]===lock:t.group&&data.tasks[other]?.group===t.group
  let cls=lock?(lock==='rest'?'locked resting':'locked'):'planned'
  if(h>7&&join(day+'-'+(h-1)))cls+=' above'
  if(h<(data.late?25:23)&&join(day+'-'+(h+1)))cls+=' below'
  if(lock&&day!==sunday(day)&&join(shift(day,-1)+'-'+h))cls+=' beside'
  return cls
}
function week(){
  const dates=weekOf(selected),slots=planHours(data)
  const carried=dates.flatMap(day=>agenda(data,day).rows.filter(t=>t.origin<day).map(t=>({...t,day})))
  const tool=(action,name,symbol,active)=>`<button type="button" class="pill planTool" aria-pressed="${active}" data-do="${action}">${icon(symbol,16)}${name}</button>`
  return frame('주간 일정',`<section class="glass panel weekPanel">
    <div class="spread line bar"><h2>${fmt(dates[0])} – ${fmt(dates[6])}</h2>${arrows('weekMove','주')}</div>
    <div class="line spread tools"><small>${blocking==='rest'?'휴식할 칸을 선택하세요.':blocking?'제외할 칸을 선택하세요.':linking?'같은 날의 시간을 선택하고 묶기를 누르세요.':'빈칸을 눌러 일정을 입력하세요.'}</small>
      <div class="line">${tool('chain','연속','merge',linking)}${tool('rest','휴식','clock',blocking==='rest')}${tool('block','제외','lock',blocking===true)}
      ${linking?`<button type="button" class="pill" data-do="groupSlots" ${linkSelection.size<2?'disabled':''}>묶기</button>`:''}</div></div>
    <div class="tableBox ${blocking==='rest'?'excluding restMode':blocking?'excluding':linking?'linking':''}"><table><thead><tr><th>시간</th>${dates.map((d,i)=>`<th class="${d===today?'current':''}">${days[i]} <span>${+d.slice(8)}</span></th>`).join('')}</tr></thead>
    <tbody>${slots.map(h=>`<tr><th scope="row">${timeLabel(h)}</th>${dates.map(d=>{
      const id=d+'-'+h, task=data.tasks[id],locked=data.locked[id],cls=cellStyle(id)
      const inactive=blocking?!!task:locked
      const span=task?.group?spanOf(data,id):null
      const center=span?span.hour+Math.floor((span.end-span.hour-1)/2):h
      const betweenRows=span&&((span.end-span.hour)%2===0)
      const content=locked?icon(locked==='rest'?'clock':'lock',17):task&&h===center?`<span class="slotText${betweenRows?' betweenRows':''}">${escapeHTML(task.text)}</span>`:''
      return `<td data-slot="${id}" class="${cls}${linkSelection.has(id)?' anchor':''}"><button type="button" data-do="slot:${id}" ${inactive?'disabled':''} ${linking?`aria-pressed="${linkSelection.has(id)}"`:''} aria-label="${fmt(d)} ${timeLabel(h)} ${locked==='rest'?'휴식':locked?'제외됨':escapeHTML(task?.text||'일정 추가')}" class="${task?.done?'strike':''}">${content}</button></td>`
    }).join('')}</tr>`).join('')}</tbody>
    <tfoot><tr><th aria-label="공부 가능 시간"></th>${dates.map(d=>`<td>${free(data,d)}시간</td>`).join('')}</tr></tfoot></table></div>
    <footer class="weekTotal"><b>주 ${dates.reduce((n,d)=>n+free(data,d),0)}시간</b></footer>
    ${carried.length?`<details><summary>이월된 일정 보기</summary>${carried.map(t=>button('editSlot:'+t.id,fmt(t.day)+' · '+escapeHTML(t.text),'task '+(t.done===t.day?'strike':''))).join('')}</details>`:''}
    </section>`,'','backMonth','wide',viewPicker(0))
}
function slot(id){
  if(blocking){
    if(data.tasks[id])return
    setExclusions([id],data.locked[id]===blocking);return
  }
  if(linking){selectLinkSlots([id]);return}
  slotEditor(taskSlots(data,id))
}
function setExclusions(ids,erase){
  for(const id of ids){
    if(erase){if(data.locked[id]===blocking)delete data.locked[id]}
    else data.locked[id]=blocking
  }
  save()
  // Update neighbours in place so a tap doesn't recreate or shrink the grid.
  for(const cell of root.querySelectorAll('td[data-slot]')){
    const id=cell.dataset.slot
    if(data.tasks[id])continue
    const cls=cellStyle(id)
    if(cell.className===cls)continue
    cell.className=cls
    const button=cell.firstElementChild
    button.innerHTML=data.locked[id]?icon(data.locked[id]==='rest'?'clock':'lock',17):''
    button.setAttribute('aria-label',fmt(id.slice(0,10))+' '+timeLabel(+id.slice(11))+' '+(data.locked[id]==='rest'?'휴식':data.locked[id]?'제외됨':'일정 추가'))
  }
  const counts=weekOf(selected).map(day=>free(data,day))
  root.querySelectorAll('tfoot tr:last-child td').forEach((cell,i)=>cell.textContent=counts[i]+'시간')
  $('.weekTotal b').textContent='주 '+counts.reduce((total,n)=>total+n,0)+'시간'
}
function slotTimes(ids){
  const ranges=[]
  for(const id of ids){
    const hour=+id.slice(11),last=ranges.at(-1)
    if(last&&last.end===hour)last.end++
    else ranges.push({start:hour,end:hour+1})
  }
  return ranges.map(({start,end})=>timeLabel(start)+' – '+timeLabel(end)).join(' · ')
}
function slotEditor(ids){
  if(ids.some(id=>data.locked[id]))return
  const id=ids[0],task=ids.map(id=>data.tasks[id]).find(Boolean)
  const linked=task?.group&&ids.every(k=>data.tasks[k]?.group===task.group)
  const editable=task&&(ids.length===1||linked)
  modal(editable?'일정 편집':ids.length>1?'연속 일정':'새 일정',`<form id="slotForm" data-slots="${ids.join(' ')}">
    <label>${fmt(id.slice(0,10))} · ${slotTimes(ids)}
    <input autofocus required maxlength="100" placeholder="무엇을 공부할까요?" id="taskText" value="${escapeHTML(task?.text||'')}"></label>
    <div class="line">${editable?button('remove:'+id,'삭제'):''}${linked&&ids.length>1?button('unlink:'+id,'연속 해제','subtle'):''}
    <button class="primary grow">저장</button></div></form>`)
}
function saveSlots(ids,text){
  const previous=ids.map(id=>data.tasks[id])
  const done=previous.every(t=>t?.text===text&&t.done)?previous.map(t=>t.done).sort().at(-1):null
  const group=ids.length>1?crypto.randomUUID():null
  for(const id of ids)data.tasks[id]={text,done,group}
}
function selectLinkSlots(ids){
  const day=ids[0].slice(0,10),first=linkSelection.values().next().value
  if(first&&!first.startsWith(day))return toast('같은 날의 시간만 묶을 수 있어요.')
  if(ids.some(id=>data.locked[id]))return toast('제외된 시간이에요.')
  const members=[...new Set(ids.flatMap(id=>taskSlots(data,id)))]
  const remove=members.every(id=>linkSelection.has(id))
  for(const id of members){
    if(remove)linkSelection.delete(id)
    else linkSelection.add(id)
    const cell=root.querySelector('[data-slot="'+id+'"]')
    cell?.classList.toggle('anchor',!remove)
    cell?.firstElementChild.setAttribute('aria-pressed',String(!remove))
  }
  root.querySelector('[data-do=groupSlots]').disabled=linkSelection.size<2
}
function linkSlots(slots){
  const ids=[...new Set(slots.flatMap(id=>taskSlots(data,id)))].sort((a,b)=>+a.slice(11)-+b.slice(11))
  if(ids.length<2)return
  if(ids.some(id=>data.locked[id]))return toast('제외한 시간을 건너뛸 수 없어요.')
  const titles=new Set(ids.map(id=>data.tasks[id]?.text).filter(Boolean))
  if(titles.size>1)return toast('같은 이름의 일정만 연결할 수 있어요.')
  if(titles.size && ids.every(id=>data.tasks[id])){
    saveSlots(ids,[...titles][0]);save();linkSelection.clear();render()
  }else slotEditor(ids)
}

// Keep the table mounted while painting. Each pointer stroke has one operation,
// even if it crosses an already selected cell or scrolls underneath the finger.
function setupBrush(){
  let drag=null,scrollTimer=null,ignoreClick=false,hourScroll=null
  function paint(row,col){
    const {rows,box,anchor,erase,seen}=drag
    if(!box.isConnected||!rows[row]?.cells[col+1])return
    if(linking){
      col=anchor.col
      box.querySelectorAll('.brush').forEach(c=>c.classList.remove('brush'))
      for(let r=Math.min(anchor.row,row);r<=Math.max(anchor.row,row);r++)rows[r].cells[col+1].classList.add('brush')
    }else{
      const steps=Math.max(1,Math.abs(row-drag.row),Math.abs(col-drag.col))
      for(let i=0;i<=steps;i++){
        const r=Math.round(drag.row+(row-drag.row)*i/steps),c=Math.round(drag.col+(col-drag.col)*i/steps)
        const cell=rows[r].cells[c+1],id=cell.dataset.slot
        if(data.tasks[id])continue
        seen.add(id)
        cell.classList.add(erase?'erasing':'brush')
      }
    }
    drag.row=row;drag.col=col
  }
  function update(advance=false){
    const {box,rows,x,y}=drag
    const firstColumn=rows[0].cells[1].getBoundingClientRect().left
    if(x<firstColumn){
      clearInterval(scrollTimer);scrollTimer=null
      return
    }
    const head=box.querySelector('thead th').getBoundingClientRect().bottom
    const foot=box.querySelector('tfoot tr:last-child th').getBoundingClientRect().top
    const edge=y<head+14?-1:y>foot-14?1:0
    if(edge&&advance)rows[drag.row].parentElement.scrollTop+=edge*rows[drag.row].offsetHeight
    const px=Math.max(firstColumn+2,Math.min(x,box.getBoundingClientRect().right-3))
    const py=Math.max(head+3,Math.min(y,foot-3))
    const cell=document.elementFromPoint(px,py)?.closest('[data-slot]')
    if(cell)paint(cell.parentElement.sectionRowIndex,cell.cellIndex-1)
    else if(y>foot-36)paint(rows.length-1,drag.col)
    if(edge&&!scrollTimer)scrollTimer=setInterval(()=>update(true),245)
    if(!edge){clearInterval(scrollTimer);scrollTimer=null}
  }
  root.addEventListener('pointerdown',e=>{
    ignoreClick=false
    if(!e.isPrimary||e.button!==0||page!=='week'||drag||hourScroll)return
    const hour=e.target.closest('.tableBox tbody th')
    if(hour){
      // Touch uses native vertical panning. A mouse can also drag the hours directly.
      if(e.pointerType==='mouse'){
        const body=hour.closest('tbody')
        hourScroll={body,pointer:e.pointerId,start:e.clientY,top:body.scrollTop}
        hour.setPointerCapture(e.pointerId)
      }
      return
    }
    if(!blocking&&!linking)return
    const cell=e.target.closest('[data-slot]')
    if(!cell||cell.firstElementChild.disabled)return
    e.preventDefault()
    const box=cell.closest('.tableBox'),anchor={row:cell.parentElement.sectionRowIndex,col:cell.cellIndex-1}
    const id=cell.dataset.slot
    drag={box,rows:box.querySelector('tbody').rows,anchor,...anchor,id,pointer:e.pointerId,erase:data.locked[id]===blocking,seen:new Set(),x:e.clientX,y:e.clientY}
    box.setPointerCapture(e.pointerId)
    paint(anchor.row,anchor.col)
  })
  root.addEventListener('pointermove',e=>{
    if(hourScroll?.pointer===e.pointerId){
      hourScroll.body.scrollTop=hourScroll.top+hourScroll.start-e.clientY
      return
    }
    if(drag?.pointer!==e.pointerId)return
    drag.x=e.clientX;drag.y=e.clientY;update()
  })
  function finish(e){
    if(hourScroll&&(e.pointerId===undefined||hourScroll.pointer===e.pointerId))hourScroll=null
    if(!drag||e.pointerId!==undefined&&e.pointerId!==drag.pointer)return
    clearInterval(scrollTimer);scrollTimer=null
    const {box,rows,id,row,col,seen,erase}=drag
    drag=null
    box.querySelectorAll('.brush,.erasing').forEach(c=>c.classList.remove('brush','erasing'))
    if(e.type!=='pointerup'||!box.isConnected)return
    ignoreClick=true
    if(linking){
      const first=+id.slice(11),last=+rows[row].cells[col+1].dataset.slot.slice(11)
      const slots=hours.filter(h=>h>=Math.min(first,last)&&h<=Math.max(first,last)).map(h=>id.slice(0,11)+h)
      if(slots.length===1||linkSelection.size)selectLinkSlots(slots)
      else linkSlots(slots)
      return
    }
    setExclusions(seen,erase)
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])window.addEventListener(event,finish)
  root.addEventListener('click',e=>{
    if(ignoreClick&&e.detail&&e.target.closest('.tableBox'))e.stopImmediatePropagation()
    ignoreClick=false
  },true)
}
function planAction(what,id){
  switch(what){
    case 'view':{
      const day=page==='week'?selected:today.startsWith(month.slice(0,7))?today:month
      marking=false
      if(id==='0')go('week',day)
      else{yearMode=id==='2';go('calendar',day)}
      break
    }
    case 'year':month=+id?String(+month.slice(0,4)+Number(id))+'-01-01':civil.slice(0,7)+'-01';render();break
    case 'pickMonth':yearMode=false;go('calendar',id);break
    case 'mark':marking=!marking;render();break
    case 'special':specialEditor(id);break
    case 'unmark':{
      const [day,index]=id.split(':');const labels=specials(day);labels.splice(+index,1)
      if(labels.length)data.special[day]=labels;else delete data.special[day]
      save();specialEditor(day);render();break
    }
    case 'chain':linking=!linking;blocking=false;linkSelection.clear();render();break
    case 'groupSlots':linkSlots([...linkSelection]);break
    case 'rest':case 'block':{const mode=what==='rest'?'rest':true;blocking=blocking===mode?false:mode} linking=false;linkSelection.clear();render();break
    case 'editSlot':slotEditor(taskSlots(data,id));break
    case 'remove':case 'unlink':
      for(const k of taskSlots(data,id)){
        if(what==='remove')delete data.tasks[k]
        else delete data.tasks[k].group
      }
      save();sheet.close();render();break
    case 'deleteRecord':removeRecord(+id);break
  }
}

async function exportPlan(){
  const {tasks,locked,special,late,sessions,subjects}=data
  const notes=await Promise.all((await db('notes','getAll')).map(async note=>{
    const files=[]
    for(const photo of notePhotos(note)){
      const encoded=await new Promise((resolve,reject)=>{
        const reader=new FileReader()
        reader.onload=()=>resolve(reader.result.split(',')[1])
        reader.onerror=()=>reject(reader.error)
        reader.readAsDataURL(photo)
      })
      files.push({encoded,type:photo.type,name:photo.name})
    }
    const {file,...fields}=note
    return {...fields,files}
  }))
  const file=new File([JSON.stringify({format:'L.Scheduler/backup/2',tasks,locked,special,late,sessions,subjects,notes})],
    'L.Scheduler-backup-'+key()+'.json',{type:'application/json'})
  if(navigator.canShare?.({files:[file]})){
    try{await navigator.share({files:[file]});return}
    catch(error){if(error.name==='AbortError')return}
  }
  const url=URL.createObjectURL(file),link=document.createElement('a')
  link.href=url;link.download=file.name;link.click()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function calendarSnapshot(value){
  const check=valid=>{if(!valid)throw Error('calendar')}
  const validDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&key(date(s))===s
  const validSlot=s=>validDay(s.slice(0,10))&&/^-(?:[7-9]|1\d|2[0-5])$/.test(s.slice(10))
  const entries=obj=>{check(obj&&typeof obj==='object'&&!Array.isArray(obj));return Object.entries(obj)}
  check(['L.Scheduler/calendar/1','L.Scheduler/backup/1','L.Scheduler/backup/2'].includes(value?.format)&&typeof value.late==='boolean')
  const result={tasks:{},locked:{},special:{},late:value.late}
  for(const [id,t] of entries(value.tasks)){
    check(validSlot(id)&&t&&typeof t.text==='string'&&t.text.length<=100&&(t.done==null||validDay(t.done))&&(t.group==null||typeof t.group==='string'))
    result.tasks[id]={text:t.text,done:t.done||null,group:t.group||null}
  }
  for(const [id,kind] of entries(value.locked)){
    check(validSlot(id)&&!result.tasks[id]&&(kind===true||kind==='rest'));result.locked[id]=kind
  }
  for(const [day,labels] of entries(value.special)){
    const list=Array.isArray(labels)?labels:[labels]
    check(validDay(day)&&list.every(s=>typeof s==='string'&&s.length<=50));result.special[day]=list
  }
  return result
}
async function importPlan(file){
  let snapshot,notes
  try{
    const value=JSON.parse(await file.text())
    snapshot=calendarSnapshot(value)
    if(value.format==='L.Scheduler/backup/1'||value.format==='L.Scheduler/backup/2')notes=backupNotes(value,snapshot)
  }catch{toast('유효한 L.Scheduler 백업 또는 캘린더 파일을 선택해 주세요.');return}
  if(!confirm(notes?'이 기기의 일정, 공부 시간, 오답노트를 백업 내용으로 교체할까요?':'이 기기의 캘린더 일정을 파일의 일정으로 교체할까요?'))return
  try{
    if(notes)await restoreBackup(snapshot,notes)
    else{
      Object.assign(data,snapshot)
      if(!save())return
    }
    today=studyDay(new Date(),data.late)
    render()
    toast(notes?'학습 기록을 모두 저장했어요.':'캘린더 일정을 가져왔어요.')
  }catch{toast('백업을 저장하지 못했어요. 저장 공간과 권한을 확인해 주세요.')}
}

function backupNotes(value,snapshot){
  const check=valid=>{if(!valid)throw Error('backup')}
  const id=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(s)
  const time=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000
  check([value.sessions,value.subjects,value.notes].every(Array.isArray))
  const subjects=new Set(),notes=new Set()
  snapshot.sessions=value.sessions.map(({start,end})=>{
    check(time(start)&&time(end)&&end>=start)
    return {start,end}
  })
  snapshot.subjects=value.subjects.map(({id:key,name})=>{
    check(id(key)&&!subjects.has(key)&&typeof name==='string'&&name.length<=24)
    subjects.add(key)
    return {id:key,name}
  })
  return value.notes.map(({id:key,subject,text,updated,file,files})=>{
    check(id(key)&&!notes.has(key)&&subjects.has(subject)&&typeof text==='string'&&time(updated))
    notes.add(key)
    check(files===undefined||Array.isArray(files))
    const photos=(files===undefined?(file?[file]:[]):files).map(file=>{
      check(typeof file.encoded==='string'&&typeof file.type==='string'&&(file.type===''||file.type.startsWith('image/')))
      const bytes=Uint8Array.from(atob(file.encoded),char=>char.charCodeAt(0))
      return {schedulerBytes:bytes.buffer,type:file.type,name:typeof file.name==='string'?file.name:undefined}
    })
    return {id:key,subject,text,updated,files:photos}
  })
}

async function restoreBackup(snapshot,notes){
  const conn=await dbReady
  await new Promise((resolve,reject)=>{
    const tx=conn.transaction('notes','readwrite')
    const store=tx.objectStore('notes')
    let previous,next,written=false
    tx.onabort=()=>{
      if(written){
        if(previous===null)localStorage.removeItem(storageKey)
        else localStorage.setItem(storageKey,previous)
      }
      reject(tx.error)
    }
    tx.oncomplete=()=>{data=next;resolve()}
    store.clear()
    for(const note of notes)store.put(note)
    // Check the note writes before updating localStorage. A storage error
    // aborts the pending notes transaction and leaves the previous notes intact.
    store.count().onsuccess=()=>{
      try{
        next={...data,...snapshot}
        previous=localStorage.getItem(storageKey)
        localStorage.setItem(storageKey,JSON.stringify(next))
        written=true
      }catch{tx.abort()}
    }
  })
}
