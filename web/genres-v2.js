'use strict';
(()=>{
 const page=document.getElementById('genres'), list=document.getElementById('genre-list');
 if(!page||!list||!page.classList.contains('fd-genres'))return;
 const slugs=['action','comedie','fantastique','aventure','thriller','horreur','crime','drame','musique','animation','romance','western','documentaire','science-fiction'];
 const decorate=()=>{[...list.querySelectorAll('button')].forEach((b,i)=>{
  if(b.dataset.fdgReady||!slugs[i])return;
  const name=b.textContent.trim(), slug=slugs[i]; b.dataset.fdgReady='true'; b.classList.add('fdg-card');
  const icon=document.createElement('img');icon.className='fdg-icon';icon.alt='';icon.src='/assets/genres-v2/'+slug+'-icon.webp';
  const title=document.createElement('span');title.className='fdg-label';title.textContent=name;
  b.replaceChildren();if(i<12){const photo=document.createElement('span');photo.className='fdg-photo';photo.style.backgroundImage='url(/assets/genres-v2/'+slug+'-photo.webp)';photo.setAttribute('aria-hidden','true');b.append(photo);}
  b.append(icon,title);if(i<12){const arrow=document.createElement('span');arrow.className='fdg-chevron';arrow.setAttribute('aria-hidden','true');b.append(arrow);}
 });};
 const sync=()=>document.body.classList.toggle('fd-genres-active',!page.hidden);
 decorate();sync();new MutationObserver(decorate).observe(list,{childList:true});new MutationObserver(sync).observe(page,{attributes:true,attributeFilter:['hidden']});
})();
