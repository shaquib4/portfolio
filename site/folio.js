const $=s=>document.querySelector(s)
const c=$('canvas'),ctx=c.getContext('2d')
let spin=.36,variant=0
const {cos:C,sin:S,PI}=Math
const curve=t=>{
 const a=variant===0?[S(t)+2*S(2*t),C(t)-2*C(2*t),-S(3*t)]:variant===1?[2.5*C(t),1.5*S(2*t),1.35*S(t)]:[(2+.73*C(3*t))*C(t),(2+.73*C(3*t))*S(t),1.24*S(3*t)]
 const [x,y,z]=a,f=spin,d=.46
 const u=x*C(f)-y*S(f),v=x*S(f)+y*C(f)
 return [u,v*C(d)-z*S(d),v*S(d)+z*C(d)]
}
function draw(){
 const dark=document.documentElement.classList.contains('dark')
 ctx.clearRect(0,0,c.width,c.height)
 const rings=[]
 for(let i=0;i<470;i++){
  const t=i*2*PI/470,[x,y,z]=curve(t),next=curve(t+.001)
  let a=next[0]-x,b=next[1]-y,d=next[2]-z
  const h=Math.hypot(a,b,d),r=(.72+.09*C(5*t))*145
  rings.push({z,x:x*145+600,y:y*145+500,r,short:r*Math.abs(d/h),angle:Math.atan2(b,a)+PI/2})
 }
 const cx=(Math.min(...rings.map(o=>o.x))+Math.max(...rings.map(o=>o.x)))/2
 const cy=(Math.min(...rings.map(o=>o.y))+Math.max(...rings.map(o=>o.y)))/2
 const scale=Math.min(1,479/(Math.max(...rings.map(o=>o.y))-cy+117))
 ctx.save();ctx.translate(600,500);ctx.scale(scale,scale);ctx.translate(-cx,-cy)
 const ink=dark?'139,171,255':'20,65,245'
 for(const o of rings.sort((a,b)=>a.z-b.z)){
  ctx.beginPath();ctx.ellipse(o.x,o.y,o.r,o.short,o.angle,0,PI*2)
  ctx.strokeStyle='rgba('+ink+','+(.65+.09*o.z)+')';ctx.lineWidth=1.75;ctx.stroke()
 }
 ctx.restore()
}
$('#theme').onclick=()=>{const d=document.documentElement.classList.toggle('dark');$('#theme').setAttribute('aria-pressed',String(d));draw()}
$('#change').onclick=()=>{variant=(variant+1)%3;spin=.36;$('#formname').textContent=['Trefoil','Lemniscate','Ripple'][variant];draw()}
let start
c.onpointerdown=e=>{start=[spin,e.clientX];c.setPointerCapture(e.pointerId)}
c.onpointermove=e=>{if(start){spin=start[0]+(e.clientX-start[1])*.012;draw()}}
c.onlostpointercapture=()=>start=null
c.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();spin+=e.key==='ArrowRight'?.15:-.15;draw()}}
draw()
const cards=[
 [$('#question').textContent,'It gives the model relevant evidence and gives the reader a source to check.'],
 ['What happens if the retrieved notes don’t cover the question?','A grounded assistant should flag the gap and ask for more information.'],
 ['How can you test retrieval separately from generation?','Check whether the expected passage appears among the top results before generating any answer.']
]
let n=0
$('#reveal').onclick=()=>{
 n=(n+1)%6
 const i=Math.floor(n/2)
 $('#count').textContent='0'+(i+1)+' / 03'
 $('.tracks b').style.width=100*(i+1)/3+'%'
 $('#label').textContent=n%2?'Sample answer':'Active recall · AI systems'
 $('#question').textContent=cards[i][n%2]
 $('#reveal').textContent=n===5?'Start over ↻':n%2?'Next question →':'Reveal answer →'
}
let j=0
$('#approve').onclick=()=>{
 j=(j+1)%3
 $('#expense').textContent=['Requested · Evidence attached','Approved · Ready for payment','Paid · Recorded in the ledger'][j]
 $('#approve').textContent=['Approve sample →','Record payment →','Reset example ↻'][j]
}
