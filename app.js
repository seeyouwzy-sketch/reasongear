const element = id => document.getElementById(id)
const demo = element('demo')
const ring = element('ring')
// File previews open a local image directly in some browsers.
if (location.protocol === 'file:') {
  const link = document.querySelector('.save-code')
  link.removeAttribute('download')
  link.querySelector('span').textContent = '查看原图'
  link.querySelector('svg').style.display = 'none'
}
let timer

function stop() {
  clearTimeout(timer)
  ring.classList.remove('counting')
}

function showResult(phase) {
  stop()
  const light = phase === 'light'
  demo.dataset.phase = phase
  element('keep').hidden = true
  element('play').disabled = light
  element('timer').textContent = '✓'
  element('effort').textContent = light ? '轻度' : 'Ultra'
  const copy = {
    light: ['已降至轻度', '这条消息用轻度推理回答。'],
    keep: ['已保留 Ultra', '你取消了这次降档，继续用 Ultra。'],
    done: ['已恢复 Ultra', '回答结束，下一条消息仍从 Ultra 开始。']
  }
  const [title, message] = copy[phase]
  element('change').textContent = title
  element('status').textContent = message
  if (light) timer = setTimeout(() => showResult('done'), 1700)
}

function start() {
  stop()
  demo.dataset.phase = 'waiting'
  element('effort').textContent = 'Ultra'
  element('change').textContent = '本次降档'
  element('keep').hidden = false
  element('play').disabled = true
  element('status').textContent = '3 秒内点「用原档」可取消本次降档。'
  ring.classList.add('counting')
  const deadline = performance.now() + 3000
  function update() {
    const left = deadline - performance.now()
    if (left <= 0) return showResult('light')
    const seconds = Math.ceil(left / 1000)
    element('timer').textContent = seconds
    timer = setTimeout(update, Math.max(10, left - (seconds - 1) * 1000))
  }
  update()
}

document.querySelectorAll('[data-open]').forEach(button => {
  const dialog = element(button.dataset.open)
  button.setAttribute('aria-haspopup', 'dialog')
  button.setAttribute('aria-controls', dialog.id)
  button.addEventListener('click', () => {
    if (dialog === demo) start()
    dialog.showModal()
    dialog.scrollTop = 0
  })
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const b = dialog.getBoundingClientRect()
    if (event.clientX < b.left || event.clientX > b.right ||
        event.clientY < b.top || event.clientY > b.bottom) dialog.close()
  })
})
demo.addEventListener('close', stop)
element('play').addEventListener('click', start)
element('keep').addEventListener('click', () => showResult('keep'))
