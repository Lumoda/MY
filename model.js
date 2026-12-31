'use strict'
const pad = n => String(n).padStart(2,'0')
function key(d = new Date()) {
  return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
}
const date = day => new Date(day+'T00:00:00')
function shift(day, n) {
  const d = date(day)
  d.setDate(d.getDate()+n)
  return key(d)
}
function studyDay(d = new Date(),late = true) {
  return late && d.getHours() < 2 ? shift(key(d),-1) : key(d)
}
const sunday = day => shift(day,-date(day).getDay())
const weekOf = day => Array.from({length:7},(_,i)=>shift(sunday(day),i))
const hours = Array.from({length:19},(_,i)=>i+7)
const planHours=data=>data.late===false?hours.slice(0,-2):hours
const delta = (a,b) => Math.round((Date.parse(a)-Date.parse(b))/86400000)
const clock = time => {
  const d = new Date(time)
  return pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())
}
const duration = ms => [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(pad).join(':')
function initial() {
  return {exam:['2026-11-19','2027-11-18','2028-11-16'].find(d=>d>=key()) || '2028-11-16',
    tasks:{}, locked:{}, special:{}, start:null, sessions:[], subjects:[], theme:0, photo:false, intro:true,
    bg:'lake',homeModel:'aura',allPages:false,glassMode:false,late:true,dark:false,deviceMode:'auto',
    admin:{gif:false,chat:false,night:false,todo:false,merry:false},gif:{x:50,y:50,width:160},
    todo:{items:[],layout:{x:.12,y:.28,width:270,height:244}},
    controls:{dark:true,music:true,study:true,date:true,device:true}}
}
// Use contiguous spans for drawing the grid, and group membership for editing and completion.
function spanOf(data,id){
  const origin=id.slice(0,10),slot=h=>origin+'-'+h
  let hour=+id.slice(11),end=hour+1
  const group=data.tasks[id]?.group
  if(group){
    while(hour>7 && data.tasks[slot(hour-1)]?.group===group)hour--
    while(end<(data.late===false?24:26) && data.tasks[slot(end)]?.group===group)end++
  }
  return {hour,end}
}
function taskSlots(data,id,available=hours){
  const group=data.tasks[id]?.group
  if(!group)return [id]
  const prefix=id.slice(0,11)
  return available.map(h=>prefix+h).filter(slot=>data.tasks[slot]?.group===group)
}
function agenda(data, day, today = studyDay(new Date(),data.late)) {
  const available=planHours(data)
  const rows = Object.entries(data.tasks)
    .flatMap(([id,t])=>{
      if(data.late===false&&+id.slice(11)>=24)return []
      const origin=id.slice(0,10)
      if(origin!==day&&!(origin<day&&day<=(t.done||today)))return []
      const ids=taskSlots(data,id,available)
      if(ids[0]!==id)return []
      return [{...t,id,origin,ids,hour:+id.slice(11),end:+ids.at(-1).slice(11)+1}]
    })
    .sort((a,b)=>a.origin.localeCompare(b.origin)||a.hour-b.hour)
  const count = rows.filter(t=>t.done && t.done<=day).length
  return {rows,count,perfect:rows.length>0 && count===rows.length}
}
function free(data, day) {
  return planHours(data).filter(h=>!data.locked[day+'-'+h]).length
}
const sessionIndexes=new WeakMap()
function sessionsForDay(sessions,day){
  let index=sessionIndexes.get(sessions)
  if(!index||index.length!==sessions.length){
    index={length:sessions.length,days:new Map(),spanning:[]}
    sessions.forEach((session,i)=>{
      const first=key(new Date(session.start))
      const last=key(new Date(session.end))
      const entry={...session,index:i}
      if(first!==last){index.spanning.push(entry);return}
      if(!index.days.has(first))index.days.set(first,[])
      index.days.get(first).push(entry)
    })
    sessionIndexes.set(sessions,index)
  }
  return [...(index.days.get(day)||[]),...index.spanning]
}
function records(data, day, now = Date.now()) {
  const min = +date(day), max = +date(shift(day,1))
  const all = sessionsForDay(data.sessions,day)
  if(data.start)all.push({start:data.start,end:now,live:true,index:data.sessions.length})
  const rows = all.filter(s=>s.start<max && (s.end>min || s.start===min))
    .map(s=>({...s,from:Math.max(min,s.start),to:Math.min(max,s.end),running:!!s.live,live:!!s.live && now<max}))
    .sort((a,b)=>b.from-a.from||a.index-b.index)
  return {rows,total:rows.reduce((v,r)=>v+Math.max(0,r.to-r.from),0)}
}
if(typeof module!=='undefined') module.exports={key,date,shift,studyDay,weekOf,delta,initial,agenda,free,records,duration}
