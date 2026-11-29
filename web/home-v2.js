'use strict';
(()=>{
 const home=document.getElementById('home');
 const screens=[...document.querySelectorAll('.screen')];
 const sync=()=>{const current=screens.find(el=>!el.hidden)?.id||'home';document.body.classList.toggle('fd-home-active',current==='home');document.querySelectorAll('.fd-nav [data-screen]').forEach(b=>{if(b.dataset.screen===current||(b.dataset.screen==='genres'&&['films','details'].includes(current)))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});};
 const watch=new MutationObserver(sync);screens.forEach(el=>watch.observe(el,{attributes:true,attributeFilter:['hidden']}));sync();
 const dlg=document.createElement('dialog');dlg.className='fd-dialog';const title=document.createElement('h2');const body=document.createElement('p');const source=document.createElement('a');source.href='https://www.themoviedb.org/';source.target='_blank';source.rel='noopener noreferrer';source.textContent='The Movie Database (TMDB)';const form=document.createElement('form');form.method='dialog';const close=document.createElement('button');close.textContent='Fermer';form.append(close);dlg.append(title,body,source,form);document.body.append(dlg);
 const open=(heading,text,credits=false)=>{title.textContent=heading;body.textContent=text;source.hidden=!credits;if(typeof dlg.showModal==='function'){if(!dlg.open)dlg.showModal();}else alert(heading+'\n'+text);};
 document.getElementById('fd-about').addEventListener('click',()=>open('À propos de FilmDiscovery','Application de découverte de films. This product uses the TMDB API but is not endorsed or certified by TMDB.',true));document.querySelectorAll('[data-fd-soon]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.fdSoon,'Cette rubrique sera développée dans une prochaine étape.')));
})();
