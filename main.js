(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent=new Date().getFullYear();

  // about: statement brightens word by word as it scrolls into view
  const stm=document.getElementById('statement');
  if(stm){
    const words=[];
    stm.querySelectorAll('.sw').forEach(el=>{
      const parts=el.textContent.trim().split(/\s+/);el.textContent='';
      parts.forEach((w,i)=>{const sp=document.createElement('span');sp.className='w';sp.textContent=w;el.appendChild(sp);if(i<parts.length-1)el.appendChild(document.createTextNode(' '));words.push(sp)});
    });
    let tick=false;
    const paint=()=>{
      tick=false;
      const r=stm.getBoundingClientRect(),vh=innerHeight;
      const p=reduce?1:Math.min(1,Math.max(0,(vh*.85-r.top)/(r.height+vh*.25)));
      const n=Math.round(p*words.length);
      words.forEach((w,i)=>w.classList.toggle('on',i<n));
    };
    addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(paint)}},{passive:true});
    addEventListener('resize',paint);paint();
  }

  // mobile menu
  const btn=document.querySelector('.menu'),list=document.getElementById('links');
  btn.addEventListener('click',()=>{const o=list.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
  list.addEventListener('click',e=>{if(e.target.closest('a')){list.classList.remove('open');btn.setAttribute('aria-expanded',false)}});

  // approach sequence: one reveal
  const seq=document.querySelector('.reveal');
  if('IntersectionObserver' in window&&!reduce){
    new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){seq.classList.add('in');o.disconnect()}},{threshold:.4}).observe(seq);
  }else seq.classList.add('in');

  // contact form
  // soft client-side throttle (real limits are enforced by the form provider)
  const cooling=k=>{try{return Date.now()-(+sessionStorage.getItem(k)||0)<30000}catch(e){return false}};
  const stamp=k=>{try{sessionStorage.setItem(k,Date.now())}catch(e){}};
  const form=document.getElementById('lead'),st=document.getElementById('status'),thanks=document.getElementById('formThanks');
  const fsets=[...form.querySelectorAll('fieldset[data-step]')],row=document.getElementById('submitRow');
  const emailEl=document.getElementById('email'),fill=document.getElementById('pFill'),lbl=document.getElementById('pLabel'),bar=form.querySelector('.bar'),back=document.getElementById('back');
  const okMail=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v||'');
  let cur=1;
  function progress(){
    const n=[!!form.querySelector('[name=need]:checked'),!!form.querySelector('[name=size]:checked'),okMail(emailEl.value)].filter(Boolean).length,p=Math.round(n/3*100);
    fill.style.width=p+'%';bar.setAttribute('aria-valuenow',p);
    lbl.textContent=n===3&&cur===3?'Ready to send':'Step '+cur+' of 3';
  }
  function go(n,animate=true){
    cur=n;
    fsets.forEach((f,i)=>{const on=i+1===n;f.hidden=!on;if(on&&animate){f.classList.remove('step-in');void f.offsetWidth;f.classList.add('step-in')}});
    row.hidden=n!==3;back.hidden=n===1;
    st.textContent='';st.className='';
    if(n===3)emailEl.focus({preventScroll:true});
    progress();
  }
  form.addEventListener('change',e=>{
    if(e.target.name==='need'&&cur===1)setTimeout(()=>go(2),260);
    if(e.target.name==='size'&&cur===2)setTimeout(()=>go(3),260);
    progress();
  });
  emailEl.addEventListener('input',progress);
  back.addEventListener('click',()=>go(cur-1));
  go(1,false);
  // Enquiries are delivered by email through FormSubmit (formsubmit.co).
  async function send(data){
    var fd=new FormData();
    fd.append("What do you need",data.need);fd.append("Project size",data.size);fd.append("email",data.email);
    fd.append("_subject","New project enquiry: LYCHO website");fd.append("_template","table");fd.append("_captcha","false");
    fd.append("Submitted At",new Date().toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})+" IST");fd.append("Submitted From","https://lycho.in/");
    await fetch("https://formsubmit.co/lycho.official@gmail.com",{method:"POST",body:fd,mode:"no-cors"});
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(form.elements["_honey"]&&form.elements["_honey"].value)return;
    const d=Object.fromEntries(new FormData(form));
    if(!d.need||!d.size){st.className='err';st.textContent='Choose an option for the first two questions.';return}
    if(!okMail(d.email)){st.className='err';st.textContent='Enter a valid email address.';emailEl.focus();return}
    if(cooling('lycho-c')){st.className='err';st.textContent='Please wait a few seconds before sending again.';return}
    st.className='';st.textContent='';const L=window.LychoLoader||{show(){},hide(){return Promise.resolve()}};L.show();
    send(d).then(function(){stamp('lycho-c')});
    setTimeout(async function(){await L.hide();form.reset();go(1);form.hidden=true;thanks.hidden=false;thanks.scrollIntoView({block:'center'})},3000);
  });

  // hero images are optional: show them when the file exists, otherwise fall back quietly
  document.querySelectorAll('.hero-photo img,.hero-team img').forEach(img=>{
    const fig=img.closest('figure'),team=fig.classList.contains('hero-team');
    const ok=()=>{if(team){const c=document.getElementById('heroCopy');if(c)c.hidden=true}};
    const bad=()=>fig.remove();
    const check=()=>img.naturalWidth?ok():bad();
    if(img.complete)check();else{img.addEventListener('load',ok);img.addEventListener('error',bad)}
  });
})();
