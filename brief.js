;(()=>{
  const types=[
    ['Website','a website','website',[['Get enquiries','get in touch about my services'],['Take bookings','book appointments online'],['Sell products','browse and buy products']]],
    ['Web app','a web app','web app',[['Manage tasks','manage tasks in one place'],['Track data','track their progress in a dashboard'],['Collaborate','work together on shared projects']]],
    ['Mobile app','a mobile app','mobile app',[['Work offline','use the app without an internet connection'],['Order online','place orders from their phones'],['Get updates','receive timely updates']]],
    ['Redesign','a redesign','new design',[['Simplify navigation','find what they need more easily'],['Improve mobile','browse comfortably on a phone'],['Boost sign-ups','sign up in fewer steps']]]
  ]
  const field=$('#body'), custom=$('#goal-input'), draft=$('#draft')
  const name=$('#name'), due=$('#due')
  let kind=0,scope=2,pick=0,manual=false,own='',edited=null,generated='',timer
  function group(selector,options,selected,onChange){
    const container=$(selector)
    const items=options.map((label,i)=>{
      const btn=document.createElement('button')
      btn.textContent=label
      btn.setAttribute('aria-pressed',selected===i)
      btn.onclick=()=>{
        items.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
        onChange(i)
      }
      return btn
    })
    container.replaceChildren(...items)
  }
  function goals(){
    const type=types[kind]
    $('#goal-question').textContent='What should the '+type[2]+' do?'
    group('#goal-choices',type[3].map(t=>t[0]),pick,i=>{pick=i;custom.value='';generate()})
  }
  function generate(){
    const type=types[kind]
    const outcome=custom.value.trim()
    const help=['design','development','design and development'][scope]
    const end=outcome?outcome+(/[.!?]$/.test(outcome)?'':'.'):'I want people to be able to '+type[3][pick][1]+'.'
    generated='Hi Sayan,\n\nI’m planning '+type[1]+' and need help with '+help+'. '+end+'\n\nCould we discuss the next steps?'
    draft.textContent=generated
    $('#copy span').textContent='Copy brief'
    if(!manual&&edited===null)field.value=generated
    status()
  }
  function status(){
    field.setCustomValidity('')
    $('#state').textContent=manual?'Your own message':edited!==null?'Edited draft':'Synced with your brief'
    $('#restore').hidden=manual||edited===null
    $('#count').textContent=field.value.length+' / 1400'
    const extra=[name.value.trim()?'Name: '+name.value.trim():'',due.value?'Timeline: '+due.value:''].filter(Boolean).join('\n')
    $('#preview').hidden=!extra
    $('#preview').textContent=extra?'Included below your message\n'+extra:''
    return field.value.trim()+(extra?'\n\n'+extra:'')
  }
  function switchMode(ownMode){
    manual=ownMode
    $('#auto-mode').setAttribute('aria-pressed',!manual)
    $('#own-mode').setAttribute('aria-pressed',manual)
    field.value=manual?own:edited??generated
    status()
  }
  function go(ownMode){
    switchMode(ownMode)
    const target=$('#message')
    if(lenis)lenis.scrollTo(target,{offset:-16})
    else target.scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
    if(!matchMedia("(pointer:coarse)").matches)field.focus({preventScroll:true})
  }
  group('#type-choices',types.map(t=>t[0]),kind,i=>{kind=i;pick=0;custom.value='';goals();generate()})
  group('#scope-choices',['Design','Development','Both'],scope,i=>{scope=i;generate()})
  custom.oninput=()=>{
    $('#goal-choices').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',!custom.value.trim()&&i===pick))
    generate()
  }
  $('#use').onclick=()=>{
    if(edited!==null && edited!==generated && !confirm('Replace the edited draft with this brief? Your separate handwritten message will stay saved on this page.'))return
    edited=null
    go(false)
  }
  $('.direct').onclick=e=>{e.preventDefault();e.stopPropagation();go(true)}
  $('#own-mode').onclick=()=>switchMode(true)
  $('#auto-mode').onclick=()=>switchMode(false)
  $('#restore').onclick=()=>{if(confirm('Replace your edits with the current brief?')){edited=null;switchMode(false)}}
  field.oninput=()=>{
    if(manual)own=field.value
    else edited=field.value===generated?null:field.value
    status()
  }
  name.oninput=due.onchange=status
  $('#copy').onclick=async()=>{
    clearTimeout(timer)
    try{
      await navigator.clipboard.writeText(generated)
      $('#copy span').textContent='Copied!'
    }catch{
      window.getSelection().selectAllChildren(draft)
      $('#copy span').textContent='Select Copy'
    }
    timer=setTimeout(()=>$('#copy span').textContent='Copy brief',2200)
  }
  const submit=$('#wa'), caption=$('#wa span')
  const normalCaption=caption.textContent
  function resetLaunch(){
    submit.disabled=false
    caption.textContent=normalCaption
    $('.plane').style.visibility=''
  }
  window.addEventListener('pageshow',resetLaunch)
  $('#chat').onsubmit=async e=>{
    e.preventDefault()
    if(submit.disabled)return
    if(!field.value.trim()){
      field.setCustomValidity('Please enter a message.')
      field.reportValidity()
      return
    }
    const number=$('.contact-links [href^="tel:"]').href.replace(/\D/g,'')
    const link='https://wa.me/'+number+'?text='+encodeURIComponent(status())
    submit.disabled=true
    caption.textContent='Opening WhatsApp…'
    try{
      if(!reduced.matches)await flyToWhatsApp()
    }finally{
      // A same-tab link can open after the flight without a delayed pop-up.
      const route=document.createElement('a')
      route.href=link
      route.rel='noreferrer'
      route.click()
      // App handoffs may leave the page open.
      setTimeout(resetLaunch,1200)
    }
  }
  goals()
  generate()
})()
