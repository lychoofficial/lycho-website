(function(){
var o=document.getElementById("intro"),d=document.documentElement;
if(!o)return;
if(!d.classList.contains("intro-on")){o.remove();return}
var done=false,t;
function end(){
  if(done)return;done=true;clearTimeout(t);
  o.classList.add("out");d.classList.add("intro-reveal");d.classList.remove("intro-on");
  setTimeout(function(){o.remove()},1000);
  setTimeout(function(){d.classList.remove("intro-reveal")},1700);
}
function go(){if(done)return;o.classList.add("go");t=setTimeout(end,2800)}
var img=o.querySelector("img"),waits=[];
if(document.fonts&&document.fonts.ready)waits.push(document.fonts.ready);
if(img&&img.decode)waits.push(img.decode().catch(function(){}));
Promise.race([Promise.all(waits),new Promise(function(r){setTimeout(r,1500)})]).then(go);
["click","keydown","touchstart"].forEach(function(e){addEventListener(e,end,{once:true,passive:true})});
})();
