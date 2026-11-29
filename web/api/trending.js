const groups={all:'/trending/all/day',movies:'/trending/movie/day',series:'/trending/tv/day',fresh:'/movie/now_playing',popular:'/movie/popular',week:'/trending/all/week'};
const sorts=new Set(['popularity','rating','recent']);
const size=12;
const safePath=v=>typeof v==='string'&&/^\/[\w.-]+$/.test(v)?v:null;
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Méthode non autorisée.'});}
 const {group='all',page='1',sort='popularity'}=req.query||{};
 const p=Number(page);
 if(typeof group!=='string'||!Object.hasOwn(groups,group)||!sorts.has(sort)||typeof page==='object'||!Number.isInteger(p)||p<1||p>833)return res.status(400).json({error:'Paramètres invalides.'});
 const key=process.env.TMDB_API_KEY;if(!key)return res.status(503).json({error:'Clé TMDB non configurée.'});
 const get=async(path,params={})=>{const url=new URL('https://api.themoviedb.org/3'+path);url.search=new URLSearchParams({api_key:key,language:'fr-FR',...params});const response=await fetch(url,{signal:AbortSignal.timeout(5000)});if(!response.ok)throw new Error('upstream');return response.json();};
 try{
 const start=(p-1)*size, upstream=Math.floor(start/20)+1, offset=start%20;
 const first=await get(groups[group],{page:String(upstream)});
 const total=Math.min(10000,Math.max(0,Number(first.total_results)||0),Math.min(500,Number(first.total_pages)||1)*20);
 const totalPages=Math.max(1,Math.ceil(total/size));
 if(p>totalPages)return res.status(404).json({error:'Page indisponible.'});
 let raw=(first.results||[]).slice(offset,offset+size);
 if(raw.length<size&&upstream<Math.min(500,Number(first.total_pages)||1)){
 const second=await get(groups[group],{page:String(upstream+1)});raw=raw.concat((second.results||[]).slice(0,size-raw.length));}
 raw=raw.map((item,index)=>({item,rank:start+index+1})).filter(({item})=>Number.isInteger(item.id)&&item.media_type!=='person'&&item.adult!==true);
 let results=await Promise.all(raw.map(async({item,rank})=>{
 const type=item.media_type==='tv'||group==='series'?'tv':'movie';let d={};try{d=await get('/'+type+'/'+item.id);}catch{}
 const date=item.release_date||item.first_air_date||d.release_date||d.first_air_date||null;
 const runtime=type==='movie'?d.runtime:d.episode_run_time?.[0];
 return {id:item.id,media_type:type,rank,title:item.title||item.name||d.title||d.name||'Titre indisponible',overview:item.overview||d.overview||'',poster_path:safePath(item.poster_path||d.poster_path),backdrop_path:safePath(item.backdrop_path||d.backdrop_path),release_date:date,original_language:item.original_language||d.original_language||'',runtime:Number.isInteger(runtime)&&runtime>0?runtime:null,vote_average:Number.isFinite(item.vote_average)&&item.vote_count>0?item.vote_average:null,popularity:Number(item.popularity)||0,genre_ids:item.genre_ids||d.genres?.map(g=>g.id)||[]};
 }));
 if(sort==='rating')results.sort((a,b)=>(b.vote_average??-1)-(a.vote_average??-1));else if(sort==='recent')results.sort((a,b)=>String(b.release_date||'').localeCompare(String(a.release_date||'')));
 res.setHeader('Cache-Control','s-maxage=300, stale-while-revalidate=60');return res.status(200).json({page:p,total_pages:Math.min(833,totalPages),results});
 }catch{return res.status(502).json({error:'Impossible de charger les tendances. Réessayez.'});}
}
