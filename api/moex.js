export default async function handler(req,res) {
  const path = req.query.path;
  if (typeof path !== 'string' || !/^\/(securities|engines\/stock\/markets\/bonds\/securities\/[A-Za-z0-9]+)\.json$/.test(path)) return res.status(400).json({error:'Invalid path'});
  const url = new URL('https://iss.moex.com/iss'+path);
  url.searchParams.set('iss.meta','off');
  if(path==='/securities.json') url.searchParams.set('q',String(req.query.q||'').slice(0,120));
  else url.searchParams.set('iss.only','securities,marketdata');
  try {
    const upstream=await fetch(url,{signal:AbortSignal.timeout(10000),headers:{Accept:'application/json'}});
    if(!upstream.ok) throw Error(String(upstream.status));
    const data=await upstream.json();
    res.setHeader('Cache-Control','public, s-maxage=60, stale-while-revalidate=300, stale-if-error=86400');
    return res.status(200).json(data);
  } catch {res.setHeader('Cache-Control','no-store'); return res.status(502).json({error:'MOEX unavailable'});}
}
