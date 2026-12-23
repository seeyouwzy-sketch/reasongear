const el = id => document.getElementById(id)
for (const button of document.querySelectorAll('[data-open]')) {
  button.onclick = () => el(button.dataset.open).showModal()
}
const tabs = [...document.querySelectorAll('.switch button')]
function render(project, keep = false) {
  tabs.forEach((tab,i) => tab.setAttribute('aria-pressed', String(i === Number(project))))
  el('question').textContent = project ? '把刚才的登录按钮改成蓝色，其他地方不动。' : 'Python 的 set 是什么原理？'
  el('decision').textContent = project || keep ? '已保持原样' : '建议精简这一次'
  el('reason').textContent = project ? '这次需要参考刚才的设计。' : keep ? '保留原推理档位和完整上下文。' : '轻度推理，省去无关的项目历史。'
  el('keep').hidden = project
  el('keep').textContent = keep ? '重新精简' : '保持原样'
  el('keep').onclick = () => render(false,!keep)
  el('answer').textContent = project ? '我会保留原来的布局和圆角，只把登录按钮的背景改成蓝色。' : 'Python 的 set 用哈希表存储元素，通过哈希值和相等性比较来去重。'
}
tabs.forEach((tab,i) => tab.onclick = () => render(Boolean(i)))
render(false)
