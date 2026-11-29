'use strict';
(()=>{
 const screen=document.getElementById('details');if(!screen)return;
 const $=id=>document.getElementById(id);
 const labels={28:'Action',35:'Comédie',14:'Fantastique',12:'Aventure',53:'Thriller',27:'Horreur',80:'Crime',18:'Drame',10402:'Musique',16:'Animation',10749:'Romance',37:'Western',99:'Documentaire',878:'Science-Fiction'};
 let current=null;
 function chip(key,value){$('fd-detail-'+key).textContent=value||'';$('fd-detail-'+key+'-chip').hidden=!value;}
 function render(){if(!current)return;const m=current.movie||{};const name=m.title||'Titre indisponible';const pos=name.lastIndexOf(' ');const title=$('detail-title');title.textContent=pos>0?name.slice(0,pos+1):'';const accent=document.createElement('span');accent.className='fd-details-title-accent';accent.textContent=pos>0?name.slice(pos+1):name;title.append(accent);title.title=name;
 chip('genre',labels[current.genre]);chip('year',/^\d{4}-/.test(m.release_date||'')?m.release_date.slice(0,4):'');const mins=Number(m.runtime);chip('runtime',Number.isInteger(mins)&&mins>0?(mins>=60?Math.floor(mins/60)+' h '+String(mins%60).padStart(2,'0')+' min':mins+' min'):'');
 const code=String(m.original_language||'');let lang=code.toUpperCase();try{if(code&&typeof Intl.DisplayNames==='function'){const n=new Intl.DisplayNames(['fr'],{type:'language'}).of(code);if(n&&n.toLowerCase()!==code.toLowerCase())lang+=' ('+n.charAt(0).toUpperCase()+n.slice(1)+')';}}catch{}$('language').textContent=lang||'Non renseignée';$('fd-detail-code').textContent=code.toUpperCase();$('fd-detail-code').hidden=!code;
 $('overview').textContent=m.overview||'Résumé indisponible.';$('overview').scrollTop=0;
 screen.classList.toggle('is-hei',/^(the legend of hei|la légende de hei)$/i.test(name.trim()));
 if(/^\/[\w.-]+$/.test(m.poster_path||'')){screen.style.setProperty('--fd-detail-art','url("https://image.tmdb.org/t/p/w500'+m.poster_path+'")');}else screen.style.removeProperty('--fd-detail-art');
 $('fd-detail-no-poster').hidden=!$('detail-poster').hidden;
 }
 const sync=()=>{document.body.classList.toggle('fd-details-active',!screen.hidden);if(!screen.hidden)render();};new MutationObserver(sync).observe(screen,{attributes:true,attributeFilter:['hidden']});new MutationObserver(()=>{$('fd-detail-no-poster').hidden=!$('detail-poster').hidden;}).observe($('detail-poster'),{attributes:true,attributeFilter:['hidden']});window.addEventListener('fd-film-data',e=>{current=e.detail;if(!screen.hidden)render();});sync();
})();
