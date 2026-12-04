<script>/*keep-place*/(function(){
var K='pal-place';function get(){try{return localStorage.getItem(K)}catch(e){}try{return sessionStorage.getItem(K)}catch(e){}return (window.name||'').indexOf(K+'=')==0?window.name.slice(K.length+1):null}
function set(v){try{localStorage.setItem(K,v);return}catch(e){}try{sessionStorage.setItem(K,v);return}catch(e){}window.name=K+'='+v}
var page=location.pathname.split('/').pop()||'index.html';
function panes(){return Array.prototype.slice.call(document.querySelectorAll('.pane'))}
function save(){var y=panes().length?panes().map(function(p){return p.scrollTop}).join(','):String(window.scrollY);set(JSON.stringify({p:page,y:y,t:Date.now()}))}
var st=null;try{st=JSON.parse(get()||'null')}catch(e){}
if(page==='index.html'){
  var home=false;try{home=sessionStorage.getItem('pal-home')==='1';sessionStorage.removeItem('pal-home')}catch(e){}
  if(!home&&st&&st.p&&st.p!=='index.html'&&st.p!=='compare.html'){location.replace(st.p);return}
}else if(st&&st.p===page){
  addEventListener('load',function(){var y=String(st.y).split(',');var ps=panes();
    if(ps.length)ps.forEach(function(p,i){p.scrollTop=+y[i]||0});else scrollTo(0,+y[0]||0)});
}
addEventListener('load',function(){save();var tm;function q(){clearTimeout(tm);tm=setTimeout(save,200)}
  addEventListener('scroll',q,{passive:true});panes().forEach(function(p){p.addEventListener('scroll',q,{passive:true})})});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href="index.html"]');if(a){try{sessionStorage.setItem('pal-home','1')}catch(x){}set(JSON.stringify({p:'index.html',y:'0'}))}},true);
})();</script>
