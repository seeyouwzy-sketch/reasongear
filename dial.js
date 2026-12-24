/* A qualitative reasoning dial. The two stops illustrate the demo; no live usage data. */
;(() => {
  const panel = document.querySelector('.instrument')
  const canvas = panel.querySelector('canvas')
  const screen = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const width = 660, height = 550, cx = 330, cy = 282
  const rad = Math.PI / 180, start = 137, end = 403
  const eco = {key:'eco', name:'ECO', stop:.292, rgb:'159,255,99', text:window.ecoxText('轻度推理 · 只带这一问')}
  const normal = {key:'normal', name:'NORMAL', stop:.94, rgb:'116,236,240', text:window.ecoxText('原有推理强度 · 完整上下文')}
  const buttons = [...panel.querySelectorAll('[data-pick]')]
  let mode = eco, position = 0, animation
  let ctx=screen
  const tint = a => 'rgba('+mode.rgb+','+a+')'
  function stroke(path, color, weight=1) {
    ctx.strokeStyle = color
    ctx.lineWidth = weight
    ctx.stroke(path)
  }
  function arc(radius, a, b, color, weight=1){
    const p = new Path2D()
    p.arc(cx,cy,radius,a*rad,b*rad)
    stroke(p,color,weight)
  }
  function line(x,y,x2,y2,color,weight=1) {
    const p = new Path2D()
    p.moveTo(x,y);p.lineTo(x2,y2)
    stroke(p,color,weight)
  }
  function radiusMark(r1,r2,angle,color,weight=1) {
    const x=Math.cos(angle*rad),y=Math.sin(angle*rad)
    line(cx+r1*x,cy+r1*y,cx+r2*x,cy+r2*y,color,weight)
  }
  function halo(x,y,r,color) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,tint(0))
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  function text(s,x,y,font,color,spacing=0) {
    ctx.font=font
    ctx.fillStyle=color
    ctx.textAlign='center'
    ctx.letterSpacing=spacing+'px'
    ctx.fillText(s,x,y)
    ctx.letterSpacing='0px'
  }
  function mark(){
    ctx.save()
    const isEco=mode===eco
    const shape=new Path2D(isEco ?
      'M267 253C248 165 339 187 397 133C395 218 374 277 288 263C308 235 347 224 369 173C330 228 300 211 267 253Z' :
      'M330 137 411 178 330 219 249 178ZM249 207 267 198 330 230 393 198 411 207 330 248ZM249 236 267 227 330 259 393 227 411 236 330 277Z')
    halo(330,217,125,tint(.17))
    const shade=ctx.createLinearGradient(285,155,361,270)
    shade.addColorStop(0,tint(.07));shade.addColorStop(1,tint(.3))
    ctx.fillStyle=shade;ctx.fill(shape)
    ctx.shadowColor=tint(.74);ctx.shadowBlur=9
    stroke(shape,tint(.84),1.8)
    if(isEco) {
      const stem=new Path2D('M248 279Q268 242 321 222Q278 247 256 280Z')
      ctx.fillStyle=tint(1);ctx.fill(stem)
    }
    ctx.shadowBlur=0
    ctx.clip(shape)
    let seed=519
    const random=()=> (seed=(1664525*seed+1013904223)>>>0)/4294967296
    for(let y=133;y<288;y+=8.5) for(let x=241;x<416;x+=5.3) {
      const light=random()
      text('10X+/#01'[Math.floor(random()*8)],x,y,'bold 8.8px Menlo,monospace',
        light>.82?'#eaffdb':tint(.32+.66*light))
    }
    ctx.restore()
  }
  function logo(){
    ctx.save()
    const isEco=mode===eco
    ctx.translate(cx,299)
    ctx.transform(1,0,-.18,1,0,0)
    if(isEco){
      ctx.translate(-103,0)
      ctx.fillStyle=tint(1)
      ctx.shadowBlur=19;ctx.shadowColor=tint(.22)
      const letters=new Path2D('M0 0H60V12H15V21H55V32H15V42H60V54H0Z M134 0V13H92Q85 13 85 21V34Q85 41 92 41H134V54H88Q69 54 69 36V19Q69 0 88 0Z M163 0H194Q215 0 215 19V35Q215 54 194 54H163Q143 54 143 35V19Q143 0 163 0Z M166 13Q159 13 159 21V33Q159 41 166 41H192Q199 41 199 33V21Q199 13 192 13Z')
      ctx.fill(letters,'evenodd')
    }else{
      ctx.scale(1.13,1)
      text('NORMAL',4,46,'800 46px "Avenir Next",Arial,sans-serif',tint(1),1)
    }
    ctx.restore()
    text(mode.text,cx,399,'500 23px -apple-system,"PingFang SC",sans-serif','#cfdfd6',1)
  }
  function draw(){
    ctx.clearRect(0,0,width,height)
    const angle=start+(end-start)*position
    const needleX=cx+220*Math.cos(rad*angle),needleY=cy+220*Math.sin(rad*angle)
    const disc=ctx.createRadialGradient(cx,cy-50,10,cx,cy,258)
    disc.addColorStop(0,'#11221b');disc.addColorStop(.65,'#0a1411')
    disc.addColorStop(1,'#0a100f')
    const rim=new Path2D()
    rim.arc(cx,cy,255,0,Math.PI*2)
    ctx.fillStyle=disc
    ctx.fill(rim)
    // Fine drafting marks around the outer ring
    arc(263,128,412,'#2c4339')
    arc(258,132,408,'#1b3027')
    arc(249,start,end,'#385044',1)
    arc(197,start,end,'#374d40',1)
    arc(188,124,416,'#20392e',1)
    for(let i=0;i<=120;i++){
      const a=start+(end-start)*i/120
      radiusMark(i%10===0?249:i%5===0?253:256,260,a,i%10===0?'#a2bdb0':'#587365',i%10===0?1.8:1)
      if(i%10===0)radiusMark(192,197,a,'#7f998b',1.3)
    }
    halo(needleX,needleY,122,tint(.17))
    const gradient=ctx.createLinearGradient(70,440,mode===eco?164:538,96)
    gradient.addColorStop(0,mode===eco?'#239768':'#127068')
    gradient.addColorStop(.55,mode===eco?'#6cf679':'#41d6c5')
    gradient.addColorStop(1,mode===eco?'#d6ff68':'#a4fcff')
    const count=86
    for(let i=0;i<count;i++){
      const a=start+(end-start)*(i+.5)/count
      const on=a<=angle
      const lineWidth=on?6.7:6.2
      radiusMark(206,240,a,on?gradient:'#263931',lineWidth)
      if(on)radiusMark(231,240,a,'#edffe938',lineWidth)
    }
    arc(201,start,angle,tint(.96),2)
    for(let i=0;i<4;i++)arc(273,172+i*57,178+i*57,tint(.28),1)
    // The marker and the segmented arc move as one.
    ctx.save()
    ctx.translate(cx,cy);ctx.rotate(angle*rad)
    ctx.shadowBlur=11;ctx.shadowColor=tint(.8)
    ctx.fillStyle='#efffec'
    ctx.fill(new Path2D('M173 -8L192 0 173 8ZM203 -2H248V2H203Z'))
    ctx.restore()
    for(let i=0;i<2;i++){
      const x=i?535:125
      text(i?'HIGH':'LOW',x,490,'bold 14px Menlo,monospace',i===(mode===eco?0:1)?tint(.95):'#89a499',2)
    }
    for(const x of [32,628])for(const y of [49,498]){
      line(x-6,y,x+6,y,'#456554');line(x,y-6,x,y+6,'#456554')
    }
    if(!mode.emblem){
      const layer=document.createElement('canvas')
      layer.width=520;layer.height=500
      ctx=layer.getContext('2d')
      ctx.setTransform(2,0,0,2,-400,-180)
      mark()
      mode.emblem=layer
      ctx=screen
    }
    ctx.drawImage(mode.emblem,200,90,260,250)
    logo()
  }
  function sweep(from, to) {
    cancelAnimationFrame(animation)
    if(reduced.matches){position=to;draw();return}
    const startAt=performance.now()
    function frame(now){
      const t=Math.max(0,Math.min(1,(now-startAt)/650))
      position=from+(to-from)*(1-(1-t)**3)
      draw()
      if(t<1)animation=requestAnimationFrame(frame)
    }
    animation=requestAnimationFrame(frame)
  }
  function select(key) {
    if(key===mode.key)return
    mode=key==='eco'?eco:normal
    panel.dataset.mode=mode.key
    panel.querySelector('#readout').textContent=mode.name+' · '+mode.text
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.pick===key))
    sweep(position,mode.stop)
  }
  for(const b of buttons)b.addEventListener('click',()=>select(b.dataset.pick))
  ctx.setTransform(2,0,0,2,0,0)
  reduced.addEventListener('change',()=>sweep(position,mode.stop))
  sweep(normal.stop,mode.stop)
})()
