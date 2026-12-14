const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
$('#menu').onclick=e=>e.currentTarget.setAttribute('aria-expanded',$('nav').classList.toggle('open'))
const box=$('dialog'),film=$('video'),photo=$('dialog img')
document.addEventListener('click',e=>{
 const shot=e.target.closest('[data-zoom]'),trailer=e.target.closest('[data-play]')
 if(!shot&&!trailer)return
 film.hidden=!trailer;photo.hidden=!shot
 if(shot){const img=shot.querySelector('img');photo.src=img.src;photo.alt=img.alt;photo.className=img.alt==='Island map'?'map':''}
 box.showModal()
 if(trailer){
  film.hidden=true
  const panel=document.createElement('section')
  panel.className='youtube'
  panel.innerHTML=`<iframe title="Greyhaven official Trailer" src="https://www.youtube-nocookie.com/embed/GCsCD4yiF3Q?autoplay=1&amp;playsinline=1&amp;rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
  <div><a href="https://www.youtube.com/watch?v=GCsCD4yiF3Q" target="_blank" rel="noopener">Watch on YouTube ↗</a><button type="button">Use site player</button></div>`
  panel.querySelector('button').onclick=event=>{
   event.stopPropagation()
   panel.remove()
   film.hidden=false
   film.src=film.dataset.src
   film.play().catch(()=>{})
   film.focus()
  }
  box.append(panel)
 }
})
box.onclick=e=>{if(e.target===box||e.target.closest('button'))box.close()}
box.onclose=()=>{box.querySelector('.youtube')?.remove();film.pause();film.removeAttribute('src');film.load()}
const controls=$('.controls')
if(controls){
 const original=$('.words').innerHTML
 controls.onclick=e=>{
 if(!e.target.closest('button'))return
 const b=controls.classList.toggle('alt')
 $('.scene').src=b?'assets/b0.webp':'assets/hero.webp'
 $('.words').innerHTML=b?'<small>Featured project &nbsp; / &nbsp; Base building</small><h1>BVB</h1><p>Build a compound from scratch or turn an existing house into a base. Two building mods for DayZ.</p><div class="actions"><a class="btn" href="bvb.html">Explore BVB ↗</a></div>':original
 $('.controls span').textContent=b?'02':'01'

 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('.words').animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],350)
 }
}
if($('.filters')){
 const search=$('input')
 const filter=()=>{
 const c=$('[aria-pressed=true]').textContent
 let count=0
 all('.card').forEach(el=>{el.hidden=!(c==='All'||el.dataset.cat===c)||!el.textContent.toLowerCase().includes(search.value.trim().toLowerCase());if(!el.hidden)count++})
 $('[role=status]').textContent=count?count+' mod'+(count===1?'':'s'):'No results. Try a different name or category.'
 }
 search.oninput=filter
 all('.filters button').forEach(b=>b.onclick=()=>{all('.filters button').forEach(t=>t.setAttribute('aria-pressed',t===b));filter()})
 filter()
}
if($('form'))$('form').onsubmit=async e=>{
 e.preventDefault()
 const data=new FormData(e.target),status=$('[role=status]'),area=$('[readonly]')
 const text=['Project: '+data.get('project'),data.get('details'),data.get('budget')].join('\n')
 try{await navigator.clipboard.writeText(text);status.textContent='Copied. Paste your brief into a Discord ticket.';area.hidden=true}
 catch{area.hidden=false;area.value=text;area.select();status.textContent='Copy this text into a Discord ticket.'}
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const obs=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(isIntersecting){obs.unobserve(target);target.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'})}
 }))
 all('.quote,.gallery button,.card').forEach(el=>obs.observe(el))
}

