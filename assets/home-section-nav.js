/* Accessible quick section navigation for AatmikJoy home.
   No hash router changes; works independently of current route. */
(function(){
  "use strict";
  function start(){
    document.querySelectorAll('#page-home [data-home-section]').forEach(function(button){
      button.addEventListener('click',function(){
        var target=document.getElementById(button.getAttribute('data-home-section'));
        if(!target)return;
        var top=target.getBoundingClientRect().top+window.scrollY-104;
        window.scrollTo({top:Math.max(0,top),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
      });
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
