const calendarTypes={
 'Lease renewal':'lease','Rent increase':'rent','Notice deadline':'notice','Inspection':'inspection',
 'Maintenance':'maintenance','Move-in':'move','Move-out':'move','Other':'other'
};
let calendarMonth='', calendarMode='month', calendarFilter='all';

function monthStart(month,offset=0){
 const d=new Date(month+'-01T12:00:00Z');
 d.setUTCMonth(d.getUTCMonth()+offset);
 return d;
}
const calendarItems=(month=calendarMonth||today().slice(0,7))=>{
 const manual=(state.calendarEvents??[]).filter(e=>scope==='all'||e.company===scope);
 const automatic=visibleTenants().filter(t=>t.end).map(t=>({
  id:t.id, title:t.name+' · Lease ends', date:t.end, type:'Lease renewal', tenant:t.id,
  property:t.property, company:property(t)?.company, automatic:true
 }));
 return [...manual,...automatic].filter(e=>e.date.startsWith(month+'-')&&(calendarFilter==='all'||e.type===calendarFilter))
  .sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));
};
function calendarContext(e){
 const p=state.properties.find(p=>p.id===e.property);
 const c=state.companies.find(c=>c.id===e.company);
 const t=!e.automatic&&state.tenants.find(t=>t.id===e.tenant);
 return [c?.name,p?.name,t?.name].filter(Boolean).join(' · ');
}
function eventButton(e){
 return '<button type="button" class="calendar-event '+calendarTypes[e.type]+(e.status==='Completed'?' is-complete':'')+
 '" data-act="'+(e.automatic?'calendar-lease':'calendar-edit')+'" data-key="'+E(e.id)+'" title="'+E(e.title)+'">'+
 '<strong>'+E(e.title)+'</strong><small>'+E(e.automatic?'Lease expiration':e.type)+' · '+E(calendarContext(e))+'</small></button>';
}
function monthGrid(month,events){
 const first=monthStart(month);
 const length=new Date(monthStart(month,1).getTime()-86400000).getUTCDate();
 const current=today();
 const eventsByDay=Object.groupBy(events,e=>e.date);
 const days=Array.from({length:Math.ceil((first.getUTCDay()+length)/7)*7},(_,i)=>{
  const day=i-first.getUTCDay()+1;
  if(day<1||day>length)return '<div class="calendar-day calendar-blank"></div>';
  const key=month+'-'+String(day).padStart(2,'0');
  return '<div class="calendar-day'+(key===current?' calendar-today':'')+'"><div class="calendar-day-head"><span>'+day+
   '</span><button class="calendar-day-add" data-act="calendar-add" data-key="'+key+'" title="Add event" aria-label="Add event on '+E(date(key))+'">'+icon('plus')+'</button></div>'+
   (eventsByDay[key]??[]).map(eventButton).join('')+'</div>';
 });
 return '<div class="calendar-scroll"><div class="calendar-grid">'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>'<div class="calendar-weekday">'+d+'</div>').join('')+days.join('')+'</div></div>';
}
function calendarPage(){
 const month=calendarMonth||today().slice(0,7);
 const title=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'UTC'}).format(monthStart(month));
 const events=calendarItems(month);
 const agenda=()=>events.length?'<div class="calendar-agenda">'+events.map(e=>'<div class="calendar-agenda-row"><span>'+E(date(e.date))+'</span>'+eventButton(e)+'</div>').join('')+'</div>':empty('No events this month for the selected companies and event type.');
 return heading('Calendar','Track lease expirations, rent increases, notices, and other deadlines.',btn('Add event','calendar-add','plus','primary'))+
  '<section class="panel calendar-panel"><div class="calendar-toolbar"><div class="actions"><h2>'+title+'</h2>'+
  btn('Previous','calendar-shift','','compact','-1')+btn('Today','calendar-today','','compact')+btn('Next','calendar-shift','','compact','1')+
  '</div><div class="actions"><select id="calendar-filter" aria-label="Event type">'+option('All event types','all',calendarFilter)+Object.keys(calendarTypes).map(type=>option(type,type,calendarFilter)).join('')+
  '</select><button class="btn compact" data-act="calendar-mode" data-key="month" aria-pressed="'+(calendarMode==='month')+'">Month</button>'+
  '<button class="btn compact" data-act="calendar-mode" data-key="agenda" aria-pressed="'+(calendarMode==='agenda')+'">Agenda</button></div></div>'+
  '<div class="calendar-caption">'+E(workspaceName())+' · '+events.length+' '+(events.length===1?'event':'events')+'</div>'+
  (calendarMode==='month'?monthGrid(month,events):agenda())+'</section>';
}
function calendarLease(key){
 const t=visibleTenants().find(t=>t.id===key);
 if(!t)return;
 show('Lease expiration','<p><strong>'+E(t.name)+'</strong> · '+E(property(t)?.name)+'</p><p>Current lease ends '+E(date(t.end))+'.</p>',
  btn('Draft renewal email','renew','mail','',t.id)+btn('Edit lease date','add-tenant','','primary',t.id));
}
function editCalendarEvent(key='',day=''){
 const all=state.calendarEvents??[];
 const record=all.find(e=>e.id===key);
 if(!state.companies.length){addCompany();toast('Add a company first.');return}
 const business=record?.company??(scope==='all'?state.companies[0].id:scope);
 const month=calendarMonth||today().slice(0,7);
 const start=day||(today().startsWith(month)?today():month+'-01');
 const companies=state.companies.map(c=>option(c.name,c.id,business)).join('');
 show(record?'Edit calendar event':'Add calendar event',
  field('Event title','title',record?.title,'text','required maxlength="140" placeholder="Rent increase effective"')+
  '<div class="field-grid">'+field('Event date','date',record?.date??start,'date','required')+
  select('Event type','type',Object.keys(calendarTypes).map(type=>option(type,type,record?.type??'Rent increase')).join(''))+'</div>'+
  select('Company','company',companies)+
  '<div class="field-grid"><label class="field">Property<select name="property"></select></label><label class="field">Tenant<select name="tenant"></select></label></div>'+
  select('Status','status',['Planned','Completed'].map(s=>option(s,s,record?.status??'Planned')).join(''))+
  '<label class="field">Notes<textarea name="notes" rows="3" maxlength="2000" placeholder="New rent amount, notice details, or next steps">'+E(record?.notes)+'</textarea></label>'+
  '<p class="muted">Calendar events track deadlines. Use the tenant record to update lease dates or monthly rent.</p>',
  (record?btn('Delete event','calendar-delete','','',record.id):'')+submitButton('Save event'),async v=>{
   const p=state.properties.find(p=>p.id===v.property);
   const t=state.tenants.find(t=>t.id===v.tenant);
   if(!state.companies.some(c=>c.id===v.company)||(v.property&&p?.company!==v.company)||(v.tenant&&t?.property!==p?.id))throw new Error('Select a property and tenant that belong to this company.');
   if(!/^\d{4}-\d{2}-\d{2}$/.test(v.date))throw new Error('Enter a date with a four-digit year.');
   const event={...v,tenant:v.tenant??'',id:record?.id??id(),title:required(v.title),notes:v.notes.trim()};
   await persist({...state,calendarEvents:record?all.map(e=>e.id===key?event:e):[...all,event]});
   calendarMonth=event.date.slice(0,7);
   if(scope!=='all'&&scope!==event.company)scope=event.company;
   if(calendarFilter!=='all'&&calendarFilter!==event.type)calendarFilter='all';
   toast('Event saved');
  });
 const form=modal.querySelector('form');
 const companyInput=form.elements.namedItem('company'), propertyInput=form.elements.namedItem('property'), tenantInput=form.elements.namedItem('tenant');
 function fillTenants(selected=''){
  tenantInput.innerHTML=option('No tenant','','')+state.tenants.filter(t=>t.property===propertyInput.value).map(t=>option(t.name,t.id,selected)).join('');
  tenantInput.value=selected;
  tenantInput.disabled=!propertyInput.value;
 }
 function fillProperties(selected='',tenant=''){
  propertyInput.innerHTML=option('No property','','')+state.properties.filter(p=>p.company===companyInput.value).map(p=>option(p.name,p.id,selected)).join('');
  propertyInput.value=selected;
  fillTenants(tenant);
 }
 companyInput.onchange=()=>fillProperties();
 propertyInput.onchange=()=>fillTenants();
 fillProperties(record?.property??'',record?.tenant??'');
}
function deleteCalendarEvent(key){
 const event=state.calendarEvents?.find(e=>e.id===key);
 if(!event)return;
 show('Delete calendar event?','<p>Remove <strong>'+E(event.title)+'</strong> from the calendar.</p>',btn('Cancel','calendar-edit','','',key)+submitButton('Delete event'),async()=>{
  await persist({...state,calendarEvents:state.calendarEvents.filter(e=>e.id!==key)});
  toast('Event deleted');
 });
}
const calendarHandlers={
 'calendar-add':day=>editCalendarEvent('',day),
 'calendar-edit':editCalendarEvent,
 'calendar-delete':deleteCalendarEvent,
 'calendar-lease':calendarLease,
 'calendar-shift':offset=>{calendarMonth=monthStart(calendarMonth||today().slice(0,7),Number(offset)).toISOString().slice(0,7);render()},
 'calendar-today':()=>{calendarMonth=today().slice(0,7);render()},
 'calendar-mode':mode=>{calendarMode=mode;render()}
};
document.addEventListener('change',event=>{
 if(event.target.id==='calendar-filter'){calendarFilter=event.target.value;render()}
});
