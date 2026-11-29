'use strict';
(()=>{
 const screen=document.getElementById('films'); if(!screen)return;
 const sync=()=>document.body.classList.toggle('fd-film-active',!screen.hidden);
 new MutationObserver(sync).observe(screen,{attributes:true,attributeFilter:['hidden']});sync();
 const byId=id=>document.getElementById(id);
 const labels={28:'Action',35:'Comédie',14:'Fantastique',12:'Aventure',53:'Thriller',27:'Horreur',80:'Crime',18:'Drame',10402:'Musique',16:'Animation',10749:'Romance',37:'Western',99:'Documentaire',878:'Science-Fiction'};
 function setChip(name,text){byId('fd-film-'+name).textContent=text||'';byId('fd-film-'+name+'-chip').hidden=!text;}
 window.addEventListener('fd-film-data',e=>{
   const m=e.detail.movie||{};const label=m.title||'Titre indisponible';const title=byId('film-title');
   const split=label.indexOf(' ');title.textContent=split>0?label.slice(0,split+1):'';const span=document.createElement('span');span.className='fd-title-accent';span.textContent=split>0?label.slice(split+1):label;title.append(span);
   setChip('genre',labels[e.detail.genre]||'');setChip('year',/^\d{4}-/.test(m.release_date||'')?m.release_date.slice(0,4):'');
   const mins=Number(m.runtime);setChip('runtime',Number.isInteger(mins)&&mins>0?(mins>=60?Math.floor(mins/60)+' h '+String(mins%60).padStart(2,'0')+' min':mins+' min'):'');
   byId('fd-film-summary').textContent=m.overview||'Résumé indisponible.';byId('fd-film-summary').scrollTop=0;
   const code=m.original_language;let lang=code?String(code).toUpperCase():'Non renseignée';try{if(code&&typeof Intl.DisplayNames==='function')lang=new Intl.DisplayNames(['fr'],{type:'language'}).of(code)||lang;}catch{};byId('fd-film-language').textContent=lang;
 });
})();
