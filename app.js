const el = id => document.getElementById(id)
let clock
function stop() {clearInterval(clock)}
function finish(keep=false) {
  stop()
  el('keep').hidden = true
  el('timer').textContent = '✓'
  el('change').textContent = keep ? '已保留 Ultra' : '已降至轻度'
  el('effort').textContent = keep ? 'Ultra' : '轻度'
  el('status').textContent = keep ? '这次继续用 Ultra 回答。' : '本轮用轻度回答，完成后自动恢复 Ultra。'
  el('play').disabled = false
  if (!keep) clock = setTimeout(() => {
    el('effort').textContent = 'Ultra'
    el('change').textContent = '已恢复 Ultra'
    el('status').textContent = '这轮答完了，下一条消息仍从 Ultra 开始。'
  }, 2200)
}
function start() {
  stop()
  el('effort').textContent = 'Ultra'
  el('timer').textContent = '3'
  el('change').textContent = '本次降档'
  el('keep').hidden = false
  el('play').disabled = true
  el('status').textContent = '3 秒内点「用原档」，可取消本轮降档。'
  let n = 3
  clock = setInterval(() => {
    if (--n === 0) finish()
    else el('timer').textContent = n
  }, 1000)
}
document.querySelectorAll('[data-open]').forEach(button => button.onclick = () => {
  const dialog = el(button.dataset.open)
  dialog.showModal()
  if (dialog.id === 'demo') start()
})
document.querySelectorAll('dialog').forEach(dialog => dialog.onclick = e => {
  if (e.target !== dialog) return
  const b = dialog.getBoundingClientRect()
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close()
})
el('demo').onclose = stop
el('play').onclick = start
el('keep').onclick = () => finish(true)
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('digest').textContent)
    el('copy').textContent = '已复制'
  } catch {
    const selection = window.getSelection()
    selection.selectAllChildren(el('digest'))
    el('copy').textContent = '已选中，请手动复制'
  }
  setTimeout(() => el('copy').textContent = '复制校验值',2200)
}
