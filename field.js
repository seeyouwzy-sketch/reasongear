// A deterministic type field. Only a small fraction of the glyphs pulse.
;(()=>{
 const c=document.querySelector('#field'),ctx=c.getContext('2d'),art=c.closest('.art')
 const pause=document.querySelector('.motion'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const base=document.createElement('canvas'), ink=base.getContext('2d')
 const glow=document.createElement('canvas'),blur=glow.getContext('2d')
 let w,h,px,size,clock,playing=!!art&&!reduce.matches,inView=false,points=[]
 let cursor=null,seed=1
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const pick=str=>str[Math.floor(rand()*str.length)]
 function init(){
   seed=1989
   points=[]
   const rect=c.getBoundingClientRect()
   if(rect.width<1)return
   w=rect.width;h=rect.height;px=Math.min(2,devicePixelRatio||1)
   for(const el of [c,base,glow]){el.width=Math.round(w*px);el.height=Math.round(h*px)}
   size=w/(w<420?38:49)
   const cols=Math.round(w/(size*.61)), rows=Math.round(h/(size*1.01))
   for(const g of [ink,ctx,blur]){
     g.setTransform(px,0,0,px,0,0)
     g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px Menlo,Consolas,monospace'
   }
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
     const x=w*(col+.5)/cols,y=h*(row+.5)/rows
     const u=x/w-.5,v=y/h-.5
     const a=(u-v*.80),b=(u+v*.80)
     const cross=Math.abs(a)<Math.abs(b)
     const dist=Math.min(Math.abs(a),Math.abs(b))
     const width=cross?.082:.09
     const f=(dist-width)*cols
     const inside=Math.abs(v)<.452
     const noise=rand()
     let ch,power
     if(inside&&f<0){
       const edge=Math.abs(f)<1.4
       const band=(Math.cos((cross?b:a)*9+1)*.5+.5)
       power=(edge?.87:.39)+noise*.34+(cross?.10:.03)+band*.23
       if(!cross&&Math.abs(v)<.14)power*=.72
       ch=pick(edge?'XX##0%*8':(power>.8?'0X#&8@%X$01':'10x/+8=:%<'))
     }else{
       const r=rand()
       const haze=inside?Math.exp(-f*.42):0
       if(r>.019+.84*haze)continue
       power=.12+noise*.42+haze*.25
       ch=pick(haze>.32?'+#*0%+:=X':'.·.:+-01')
     }
     ink.fillStyle=power>1.15?'#c1ffbb':power>.93?'#8cff89':power>.75?'#61f878':power>.56?'#3ac65a':power>.37?'#289546':'#17552d'
     ink.fillText(ch,x,y)
     points.push({x,y,ch,phase:rand()*Math.PI*2})
   }
   blur.filter='blur('+size*.58+'px)'
   blur.globalAlpha=.46;blur.drawImage(base,0,0,w,h)
   blur.filter='blur('+size*1.7+'px)'
   blur.globalAlpha=.34;blur.drawImage(base,0,0,w,h)
   draw()
 }
 function draw(){
   ctx.clearRect(0,0,w,h)
   ctx.drawImage(glow,0,0,w,h);ctx.drawImage(base,0,0,w,h)
   if(!playing)return
   const t=performance.now()/1000
   const line=((t*.09)%1)*1.6-.3
   for(const p of points){
     const shimmer=Math.sin(p.phase+t*1.5)
     const dist=cursor?Math.hypot(cursor.x-p.x,cursor.y-p.y):w
     const scan=Math.abs(p.y/h*.8+p.x/w*.2-line)
     if(dist<size*5||shimmer>.982||scan<.028){
       ctx.fillStyle=dist<size*5?'#eaffde':scan<.028?'#caffbeaa':'#abff9877'
       ctx.fillText(p.ch,p.x,p.y)
     }
   }
 }
 function refresh(){
   clearInterval(clock)
   if(!w)return
   draw()
   if(playing&&inView&&!document.hidden)clock=setInterval(draw,100)
   if(pause){
     pause.textContent=playing?'Ⅱ':'▷'
     pause.title=playing?'暂停字符动效':'播放字符动效'
     pause.setAttribute('aria-label',pause.title)
   }
 }
 if(art){
   art.onpointermove=e=>{const pos=c.getBoundingClientRect();cursor={x:e.clientX-pos.left,y:e.clientY-pos.top}}
   art.onpointerleave=()=>cursor=null
   pause.onclick=()=>{playing=!playing;refresh()}
   reduce.onchange=()=>{playing=!reduce.matches;refresh()}
 }
 new ResizeObserver(()=>{init();refresh()}).observe(c)
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;refresh()}).observe(c)
 document.addEventListener('visibilitychange',refresh)
 init();refresh()
})()