photo.onclick=e=>{
 if(!photo.classList.contains('map'))return
 const x=e.offsetX/photo.clientWidth,y=e.offsetY/photo.clientHeight
 if(photo.classList.toggle('zoomed')){
 box.scrollLeft=x*photo.clientWidth-box.clientWidth/2
 box.scrollTop=y*photo.clientHeight-box.clientHeight/2
 }
}
if($('.work-grid')){
 const tabs=all('.work-tabs button'),projects=all('[data-service]')
 tabs.forEach((tab,n)=>tab.onclick=()=>{
  tabs.forEach(t=>t.setAttribute('aria-pressed',t===tab))
  let total=0
  projects.forEach(project=>{
   project.hidden=n!==0&&!project.dataset.service.split(' · ').includes(tab.textContent)
   if(!project.hidden)total++
  })
  $('.work-tabs span').textContent=total+' projects'
 })
 box.classList.add('viewer')
 box.setAttribute('aria-label','Project gallery')
 film.hidden=true
 box.insertAdjacentHTML('beforeend','<section><div aria-live="polite"><strong></strong><small></small></div><button aria-label="Previous image">←</button><output></output><button aria-label="Next image">→</button></section>')
 const bar=box.querySelector('section')
 let shots=[],index=0
 function show(i){
  index=(i+shots.length)%shots.length
  const shot=shots[index],title=shots[0].querySelector('img').alt
  photo.alt=title+' — '+shot.dataset.caption
  photo.src=shot.href
  bar.querySelector('strong').textContent=title
  bar.querySelector('small').textContent=shot.dataset.caption
  bar.querySelector('output').textContent=(index+1)+' / '+shots.length
  bar.querySelectorAll('button,output').forEach(el=>el.hidden=shots.length===1)
 }
 projects.forEach(project=>project.querySelector('a').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault()
  shots=[...project.querySelectorAll('a')]
  show(0)
  box.showModal()
 })
 box.onclick=e=>{if(e.target===box||e.target===box.firstElementChild)box.close()}
 bar.querySelector('button').onclick=()=>show(index-1)
 bar.lastElementChild.onclick=()=>show(index+1)
 box.onkeydown=e=>{
  if(e.key==='ArrowRight')show(index+1)
  if(e.key==='ArrowLeft')show(index-1)
 }
 let touchX
 photo.ontouchstart=e=>touchX=e.touches.length===1?e.touches[0].clientX:null
 photo.ontouchend=e=>{
  if(touchX==null)return
  const dx=touchX-e.changedTouches[0].clientX
  if(Math.abs(dx)>55)show(index+Math.sign(dx))
  touchX=null
 }
}

const reel=$('.reel')
if(reel){
 const track=$('.runway'),items=all('.runway a'),[back,next,toggle]=all('.paging button')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let playing=!motion.matches,visible=false,hover=false,timer
 const step=()=>items[1].offsetLeft-items[0].offsetLeft
 const index=()=>Math.round(track.scrollLeft/step())
 const last=()=>Math.round((track.scrollWidth-track.clientWidth)/step())
 function paint(){
  $('.paging output').textContent=String(index()+1).padStart(2,'0')
  reel.style.setProperty('--fill',100*(index()+1+items.length-1-last())/items.length+'%')
 }
 function move(dir){
  const pos=index()+dir
  track.scrollTo({left:step()*(pos<0?last():pos>last()?0:pos),behavior:motion.matches?'instant':'smooth'})
 }
 function schedule(){
  clearInterval(timer)
  toggle.textContent=playing?'Ⅱ':'▶'
  toggle.setAttribute('aria-label',playing?'Pause slideshow':'Play slideshow')
  if(playing&&visible&&!document.hidden&&!hover&&!track.contains(document.activeElement))
   timer=setInterval(()=>move(1),5500)
 }
 back.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 toggle.onclick=()=>{playing=!playing;schedule()}
 track.onscroll=paint
 track.onpointerenter=e=>{hover=e.pointerType==='mouse';schedule()}
 track.onpointerleave=()=>{hover=false;schedule()}
 track.onpointerdown=e=>{if(e.pointerType==='touch'){playing=false;schedule()}}
 reel.onfocusin=schedule
 reel.onfocusout=()=>setTimeout(schedule)
 document.addEventListener('visibilitychange',schedule)
 new ResizeObserver(paint).observe(track)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{threshold:.25}).observe(track)
 schedule()
}
