const allowed = new Set([28,35,14,12,53,27,80,18,10402,16,10749,37,99,878]);
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Méthode non autorisée.'});}
 const genre=Number(req.query.genre),exclude=Number(req.query.exclude||0);
 if(!allowed.has(genre))return res.status(400).json({error:'Catégorie inconnue.'});
 const key=process.env.TMDB_API_KEY;
 if(!key)return res.status(503).json({error:'Clé TMDB non configurée sur le serveur.'});
 const get=async page=>{const url=new URL('https://api.themoviedb.org/3/discover/movie');url.search=new URLSearchParams({api_key:key,with_genres:String(genre),page:String(page),include_adult:'false'});const r=await fetch(url,{signal:AbortSignal.timeout(5000)});if(!r.ok)throw new Error('upstream');return r.json();};
 try{
 const first=await get(1);const pages=Math.min(500,Math.max(1,Number(first.total_pages)||1));const page=1+Math.floor(Math.random()*pages);const picked=page===1?first:await get(page);const candidates=[...(picked.results||[]),...(page===1?[]:first.results||[])];const different=candidates.filter(m=>m.id!==exclude);const pool=different.length?different:candidates;
 if(!pool.length)return res.status(404).json({error:'Aucun film trouvé pour cette catégorie.'});
 const m=pool[Math.floor(Math.random()*pool.length)];let runtime=null;
 try{const detailsUrl=new URL('https://api.themoviedb.org/3/movie/'+encodeURIComponent(String(m.id)));detailsUrl.search=new URLSearchParams({api_key:key});const detailsResponse=await fetch(detailsUrl,{signal:AbortSignal.timeout(3000)});if(detailsResponse.ok){const d=await detailsResponse.json();if(Number.isInteger(d.runtime)&&d.runtime>0)runtime=d.runtime;}}catch{}
 return res.status(200).json({id:m.id,title:m.title,poster_path:m.poster_path,overview:m.overview,original_language:m.original_language,release_date:m.release_date||null,runtime});

 }catch{return res.status(502).json({error:'TMDB indisponible ou clé API invalide. Réessayez.'});}
}
