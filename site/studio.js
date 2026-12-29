const $=id=>document.getElementById(id)
let time='10:00 AM',booked=false
function render(){
 $('headline').textContent=booked?'Sample booking confirmed':'Reminder preview'
 $('time').textContent=booked?'Tomorrow at '+time+'. No real booking was made.':'Your haircut is tomorrow at '+time+'.'
 $('book').textContent=booked?'Reset demo':'Try booking a slot →'
}
const slots=document.querySelectorAll('.slots button')
slots.forEach(slot=>slot.onclick=()=>{
 slots.forEach(item=>item.setAttribute('aria-pressed',String(item===slot)))
 time=slot.textContent
 booked=false
 render()
})
$('book').onclick=()=>{booked=!booked;render()}
let step=0
$('pay').onclick=()=>{
 step=(step+1)%3
 $('progress').textContent=['1 of 3 · Receipt attached. Awaiting approval.','2 of 3 · Approved. Ready for payment.','3 of 3 · Paid. The expense is in the ledger.'][step]
 $('pay').textContent=['Approve sample expense →','Record sample payment →','Reset example'][step]
}
let reveal=false
$('recall').onclick=()=>{
 reveal=!reveal
 $('explain').textContent=reveal?'Earth’s axis is tilted. As Earth orbits the Sun, each hemisphere gets more direct sunlight in summer and less in winter.':'Think of your answer before you reveal it.'
 $('recall').textContent=reveal?'Hide answer':'Reveal answer →'
}
$('copy').onclick=async()=>{
 const email=document.querySelector('a[href^="mailto:"]').getAttribute('href').split('?')[0].slice(7)
 try{await navigator.clipboard.writeText(email);$('message').textContent='Email address copied.'}catch{$('message').textContent=email}
}
