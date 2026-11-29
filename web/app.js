'use strict';

const genres = [
  ['Action',28],['Comédie',35],['Fantastique',14],['Aventure',12],
  ['Thriller',53],['Horreur',27],['Crime',80],['Drame',18],
  ['Musique',10402],['Animation',16],['Romance',10749],['Western',37],
  ['Documentaire',99],['Science-Fiction',878]
];

const $ = id => document.getElementById(id);
let genre = null, movie = null, busy = false, controller = null;

function status(text=''){
  $('status').textContent = text;
  $('status').hidden = !text;
}

function show(id){
  if((id === 'films' || id === 'details') && !movie) id = 'genres';
  document.querySelectorAll('.screen').forEach(s => s.hidden = s.id !== id);
  document.querySelectorAll('.topnav button[data-screen]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.screen === id);
    btn.classList.toggle('nav-pill', btn.dataset.screen === id);
    btn.classList.toggle('nav-link', btn.dataset.screen !== id);
  });
  window.scrollTo(0,0);
}

function nav(id){
  if(controller){
    controller.abort();
    controller = null;
    setBusy(false);
  }
  status();
  show(id);
}

function setBusy(value){
  busy = value;
  document.querySelectorAll('#genre-list button,#another,#details-button').forEach(b => b.disabled = value);
}

function poster(id,path){
  const el = $(id);
  el.hidden = !path;
  el.onerror = () => {
    el.hidden = true;
    if(id === 'film-poster') $('film-no-poster').hidden = false;
  };
  if(path) el.src = 'https://image.tmdb.org/t/p/w500' + path;
  else el.removeAttribute('src');
}

function display(m){
  movie = m;
  const title = m.title || 'Titre indisponible';
  $('film-title').textContent = title;
  $('detail-title').textContent = title;
  $('overview').textContent = m.overview || 'Résumé indisponible.';
  $('language').textContent = (m.original_language || '—').toUpperCase();
  $('film-no-poster').hidden = !!m.poster_path;
  poster('film-poster', m.poster_path);
  poster('detail-poster', m.poster_path);

  const link = 'https://www.google.com/search?q=' + encodeURIComponent(title + ' film');
  $('film-google').href = link;
  $('detail-google').href = link;

  show('films');
  window.dispatchEvent(new CustomEvent('fd-film-data',{detail:{movie:m,genre:genre}}));
}

async function load(id){
  if(busy) return;
  genre = id;
  const request = new AbortController();
  controller = request;
  setBusy(true);
  status('Recherche d’un film…');

  try{
    const q = new URLSearchParams({ genre: String(id) });
    if(movie?.id) q.set('exclude', String(movie.id));

    const res = await fetch('/api/film?' + q, {
      signal: request.signal,
      cache: 'no-store'
    });

    const data = await res.json();
    if(!res.ok) throw new Error(data.error || 'Film indisponible.');

    if(controller !== request) return;
    display(data);
    status();
  }catch(e){
    if(controller === request && e.name !== 'AbortError'){
      status(e.message === 'Failed to fetch'
        ? 'Connexion indisponible. Réessayez.'
        : e.message);
    }
  }finally{
    if(controller === request){
      controller = null;
      setBusy(false);
    }
  }
}

for(const [name,id] of genres){
  const b = document.createElement('button');
  b.textContent = name;
  b.addEventListener('click', () => load(id));
  $('genre-list').append(b);
}

$('go').addEventListener('click', () => nav('genres'));
$('another').addEventListener('click', () => load(genre));
$('details-button').addEventListener('click', () => nav('details'));

document.querySelectorAll('[data-screen]').forEach(b => {
  b.addEventListener('click', () => nav(b.dataset.screen));
});

document.querySelector('.about-btn')?.addEventListener('click', () => {
  alert("FilmDiscovery : application de découverte de films basée sur l’API TMDB.");
});

if('serviceWorker' in navigator){
  navigator.serviceWorker.register('/service-worker.js').catch(() => {});
}
/* FilmDiscovery Trends: use the existing movie renderer and return to trends. */
(()=>{
 let fromTrends=false, returnScreen="trends";
 window.addEventListener('fd-film-data',()=>{fromTrends=false;});
 window.fdOpenTrend=function(m, source="trends"){
  if(!m||typeof m.title!=='string')return;
  if(controller){controller.abort();controller=null;setBusy(false);}
  genre=Array.isArray(m.genre_ids)?(m.genre_ids.find(id=>genres.some(g=>g[1]===id))||null):null;
  display(m);
  fromTrends=true;returnScreen=["favorites","search"].includes(source)?source:"trends";
  nav('details');
 };
 document.addEventListener('click',e=>{
  const button=e.target.closest('#details [data-screen="films"]');
  if(button&&fromTrends){e.preventDefault();e.stopImmediatePropagation();fromTrends=false;nav(returnScreen);}
 },true);
})();

window.fdOpenFavorite=function(m){window.fdOpenTrend(m,'favorites');};
