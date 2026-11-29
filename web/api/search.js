const genres=new Set([28,35,14,12,53,27,80,18,10402,16,10749,37,99,878,10759,10765,9648,10751,10762,10763,10764,10767,10768,36,10752]);
const path=v=>typeof v==='string'&&/^\/[\w.-]+$/.test(v)?v:null;
const size=8, maxPages=5;
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Méthode non autorisée.'});}
 const {q='',type='all',genre='',year='',rating='0',sort='relevance',page='1'}=req.query||{};
 if([q,type,genre,year,rating,sort,page].some(v=>typeof v!=='string')||!q.trim()||q.length>100||!['all','movie','tv'].includes(type)||!['relevance','rating','recent','title','popularity'].includes(sort)|| (genre!==''&&!genres.has(Number(genre)))||(year!==''&&!/^\d{4}$/.test(year))||!['0','5','6','7','8','9'].includes(rating)||!/^\d+$/.test(page)||Number(page)<1||Number(page)>100)return res.status(400).json({error:'Paramètres de recherche invalides.'});
 const key=process.env.TMDB_API_KEY;if(!key)return res.status(503).json({error:'Recherche non configurée.'});
 const get=async(p,params={})=>{const url=new URL('https://api.themoviedb.org/3'+p);url.search=new URLSearchParams({api_key:key,language:'fr-FR',...params});const r=await fetch(url,{signal:AbortSignal.timeout(4500)});if(!r.ok)throw Error('upstream');return r.json();};
 try{
  const params={query:q.trim(),include_adult:'false'};const first=await get('/search/multi',{...params,page:'1'});const upstreamTotal=Math.max(0,Number(first.total_pages)||0);const count=Math.min(maxPages,upstreamTotal||1);
  const other=await Promise.all(Array.from({length:count-1},(_,i)=>get('/search/multi',{...params,page:String(i+2)})));
  const raw=[first,...other].flatMap(d=>Array.isArray(d.results)?d.results:[]);const map=new Map();
  for(const entry of raw){if(entry.adult===true)continue;for(const m of entry.media_type==='person'?(Array.isArray(entry.known_for)?entry.known_for:[]):[entry]){if(!m||m.adult===true||!Number.isInteger(m.id)||!['movie','tv'].includes(m.media_type))continue;const k=m.media_type+':'+m.id;if(!map.has(k))map.set(k,m);}}
  let all=[...map.values()].filter(m=>(type==='all'||type===m.media_type)&&(!genre||m.genre_ids?.includes(Number(genre)))&&(!year||(m.release_date||m.first_air_date||'').slice(0,4)===year)&&(Number(rating)===0||(m.vote_count>0&&m.vote_average>=Number(rating))));
  const title=m=>m.title||m.name||'Titre indisponible',date=m=>m.release_date||m.first_air_date||'';
  if(sort==='rating')all.sort((a,b)=>(b.vote_count?b.vote_average:-1)-(a.vote_count?a.vote_average:-1));if(sort==='recent')all.sort((a,b)=>date(b).localeCompare(date(a)));if(sort==='title')all.sort((a,b)=>title(a).localeCompare(title(b),'fr'));if(sort==='popularity')all.sort((a,b)=>(b.popularity||0)-(a.popularity||0));
  const pages=Math.max(1,Math.ceil(all.length/size)),p=Math.min(Number(page),pages);
  const results=await Promise.all(all.slice((p-1)*size,p*size).map(async m=>{let d={};try{d=await get('/'+m.media_type+'/'+m.id);}catch{}const r=m.media_type==='movie'?d.runtime:d.episode_run_time?.[0];return {id:m.id,media_type:m.media_type,title:title(m),overview:m.overview||d.overview||'',poster_path:path(m.poster_path||d.poster_path),backdrop_path:path(m.backdrop_path||d.backdrop_path),release_date:date(m)||null,original_language:m.original_language||d.original_language||'',runtime:Number.isInteger(r)&&r>0?r:null,vote_average:m.vote_count>0&&Number.isFinite(m.vote_average)?m.vote_average:null,genre_ids:m.genre_ids||[],genres:Array.isArray(d.genres)?d.genres.map(g=>g.name):[]};}));
  return res.status(200).json({page:p,total_pages:pages,total_results:all.length,limited:upstreamTotal>maxPages,results});
 }catch{return res.status(502).json({error:'Recherche indisponible. Réessayez.'});}
}
