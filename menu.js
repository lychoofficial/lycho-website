document.getElementById('yr').textContent=new Date().getFullYear();
const b=document.querySelector('.menu'),l=document.getElementById('links');
b.addEventListener('click',()=>{const o=l.classList.toggle('open');b.setAttribute('aria-expanded',o)});
l.addEventListener('click',e=>{if(e.target.closest('a')){l.classList.remove('open');b.setAttribute('aria-expanded',false)}});
