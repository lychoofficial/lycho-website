(function(){
  // Applications are delivered by email through FormSubmit (formsubmit.co) to this address.
  var TO="lycho.official@gmail.com";
  var dlg=document.getElementById("applyDialog"),form=document.getElementById("apply"),body=document.getElementById("applyBody"),thanks=document.getElementById("applyThanks");
  var st=document.getElementById("appStatus"),btn=document.getElementById("submitBtn"),MAX=5*1024*1024;
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  function cooling(){try{return Date.now()-(+sessionStorage.getItem("lycho-a")||0)<30000}catch(e){return false}}
  function stamp(){try{sessionStorage.setItem("lycho-a",Date.now())}catch(e){}}
  // strip control characters and angle brackets from text values before they leave the browser
  function clean(fd){var out=new FormData();fd.forEach(function(v,k){out.append(k,typeof v==="string"?v.replace(/[\u0000-\u001F\u007F<>]/g," ").trim():v)});out.append("Submitted At",new Date().toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})+" IST");out.append("Submitted From","https://lycho.in/careers");return out}
  function val(id){return (document.getElementById(id).value||"").trim()}
  function err(id,msg){var e=document.getElementById("e-"+id),el=document.getElementById(id);if(e)e.textContent=msg||"";if(el){if(msg)el.setAttribute("aria-invalid","true");else el.removeAttribute("aria-invalid")}return !msg}
  function openFor(role){
    form.reset();document.getElementById("country").value="India";
    form.querySelectorAll(".ferr").forEach(function(p){p.textContent=""});
    form.querySelectorAll("[aria-invalid]").forEach(function(x){x.removeAttribute("aria-invalid")});
    st.textContent="";st.className="";btn.disabled=false;btn.textContent="Submit application";
    body.hidden=false;thanks.hidden=true;
    document.getElementById("role").value=role;
    document.getElementById("roleName").textContent=role;
    document.getElementById("subj").value="Job application: "+role;
    if(!dlg.open)dlg.showModal();
    dlg.querySelector(".modal-panel").scrollTop=0;
    setTimeout(function(){document.getElementById("firstName").focus({preventScroll:true})},60);
  }
  document.querySelectorAll("[data-role]").forEach(function(b){b.addEventListener("click",function(){openFor(b.getAttribute("data-role"))})});
  document.getElementById("closeDlg").addEventListener("click",function(){dlg.close()});
  document.getElementById("thanksClose").addEventListener("click",function(){dlg.close()});
  dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close()});
  function validate(){
    var ok=true,first=null;
    function chk(id,msg){var good=err(id,msg);if(!good){ok=false;if(!first)first=document.getElementById(id)}}
    ["firstName","lastName","specialization","college","district","state","country"].forEach(function(id){chk(id,val(id)?"":"This field is required.")});
    chk("mobile",/^\d{10,13}$/.test(val("mobile").replace(/[\s+\-()]/g,""))?"":"Enter a valid mobile number.");
    chk("email",/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val("email"))?"":"Enter a valid email address.");
    chk("degree",val("degree")?"":"Select your degree.");
    var f=document.getElementById("resume").files[0],m="";
    if(!f)m="Attach your resume.";
    else if(!/\.(pdf|docx?)$/i.test(f.name))m="Use a PDF, DOC or DOCX file.";
    else if(f.size>MAX)m="The file is larger than 5 MB.";
    chk("resume",m);
    chk("terms",document.getElementById("terms").checked?"":"Please accept to continue.");
    if(first)first.focus();
    return ok;
  }
  form.addEventListener("input",function(e){if(e.target.id)err(e.target.id,"")});
  form.addEventListener("change",function(e){if(e.target.id)err(e.target.id,"")});
  form.addEventListener("submit",async function(e){
    e.preventDefault();st.className="";st.textContent="";
    if(form.elements["_honey"].value)return;
    if(!validate())return;
    if(cooling()){st.className="err";st.textContent="Please wait a few seconds before submitting again.";return}
    btn.disabled=true;var L=window.LychoLoader||{show:function(){},hide:function(){return Promise.resolve()}};L.show();
    fetch("https://formsubmit.co/"+TO,{method:"POST",body:clean(new FormData(form)),mode:"no-cors"}).then(function(){stamp()});
    setTimeout(async function(){await L.hide();body.hidden=true;thanks.hidden=false;dlg.querySelector(".modal-panel").scrollTop=0;},3000);
  });
})();
