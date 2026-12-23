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
const send=$('run'),keep=$('keep'),initial=send.innerHTML
let timer,phase,project=false
function announce(label,reason,answer,level){
  $('what').textContent=label
  $('why').textContent=reason
  $('answer').textContent=answer
  $('level').textContent=level
}
function reset(next){
  clearInterval(timer)
  phase='ready'
  project=next
  for(const el of document.querySelectorAll('[data-case]'))el.setAttribute('aria-pressed',String((el.dataset.case==='next')===next))
  $('ask').textContent=next?'把刚才的登录按钮再调亮一点。':'CSS 的 gap 是干什么的？'
  keep.hidden=next
  send.disabled=false
  send.innerHTML=initial
  if(next)announce('保持原样','这次需要前面的设计约定。','模拟发送，看看 Codex 是否记得之前选的颜色。','原档 Ultra')
  else announce('建议精简这一次','轻度推理 · 只带当前问题','点「模拟发送」开始 3 秒倒计时，也可以直接选择「保持原样」。','原档 Ultra')
}
function finish(trim){
  clearInterval(timer)
  phase='done'
  send.disabled=false
  send.textContent='再试一次 ↻'
  keep.hidden=true
  const result=project?'保留深色背景，把登录按钮从薄荷绿调亮到 #91FFD5。':'在 Flex 和 Grid 布局中，gap 用来设置子项之间的间距。'
  announce(trim?'已精简本轮':'已保持原样',trim?'仅本次使用轻度推理，下一轮重新判断。':'沿用原档和完整上下文。',result,trim?'Ultra → 轻度':'原档 Ultra')
}
keep.onclick=()=>finish(false)
send.onclick=()=>{
  if(phase==='done')return reset(project)
  if(project)return finish(false)
  phase='counting'
  send.disabled=true
  send.textContent='等待选择…'
  let left=3
  function tick(){
    if(!left)return finish(true)
    announce(left+' 秒后精简','轻度推理 · 只带当前问题','倒计时结束后自动精简。想保留原档和全部上下文，可以点「保持原样」。','原档 Ultra')
    left--
  }
  tick()
  timer=setInterval(tick,1000)
}
for(const btn of document.querySelectorAll('[data-case]'))btn.onclick=()=>reset(btn.dataset.case==='next')
reset(false)
