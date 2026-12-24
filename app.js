'use strict'
const $ = id => document.getElementById(id)
const menu = document.querySelector('.menu')
function setMenu(open){
  $('nav').classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
}
menu.onclick=()=>setMenu(!$('nav').classList.contains('open'))
document.addEventListener('click',event=>{if(!menu.contains(event.target))setMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){setMenu(false);menu.focus()}})
for(const btn of document.querySelectorAll('[data-pop]')){
  btn.onclick=()=>{if(btn.closest('nav')&&menu.offsetWidth)menu.focus();$(btn.dataset.pop).showModal()}
}
for(const dialog of document.querySelectorAll('dialog')){
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect()
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
  }
}

// Illustrative conversation only. No prompts or control events leave this page.
const scene = $('scenario')
const run = $('run')
const keep = $('keep')
// The two marked positions match the examples in the hero. They are not percentages.
function reasoningMeter() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const point = (angle, radius) => {
    const rad = angle * Math.PI / 180
    return [200 + radius * Math.sin(rad), 190 - radius * Math.cos(rad)].map(n=>n.toFixed(2)).join(' ')
  }
  const segment = (angle, inner, outer) => 'M'+point(angle,inner)+'L'+point(angle,outer)
  const marks = (id, path, width) => {
    const line = document.createElementNS('http://www.w3.org/2000/svg','path')
    line.setAttribute('d',path)
    line.setAttribute('stroke-width',width)
    $(id).append(line)
  }
  let bars='', major='', minor=''
  for (let i=0;i<=96;i++) {
    const a = -80 + i * 160 / 96
    if (i%8===0) major+=segment(a,171,186)
    else minor+=segment(a, i%4 ? 181 : 176,186)
    if (i%2===0) bars+=segment(a,140,167)
  }
  marks('ticks',bars,6.8)
  marks('scale',major,2)
  marks('scale',minor,1)
  const needle=$('needle'), sector=$('sector'), glint=$('glint')
  const low=-80+160*.292, high=-80+160*.94
  let angle=high, frame
  function paint(a) {
    angle=a
    glint.setAttribute('offset',.5+.39*Math.sin(a*Math.PI/180))
    needle.setAttribute('transform','rotate('+a+' 200 190)')
    sector.setAttribute('d','M200 190L0 190A200 200 0 0 1 '+point(a,200)+'Z')
  }
  paint(high)
  return function turn(eco) {
    cancelAnimationFrame(frame)
    const start=angle, stop=eco ? low : high
    if(reduced.matches || start===stop) return paint(stop)
    const at=performance.now()
    function step(now) {
      const t=Math.min(1,Math.max(0,(now-at)/720))
      paint(start+(stop-start)*(.5-.5*Math.cos(t*Math.PI)))
      if(t<1) frame=requestAnimationFrame(step)
    }
    frame=requestAnimationFrame(step)
  }
}
const turnDial=reasoningMeter()
const stages = {
  ready:   {phase:window.ecoxText('正在聊项目'), context:window.ecoxText('完整上下文'), action:window.ecoxText('发送这个问题'), next:'waiting'},
  waiting: {phase:window.ecoxText('建议开启 Eco'), from:window.ecoxText('极高'), eco:true, context:window.ecoxText('只带这一问')},
  light:   {phase:window.ecoxText('简单问题'), from:window.ecoxText('极高'), eco:true, context:window.ecoxText('只带这一问'), action:window.ecoxText('接着问横幅怎么导出'), next:'back'},
  kept:    {phase:window.ecoxText('已保持原样'), context:window.ecoxText('完整上下文'), action:window.ecoxText('接着问横幅怎么导出'), next:'same'},
  back:    {phase:window.ecoxText('回到项目'), from:window.ecoxText('轻度'), context:window.ecoxText('恢复完整上下文'), action:window.ecoxText('再试一次'), next:'ready'},
  same:    {phase:window.ecoxText('继续聊项目'), context:window.ecoxText('完整上下文'), action:window.ecoxText('再试一次'), next:'ready'}
}
let countdown
function showStage(stage) {
  clearInterval(countdown)
  const waiting = stage === 'waiting'
  const project = stage === 'back' || stage === 'same'
  const {phase, from, eco=false, context, action} = stages[stage]
  const delay = eco ? 500 : 3500
  const thinking = $('thinking')
  const busy = project || stage === 'kept' || stage === 'light'
  const reply = project ? document.querySelector('#follow .export') : $('answer')
  const keepFocus = scene.contains(document.activeElement)
  scene.dataset.stage = stage
  $('mode').textContent = eco ? 'ECO' : window.ecoxText('原设置')
  $('phase').textContent = phase
  $('from').hidden = !from
  $('from').textContent = from ? from + ' → ' : ''
  $('current').textContent = eco ? window.ecoxText('轻度') : window.ecoxText('极高')
  turnDial(eco)
  $('why').textContent = context
  $('answer').hidden = stage === 'ready' || waiting
  $('follow').hidden = !project
  $('brief-state').textContent = stage === 'light' ? window.ecoxText('本轮未带横幅要求') : stage === 'back' ? window.ecoxText('已带回横幅要求') : window.ecoxText('首页横幅要求')
  $('pending').hidden = !waiting
  run.hidden = waiting || busy
  thinking.hidden = !busy
  if (busy) {
    reply.hidden = true
    thinking.textContent = (eco ? 'Eco' : window.ecoxText('极高推理')) + window.ecoxText(' · 思考中')
    setTimeout(() => {
      reply.hidden = false
      thinking.hidden = true
      run.hidden = false
      if (keepFocus && document.activeElement === document.body) run.focus({preventScroll:true})
    }, delay)
  }
  if (waiting) {
    let seconds = 3
    $('count').textContent = seconds
    countdown = setInterval(() => {
      if (--seconds === 0) showStage('light')
      else $('count').textContent = seconds
    }, 1000)
  } else {
    run.firstChild.nodeValue = action + ' '
    run.lastElementChild.textContent = project ? '↻' : '→'
  }
  if (keepFocus) (waiting ? keep : run).focus({preventScroll:true})
}
run.onclick = () => {
  const stage = stages[scene.dataset.stage].next
  if (stage && !run.hidden) showStage(stage)
}
keep.onclick = () => {
  if (scene.dataset.stage === 'waiting') showStage('kept')
}
