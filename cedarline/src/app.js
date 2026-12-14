const $=s=>document.querySelector(s);
const app=$('#app'), modal=$('#modal');
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=x=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(x/100);
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Phoenix'}).format(new Date());
const date=x=>x?new Date(x+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'—';
const id=()=>crypto.randomUUID();
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
const icons={
 home:'M3 11 12 3l9 8v9H3z M9 20v-6h6v6', overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 building:'M3 21h18 M6 21V4h9v17 M15 10h4v11 M9 8h3 M9 12h3 M9 16h3',
 people:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M22 21v-2a4 4 0 0 0-3-4 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 3a4 4 0 0 1 0 8',
 receipt:'M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2z M9 9h6 M9 13h6',
 mail:'M3 5h18v14H3z M3 6l9 7 9-7', company:'M3 21h18 M4 21V9l8-5 8 5v12 M9 21v-6h6v6 M10 10h4',
 calendar:'M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18', plus:'M12 5v14 M5 12h14',
 portal:'M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10z M9 12l2 2 4-4',
 coins:'M12 2v20 M17 6H9a3 3 0 1 0 0 6h6a3 3 0 1 1 0 6H6',
 close:'M6 6l12 12 M18 6 6 18'
};
const icon=n=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'"/></svg>';
const brand=()=>'<div class="brand"><span class="mark">'+icon('home')+'</span><div><strong>Cedarline</strong><small>Property management</small></div></div>';
const btn=(label,action,symbol='',style='',key='')=>'<button type="button" class="btn '+style+'" data-act="'+action+'" data-key="'+E(key)+'">'+(symbol?icon(symbol):'')+E(label)+'</button>';
const option=(name,value,selected)=>'<option value="'+E(value)+'" '+(value===selected?'selected':'')+'>'+E(name)+'</option>';
const heading=(name,sub,actions='')=>'<div class="heading"><div><h1>'+name+'</h1><p>'+sub+'</p></div><div class="actions">'+actions+'</div></div>';
const panel=(title,body,sub='',action='')=>'<section class="panel"><div class="panel-head"><div><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+action+'</div>'+body+'</section>';
const empty=s=>'<p class="empty">'+s+'</p>';
const table=(headers,rows)=>'<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
const tr=(...cols)=>'<tr>'+cols.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
const initials=n=>n.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const person=(t,sub)=>'<div class="person"><span class="avatar">'+E(initials(t.name))+'</span><div><strong>'+E(t.name)+'</strong><small>'+E(sub)+'</small></div></div>';
const tag=(s,cls='')=>'<span class="tag '+cls+'">'+E(s)+'</span>';
const cash=(n,cls='')=>'<span class="money '+cls+'">'+money(n)+'</span>';
const niceUnit=t=>t.unit?'Unit '+t.unit:'';
const blank=()=>({companies:[],properties:[],tenants:[],entries:[],messages:[],demo:false});
function sample(){
 const offset=days=>{const d=new Date(today()+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)};
 const companies=[{id:'c1',name:'Juniper Property LLC',email:''},{id:'c2',name:'Mesa Grove Holdings LLC',email:''}];
 const properties=[{id:'p1',company:'c1',name:'The Juniper Flats',address:'1428 E. Juniper Avenue, Phoenix, AZ',units:6},{id:'p2',company:'c1',name:'Willow Court',address:'820 W. Willow Lane, Glendale, AZ',units:4},{id:'p3',company:'c2',name:'Mesa Grove Residences',address:'2940 N. Grove Drive, Mesa, AZ',units:5}];
 const tenants=[['Maya Bennett','p1','101',12,155000],['Jordan Lee','p2','204',21,182500],['Sofia Ramirez','p3','302',43,147500],['Elias Carter','p1','103',76,172500],['Avery Morgan','p2','201',130,162000],['Noah Brooks','p3','104',186,195000]].map(([name,property,unit,days,rent],i)=>({id:'t'+i,name,property,unit,end:offset(days),rent,email:name.toLowerCase().replace(' ','.')+'@example.com',token:''}));
 const entries=tenants.flatMap((t,i)=>[{id:'ch'+i,tenant:t.id,kind:'Charge',memo:'Monthly rent',date:today().slice(0,8)+'01',amount:t.rent}, ...(i===4?[]:[{id:'pay'+i,receipt:'DEMO-'+(1001+i),tenant:t.id,kind:'Payment',memo:'Rent payment',method:i===0?'ACH':i===1?'Check':'Bank transfer',date:offset(i<2?-i:-i+1),amount:i===2?97500:t.rent}])]);
 return {companies,properties,tenants,entries,messages:[],demo:true};
}
let state, version, view='Overview', scope='all', ledger='all', busy=false, toastTimer;
const nav={'Overview':'overview','Properties':'building','Calendar':'calendar','Tenants':'people','Payment ledger':'receipt','Communications':'mail','Companies':'company'};
const property=t=>state.properties.find(p=>p.id===t?.property);
const company=p=>state.companies.find(c=>c.id===p?.company);
const tenant=e=>state.tenants.find(t=>t.id===e?.tenant);
const visibleProperties=()=>state.properties.filter(p=>scope==='all'||p.company===scope);
const visibleTenants=()=>state.tenants.filter(t=>visibleProperties().some(p=>p.id===t.property));
const visibleEntries=()=>state.entries.filter(e=>visibleTenants().some(t=>t.id===e.tenant));
const chronological=entries=>[...entries].sort((a,b)=>a.date.localeCompare(b.date));
const signed=e=>e.kind==='Charge'?e.amount:-e.amount;
const total=entries=>entries.reduce((sum,e)=>sum+signed(e),0);
const remaining=(entries,e)=>{const sorted=chronological(entries.filter(x=>x.tenant===e.tenant));return total(sorted.slice(0,sorted.findIndex(x=>x.id===e.id)+1))};
function toast(s){$('#toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3800)}
async function api(path,options={}){
 const r=await fetch(path,options);
 const data=await r.json();
 if(!r.ok) throw new Error(data.error??'The request failed.');
 return data;
}
async function persist(next){
 const result=await api('/api/workspace',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({version,data:next})});
 version=result.version;
 state=next;
}
function workspaceName(){return scope==='all'?'All companies':state.companies.find(c=>c.id===scope)?.name??'All companies'}
function go(v){selectedProperty='';view=v;render();window.scrollTo(0,0)}
const newPayment=()=>btn('Record payment','payment','plus','primary');
const composeBtn=()=>btn('Compose email','compose','mail');
function render(){
 const body={
  'Overview':overview,'Properties':properties,'Calendar':calendarPage,'Tenants':tenants,'Payment ledger':payments,'Communications':messages,'Companies':companies
 }[view]();
 app.innerHTML='<div class="layout"><aside class="sidebar">'+brand()+'<div class="switch"><label for="scope">Company workspace</label><select id="scope">'+option('All companies','all',scope)+state.companies.map(c=>option(c.name,c.id,scope)).join('')+'</select></div><span class="nav-title">Workspace</span><nav aria-label="Workspace">'+Object.entries(nav).map(([v,i])=>'<button type="button" class="nav-btn '+(view===v?'active':'')+'" '+(view===v?'aria-current="page"':'')+' data-act="nav" data-key="'+v+'">'+icon(i)+E(v)+'</button>').join('')+'</nav><div class="sidebar-foot"><span class="avatar">PM</span><div><strong>Management workspace</strong><small>Administrator</small></div></div></aside><main><header class="topbar"><div class="crumb"><span>'+E(workspaceName())+'</span><span>/</span><strong>'+E(view)+'</strong></div>'+tag(state.demo?'Sample data':'Live records',state.demo?'neutral':'')+'</header><div class="content">'+body+'</div></main></div>';
}
function overview(){
 const ts=visibleTenants(), ps=visibleProperties(), es=visibleEntries(), month=today().slice(0,7);
 const recent=chronological(es.filter(e=>e.kind==='Payment')).reverse().slice(0,5);
 const renew=ts.filter(t=>t.end&&t.end>=today()).sort((a,b)=>a.end.localeCompare(b.end)).slice(0,4);
 const balance=ts.reduce((sum,t)=>sum+Math.max(0,total(es.filter(e=>e.tenant===t.id))),0);
 const collected=es.filter(e=>e.kind==='Payment'&&e.date.startsWith(month)).reduce((s,e)=>s+e.amount,0);
 const metric=(label,value,note,symbol)=>'<article class="metric"><div class="metric-top">'+label+'<span class="tile-icon">'+icon(symbol)+'</span></div><strong>'+value+'</strong><small>'+note+'</small></article>';
 return heading('Portfolio overview','Track properties, rent payments and lease renewals from one workspace.',composeBtn()+newPayment())+
 '<section class="hero"><div><h2>'+E(scope==='all'?'Your property portfolio':workspaceName())+'</h2><p>'+ps.length+' properties · '+ts.length+' tenants · '+(scope==='all'?state.companies.length:1)+' '+((scope==='all'&&state.companies.length!==1)?'companies':'company')+'</p>'+btn('View properties','nav','building','', 'Properties')+'</div><svg class="hero-art" viewBox="0 0 480 180" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M0 160h480M62 160V92l57-32 56 32v68M119 60v100M75 102l30-17v16l-30 17zm0 30 30-17v16l-30 17zM132 86l28 16v16l-28-16zm0 30 28 16v16l-28-16zM180 160V65l68-43 71 43v95M248 22v138M193 77l42-27v17l-42 27zm0 29 42-27v17l-42 27zm0 29 42-27v17l-42 27zM262 51l43 26v17l-43-26zm0 29 43 26v17l-43-26zm0 29 43 26v17l-43-26zM324 160v-57l48-30 53 30v57M372 73v87M335 113l25-16v14l-25 16zm0 24 25-16v14l-25 16zM384 97l28 16v14l-28-16zm0 24 28 16v14l-28-16zM43 160v-25m-12 10 12-19 12 19zm413 15v-44m-16 20 16-28 16 28z"/></svg></section>'+
 '<div class="metrics">'+metric('Properties',ps.length,ps.reduce((s,p)=>s+p.units,0)+' total units','building')+metric('Tenants',ts.length,'In selected portfolio','people')+metric('Collected this month',money(collected),'Recorded payments','coins')+metric('Outstanding rent',money(balance),'Across tenant balances','receipt')+'</div>'+
 '<div class="dashboard-grid">'+panel('Recent payments',recent.length?table(['Tenant','Date','Amount',''],recent.map(e=>tr(person(tenant(e),property(tenant(e))?.name),E(date(e.date)),cash(e.amount,'positive'),btn('Receipt','receipt','','compact',e.id)))):empty('No payments recorded yet.'),'Latest recorded rent payments',btn('View ledger','nav','','plain','Payment ledger'))+
 panel('Upcoming renewals',renew.length?renew.map(t=>'<div class="renew-row">'+person(t,property(t)?.name+' · '+niceUnit(t))+'<div class="actions">'+tag(date(t.end),'warm')+btn('Email','renew','','compact',t.id)+'</div></div>').join(''):empty('No upcoming lease expirations.'),'By lease end date')+'</div>';
}
function properties(){
 const selected=visibleProperties().find(p=>p.id===selectedProperty);
 if(selected)return propertyDetails(selected);
 return heading('Properties','Manage buildings and units under their respective companies.',btn('Add property','add-property','plus','primary'))+
 (visibleProperties().length?'<div class="grid">'+visibleProperties().map(p=>'<article class="panel card"><span class="tile-icon">'+icon('building')+'</span><h2>'+E(p.name)+'</h2><p class="muted">'+E(p.address)+'</p>'+tag(company(p)?.name??'')+' <small>'+p.units+' units</small><div class="actions">'+btn('View layout','property-layout','overview','primary',p.id)+btn('Edit property','add-property','','compact',p.id)+'</div></article>').join('')+'</div>':panel('Property directory',empty('Add a property to assign tenants and record payments.')));
}
function tenants(){
 const rows=visibleTenants().map(t=>tr(person(t,t.email),E(property(t)?.name)+' <small>'+E(niceUnit(t))+'</small>',E(date(t.end)),cash(total(state.entries.filter(e=>e.tenant===t.id))),'<div class="actions">'+btn('Ledger','tenant-ledger','','compact',t.id)+btn('Email','compose','','compact',t.id)+btn('Portal link','portal','','compact',t.id)+btn('Edit','add-tenant','','compact',t.id)+'</div>'));
 return heading('Tenants','Manage contact information, lease dates and tenant ledger access.',btn('Add tenant','add-tenant','plus','primary'))+panel('Tenant directory',rows.length?table(['Tenant','Property','Lease ends','Balance','Actions'],rows):empty('Add a tenant to start managing a lease.'));
}
function ledgerTable(entries,portal=false){
 const ordered=chronological(entries);
 const balances=new Map();
 const rows=ordered.map(e=>{
   const balance=(balances.get(e.tenant)??0)+signed(e);
   balances.set(e.tenant,balance);
   return tr(E(date(e.date)),...(portal?[]:[E(tenant(e)?.name)]),E(e.memo),e.kind==='Charge'?cash(e.amount):'—',e.kind==='Payment'?cash(e.amount,'positive'):'—',cash(balance),e.kind==='Payment'?btn('Receipt','receipt','','compact',e.id):'');
 }).reverse();
 return rows.length?table(['Date',...(portal?[]:['Tenant']),'Description','Charge','Payment','Balance',''],rows):empty('No ledger entries yet.');
}
function payments(){
 const es=visibleEntries().filter(e=>ledger==='all'||e.tenant===ledger);
 return heading('Payment ledger','Record charges and payments, review balances, and issue receipts.',btn('Add charge','charge','plus')+newPayment())+
 '<div class="filters"><select id="ledger" aria-label="Filter ledger by tenant">'+option('All tenants','all',ledger)+visibleTenants().map(t=>option(t.name,t.id,ledger)).join('')+'</select></div>'+
 panel(ledger==='all'?'Ledger entries':E(state.tenants.find(t=>t.id===ledger)?.name),ledgerTable(es),ledger==='all'?'Running balance for each tenant':'Current balance '+money(total(es)));
}
function messages(){
 const rows=[...state.messages].reverse().filter(m=>visibleTenants().some(t=>t.id===m.tenant)).map(m=>tr(E(date(m.date)),E(tenant(m)?.name),E(m.subject),tag('Draft','neutral'),btn('Open draft','open-draft','','compact',m.id)));
 return heading('Communications','Write renewal reminders, property updates and receipt emails.',btn('Compose email','compose','mail','primary'))+
 '<p class="notice">Drafts open in your email app. Send them there using your company’s email account.</p>'+
 panel('Email drafts',rows.length?table(['Date','Tenant','Subject','Status',''],rows):empty('No email drafts yet.'));
}
function companies(){
 return heading('Companies','Organize your portfolio by separate business entities.',btn('Add company','add-company','plus','primary'))+
 (state.demo?'<p class="notice">You’re viewing sample records. Start with an empty workspace when you’re ready to enter your own companies. '+btn('Clear sample data','clear-demo','','compact')+'</p>':'')+
 (state.companies.length?'<div class="grid">'+state.companies.map(c=>'<article class="panel card"><span class="tile-icon">'+icon('company')+'</span><h2>'+E(c.name)+'</h2><p class="muted">'+E(c.email||'No company email on file')+'</p>'+tag(state.properties.filter(p=>p.company===c.id).length+' properties')+'<div class="actions">'+btn('Open workspace','scope','','compact',c.id)+btn('Edit company','add-company','','compact',c.id)+'</div></article>').join('')+'</div>':panel('Company directory',empty('Add your first business entity.')));
}
const field=(label,name,value='',type='text',extra='')=>'<label class="field">'+label+'<input name="'+name+'" type="'+type+'" value="'+E(value)+'" '+extra+'></label>';
const select=(label,name,opts)=>'<label class="field">'+label+'<select name="'+name+'" required>'+opts+'</select></label>';
const error=e=>{const node=modal.querySelector('.form-error');if(node)node.textContent=e.message;else toast(e.message)};
function show(title,body,foot,submit){
 if(modal.open) modal.close();
 modal.innerHTML='<form><div class="modal-head"><h2>'+title+'</h2>'+btn('Close','close','close','compact')+'</div><div class="modal-body">'+body+'<p class="form-error" role="alert"></p></div><div class="modal-foot">'+foot+'</div></form>';
 modal.querySelector('form').onsubmit=async ev=>{
  ev.preventDefault();
  if(busy||!submit)return;
  const form=ev.currentTarget;
  const values=Object.fromEntries(new FormData(form));
  busy=true;
  if(ev.submitter)ev.submitter.disabled=true;
  try{await submit(values);modal.close();if(location.pathname!=='/portal')render()}
  catch(e){error(e)}
  finally{busy=false;if(ev.submitter)ev.submitter.disabled=false}
 };
 modal.showModal();
}
const submitButton=s=>'<button class="btn primary" type="submit">'+s+'</button>';
function edit(collection,record,title,body,parse){
 show(title,body,submitButton('Save'),async values=>{
  const item={...record,...parse(values),id:record?.id??id()};
  await persist({...state,[collection]:record?state[collection].map(x=>x.id===record.id?item:x):[...state[collection],item]});
  toast('Saved');
 });
}
function addCompany(key){
 const c=state.companies.find(c=>c.id===key);
 edit('companies',c,c?'Edit company':'Add company',field('Legal company name','name',c?.name,'text','required maxlength="120"')+field('Company email','email',c?.email,'email','maxlength="150"'),v=>({name:required(v.name),email:v.email.trim()}));
}
function required(s){const v=s.trim();if(!v)throw new Error('Enter a value for each required field.');return v}
function addProperty(key){
 if(!state.companies.length){addCompany();toast('Add a company first.');return}
 const p=state.properties.find(x=>x.id===key);
 edit('properties',p,p?'Edit property':'Add property',select('Company','company',state.companies.map(c=>option(c.name,c.id,p?.company??scope)).join(''))+
 field('Property name','name',p?.name,'text','required maxlength="120"')+field('Street address','address',p?.address,'text','required maxlength="200"')+
 field('Total units','units',p?.units??1,'number','required min="1" max="100000"'),v=>({...v,name:required(v.name),address:required(v.address),units:Number(v.units)}));
}
function addTenant(key){
 const t=state.tenants.find(x=>x.id===key);
 if(!visibleProperties().length){addProperty();toast('Add a property first.');return}
 edit('tenants',t,t?'Edit tenant':'Add tenant',field('Full name','name',t?.name,'text','required maxlength="120"')+
 field('Email address','email',t?.email,'email','required maxlength="150"')+
 select('Property','property',visibleProperties().map(p=>option(p.name,p.id,t?.property)).join(''))+
 '<div class="field-grid">'+field('Unit','unit',t?.unit,'text','maxlength="40"')+field('Lease ends','end',t?.end,'date')+'</div>'+
 field('Monthly rent ($)','rent',t?t.rent/100:'','number','required min="0" max="99999999" step="0.01"'),v=>({...v,name:required(v.name),email:v.email.trim(),unit:v.unit.trim(),rent:Math.round(Number(v.rent)*100),token:t?.email===v.email.trim()?t.token:''}));
}
const tenantOptions=selected=>visibleTenants().map(t=>option(t.name+' · '+property(t)?.name,t.id,selected)).join('');
function addEntry(kind){
 if(!visibleTenants().length){addTenant();toast('Add a tenant first.');return}
 const payment=kind==='Payment';
 show(payment?'Record payment':'Add charge',select('Tenant','tenant',tenantOptions(ledger))+
 '<div class="field-grid">'+field('Amount ($)','amount','','number','required min="0.01" max="99999999" step="0.01"')+field('Date','date',today(),'date','required')+'</div>'+
 field('Description','memo',payment?'Rent payment':'Monthly rent','text','required maxlength="150"')+
 (payment?select('Payment method','method',['ACH','Bank transfer','Check','Cash','Card','Other'].map(m=>option(m,m)).join('')):''),submitButton(payment?'Record and create receipt':'Save charge'),async v=>{
  const entryId=id();
  const e={...v,id:entryId,kind,memo:required(v.memo),amount:Math.round(Number(v.amount)*100)};
  if(payment)e.receipt='RCPT-'+entryId.toUpperCase();
  await persist({...state,entries:[...state.entries,e]});
  view='Payment ledger';
  ledger=e.tenant;
  if(payment)setTimeout(()=>receipt(e.id),0);
  toast(payment?'Payment recorded and receipt created':'Charge recorded');
 });
}
let portalData;
function receipt(key){
 const e=(portalData?.entries??state?.entries??[]).find(x=>x.id===key&&x.kind==='Payment');
 if(!e)return;
 const t=portalData?.tenant??tenant(e), p=portalData?.property??property(t)?.name, business=portalData?.company??company(property(t))?.name;
 const rows=[['Receipt number',e.receipt],['Received from',t.name],['Property',[p,niceUnit(t)].filter(Boolean).join(' · ')],['Payment date',date(e.date)],['Description',e.memo],['Payment method',e.method],['Amount received',money(e.amount)],['Balance after payment',money(remaining(portalData?.entries??state.entries,e))]];
 show('Payment receipt','<section class="receipt"><h2>'+E(business)+'</h2><p class="muted">Payment receipt</p><dl>'+rows.map(([k,v])=>'<dt>'+E(k)+'</dt><dd>'+E(v)+'</dd>').join('')+'</dl></section>',btn('Print / save as PDF','print')+(portalData?'':btn('Email receipt','email-receipt','mail','primary',e.id)));
}
function draftLink(t,m){return 'mailto:'+encodeURIComponent(t.email).replace(/%40/g,'@')+'?subject='+encodeURIComponent(m.subject)+'&body='+encodeURIComponent(m.body.replace(/\r?\n/g,'\r\n'))}
function draftWindow(t,m){
 show('Email draft','<div class="notice">Open your email app to review and send this draft. You can also copy the text.</div><p><strong>'+E(t.email)+'</strong></p><p>'+E(m.subject)+'</p><textarea readonly rows="7" id="draft-body" aria-label="Email draft body">'+E(m.body)+'</textarea>',btn('Copy text','copy-draft')+'<a class="btn primary" href="'+E(draftLink(t,m))+'">'+icon('mail')+'Open in email app</a>');
}
function compose(key,mode='Update',entry){
 if(!visibleTenants().length){addTenant();toast('Add a tenant first.');return}
 const selected=state.tenants.find(t=>t.id===key)??visibleTenants()[0];
 show('Compose tenant email',select('Recipient','tenant',tenantOptions(selected.id))+
 select('Template','template',(entry?['Receipt']:['Update','Renewal','Ledger access']).map(m=>option(m,m,mode)).join(''))+
 field('Subject','subject','','text','required maxlength="200"')+
 '<label class="field">Message<textarea name="body" required rows="9" maxlength="4000"></textarea></label>',submitButton('Save draft'),async v=>{
  const m={id:id(),tenant:v.tenant,date:today(),subject:required(v.subject),body:required(v.body)};
  await persist({...state,messages:[...state.messages,m]});
  setTimeout(()=>draftWindow(state.tenants.find(t=>t.id===m.tenant),m),0);
  toast('Draft saved');
 });
 const form=modal.querySelector('form');
 if(entry){
  form.tenant.disabled=true;
  const hidden=document.createElement('input');hidden.type='hidden';hidden.name='tenant';hidden.value=selected.id;form.append(hidden);
 }
 const fill=()=>{
  const t=state.tenants.find(t=>t.id===(entry?selected.id:form.tenant.value));
  const propertyName=property(t)?.name, companyName=company(property(t))?.name;
  const greeting='Hi '+t.name.split(' ')[0]+',\n\n', sign='\n\nThank you,\n'+companyName;
  const link=t.token?'\n\nView your ledger: '+portalUrl(t):'';
  const templates={
    Update:['Property update for '+propertyName,'I’m writing with an update about '+propertyName+'. '],
    Renewal:['Lease renewal at '+propertyName,'Your current lease'+(t.end?' ends on '+date(t.end):' is approaching its renewal date')+'. Please reply to let us know whether you’re interested in renewing.'],
    'Ledger access':['Your payment ledger',t.token?'Use the link below to view your payment history, balance, and receipts.':'Please ask management for your ledger link.'],
    Receipt:['Payment receipt '+entry?.receipt,entry?'We received your payment for '+propertyName+'.\n\nReceipt: '+entry.receipt+'\nPayment date: '+date(entry.date)+'\nAmount received: '+money(entry.amount)+'\nMethod: '+entry.method+'\nDescription: '+entry.memo+'\nBalance after payment: '+money(remaining(state.entries,entry)):'']
  };
  const [subject,message]=templates[form.template.value];
  form.subject.value=subject;
  form.body.value=greeting+message+(['Receipt','Ledger access'].includes(form.template.value)?link:'')+sign;
 };
 form.tenant.onchange=fill;
 form.template.onchange=fill;
 fill();
}
const portalUrl=t=>location.origin+'/portal#'+t.token;
function portalLink(key){
 const t=state.tenants.find(x=>x.id===key);
 show('Tenant ledger access',t.token?
 '<p>Anyone with this private link can view the ledger for '+E(t.name)+', subject to site access. Keep the link with the intended recipient.</p><input id="portal-copy" aria-label="Tenant ledger link" readonly value="'+E(portalUrl(t))+'"><div class="actions"><a class="btn" target="_blank" rel="noopener noreferrer" href="'+E(portalUrl(t))+'">Open ledger</a>'+btn('Draft access email','send-access','mail','',key)+'</div>':
 '<p>Create a read-only link for '+E(t.name)+' to view charges, payments, balances, and receipts.</p>',
 t.token?btn('Copy link','copy-link','','primary')+submitButton('Revoke link'):submitButton('Create link'),async ()=>{
  await persist({...state,tenants:state.tenants.map(x=>x.id===t.id?{...x,token:t.token?'':token()}:x)});
  if(!t.token)setTimeout(()=>portalLink(key),0);
  toast(t.token?'Link revoked':'Link created');
 });
}
const handlers={
 ...calendarHandlers,
 'property-layout':key=>{selectedProperty=key;selectedPlan='';view='Properties';render();window.scrollTo(0,0)},
 'property-list':()=>go('Properties'), 'add-plan':()=>editPlan(), 'edit-plan':key=>editPlan(key),
 'add-room':()=>editRoom(), 'edit-room':key=>editRoom(key), 'remove-room':removeRoom,
 'add-utility':()=>editUtility(), 'edit-utility':key=>editUtility(key),
 nav:go, scope:k=>{scope=k;ledger='all';go('Overview')}, 'add-company':addCompany,'add-property':addProperty,'add-tenant':addTenant,
 payment:()=>addEntry('Payment'), charge:()=>addEntry('Charge'), receipt, print:()=>window.print(),
 compose:k=>compose(k), renew:k=>compose(k,'Renewal'), 'send-access':k=>compose(k,'Ledger access'),
 'email-receipt':k=>{const e=state.entries.find(x=>x.id===k);compose(e.tenant,'Receipt',e)},
 'open-draft':k=>{const m=state.messages.find(x=>x.id===k);draftWindow(tenant(m),m)},
 'tenant-ledger':k=>{ledger=k;go('Payment ledger')}, portal:portalLink, close:()=>modal.close(),
 'copy-link':()=>copy('#portal-copy','Ledger link copied'), 'copy-draft':()=>copy('#draft-body','Draft copied'),
 'clear-demo':()=>show('Clear sample data?','<p>This removes the current sample workspace and any records you’ve added to it.</p>',btn('Cancel','close')+submitButton('Clear records'),async()=>{await persist(blank());scope='all';ledger='all';toast('Workspace cleared')})
};
async function copy(selector,message){
 const field=$(selector);
 try{await navigator.clipboard.writeText(field.value);toast(message)}
 catch{field.select();toast('Text selected for copying')}
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]');
 if(!b||busy)return;
 handlers[b.dataset.act]?.(b.dataset.key);
});
document.addEventListener('change',ev=>{
 if(ev.target.id==='scope'){scope=ev.target.value;ledger='all';selectedProperty='';render()}
 if(ev.target.id==='floor-plan'){selectedPlan=ev.target.value;render()}
 if(ev.target.id==='ledger'){ledger=ev.target.value;render()}
});
async function start(){
 try{
  if(location.pathname==='/portal'){
   const access=location.hash.slice(1);
   portalData=await api('/api/portal',{headers:{Authorization:'Bearer '+access}});
   const {tenant:t,company,property,entries}=portalData;
   app.innerHTML='<main class="portal">'+brand()+heading('Payment ledger',E(t.name)+' · '+E([property,niceUnit(t),company].filter(Boolean).join(' · ')))+
   '<div class="metrics"><div class="metric"><div class="metric-top">Current balance</div><strong>'+money(total(entries))+'</strong></div></div>'+
   panel('Payment activity',ledgerTable(entries,true),'Charges, payments, and receipts')+'</main>';
   return;
  }
  const response=await api('/api/workspace');
  version=response.version;
  state=response.data??sample();
  if(response.data===null){
   try{await persist(state)}
   catch(e){const latest=await api('/api/workspace');if(!latest.data)throw e;state=latest.data;version=latest.version}
  }
  render();
 }catch(e){app.innerHTML='<main class="loading">'+brand()+'<p style="margin-top:16px">'+E(e.message)+'</p></main>'}
}
