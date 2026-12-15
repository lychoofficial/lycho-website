document.documentElement.classList.add("js");
try{if(!sessionStorage.getItem("lycho-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("intro-on");sessionStorage.setItem("lycho-intro","1")}}catch(e){}
