const json = (data,status=200) => Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export default {
  async fetch(req,env) {
    const path=new URL(req.url).pathname;
    if(path==='/' || path==='/portal') return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
    if(path!=='/api/workspace' && path!=='/api/portal') return json({error:'Page not found'},404);
    try {
      if(path==='/api/portal'){
        const token=req.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
        if(req.method!=='GET' || !token) return json({error:'Invalid ledger link'},404);
        const row=await env.DB.prepare('SELECT data FROM workspace WHERE id=1').first();
        const data=JSON.parse(row?.data??'{}');
        const tenant=data?.tenants?.find(t=>t.token===token);
        if(!tenant) return json({error:'This ledger link is invalid or has been revoked.'},404);
        const property=data.properties.find(p=>p.id===tenant.property);
        const company=data.companies.find(c=>c.id===property?.company);
        return json({tenant:{name:tenant.name,unit:tenant.unit},property:property?.name,company:company?.name,entries:data.entries.filter(e=>e.tenant===tenant.id)});
      }
      const user=req.headers.get('oai-authenticated-user-id');
      if(!user) return json({error:'Sign in to open the management workspace.'},401);
      let row=await env.DB.prepare('SELECT owner, version, data FROM workspace WHERE id=1').first();
      if(!row && req.method==='GET'){
        await env.DB.prepare('INSERT OR IGNORE INTO workspace (id,owner,data) VALUES (1,?,?)').bind(user,'null').run();
        row=await env.DB.prepare('SELECT owner, version, data FROM workspace WHERE id=1').first();
      }
      if(row?.owner!==user) return json({error:'This account does not have management access.'},403);
      if(req.method==='GET') return json({version:row.version,data:JSON.parse(row.data)});
      if(req.method!=='PUT') return json({error:'Method unavailable'},405);
      if(req.headers.get('Origin')!==new URL(req.url).origin) return json({error:'Invalid origin'},403);
      const {version,data}=await req.json();
      const serialized=JSON.stringify(data);
      if(!data || !Number.isSafeInteger(version) || serialized.length>900000 ||
        !['companies','properties','tenants','entries','messages'].every(key=>Array.isArray(data[key]))) return json({error:'Invalid workspace data'},400);
      const result=await env.DB.prepare('UPDATE workspace SET data=?,version=version+1 WHERE id=1 AND owner=? AND version=?').bind(serialized,user,version).run();
      if(result.meta.changes!==1) return json({error:'The workspace changed in another tab. Reload the page before trying again.'},409);
      return json({version:version+1});
    } catch(error) {
      console.error(error.message);
      return json({error:'The workspace is temporarily unavailable.'},500);
    }
  }
};
