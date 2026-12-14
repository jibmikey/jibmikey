let selectedProperty='', selectedPlan='';
const layoutWidth=16, layoutHeight=12;
const utilityTypes=['Electricity','Water','Sewer','Natural gas','Trash & recycling','Internet'];
const roomTypes=['Bedroom','Bathroom','Living room','Kitchen','Dining room','Hallway','Laundry','Closet','Garage','Other'];
const sampleRooms=[
 {id:'bed-1',name:'Primary bedroom',type:'Bedroom',x:1,y:1,w:6,h:5},
 {id:'bed-2',name:'Bedroom 2',type:'Bedroom',x:7,y:1,w:5,h:5},
 {id:'bath-1',name:'Bathroom',type:'Bathroom',x:12,y:1,w:5,h:5},
 {id:'hall',name:'Hallway',type:'Hallway',x:1,y:6,w:16,h:2},
 {id:'living',name:'Living room',type:'Living room',x:1,y:8,w:10,h:5},
 {id:'kitchen',name:'Kitchen',type:'Kitchen',x:11,y:8,w:6,h:5}
];
function plansFor(p){
 if(p.plans)return p.plans;
 return state.demo&&['p1','p2','p3'].includes(p.id)?
  [{id:'sample',name:'Sample unit plan',rooms:sampleRooms,pdf:''}]:[];
}
const utilitiesFor=p=>p.utilities??utilityTypes.map((name,i)=>({id:'utility-'+i,name,provider:'',pdf:''}));
const activeProperty=()=>visibleProperties().find(p=>p.id===selectedProperty);
function planFor(p){const plans=plansFor(p);return plans.find(plan=>plan.id===selectedPlan)??plans[0]}
function pdfUrl(raw){
 const value=raw?.trim();
 if(!value)return '';
 let url;
 try{url=new URL(value)}catch{throw new Error('Enter a complete PDF link beginning with https://.')}
 if(url.protocol!=='https:'||url.username||url.password)throw new Error('Use an HTTPS PDF link without embedded credentials.');
 return url.href;
}
function pdfButton(url,label='Open PDF'){
 if(!url)return '';
 try{return '<a class="btn compact" target="_blank" rel="noopener noreferrer" href="'+E(pdfUrl(url))+'">'+icon('receipt')+E(label)+'</a>'}
 catch{return ''}
}
function isRoomOnGrid(r){
 return [r.x,r.y,r.w,r.h].every(Number.isSafeInteger)&&r.x>=1&&r.y>=1&&r.w>=1&&r.h>=1&&r.x+r.w<=layoutWidth+1&&r.y+r.h<=layoutHeight+1;
}
const overlaps=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
function blueprint(rooms){
 if(!rooms.length)return empty('Add a room to start drawing this floor plan.');
 const roomStyle={Bedroom:'bedroom',Bathroom:'bathroom'};
 return '<div class="blueprint-scroll"><div class="blueprint" aria-label="Editable floor plan">'+rooms.filter(isRoomOnGrid).map(r=>
  '<button class="plan-room '+(roomStyle[r.type]??'')+'" type="button" data-act="edit-room" data-key="'+E(r.id)+'" style="grid-column:'+r.x+' / span '+r.w+';grid-row:'+r.y+' / span '+r.h+'" aria-label="Edit '+E(r.name)+'"><strong>'+E(r.name)+'</strong></button>'
 ).join('')+'</div></div>';
}
function propertyDetails(p){
 const plans=plansFor(p), plan=planFor(p), rooms=plan?.rooms??[];
 const counts=['Bedroom','Bathroom'].map(type=>rooms.filter(r=>r.type===type).length);
 const summary=counts[0]+' '+(counts[0]===1?'bedroom':'bedrooms')+' · '+counts[1]+' '+(counts[1]===1?'bathroom':'bathrooms');
 const utilityRows=utilitiesFor(p).map(u=>tr(E(u.name),E(u.provider||'—'),pdfButton(u.pdf)||'<span class="muted">No PDF linked</span>',btn('Edit','edit-utility','','compact',u.id)));
 const roomList=rooms.length?'<div class="room-list" aria-label="Room directory">'+rooms.map(r=>btn(r.name+' · '+r.type,'edit-room','','compact',r.id)).join('')+'</div>':'';
 const planBody=plan?'<div class="plan-controls"><label class="field">Unit or floor<select id="floor-plan">'+plans.map(x=>option(x.name,x.id,plan.id)).join('')+'</select></label><div class="actions">'+pdfButton(plan.pdf,'Original plan PDF')+btn('Edit plan','edit-plan','','compact',plan.id)+btn('Add room','add-room','plus','primary')+'</div></div>'+blueprint(rooms)+roomList:
  empty('Add a floor plan for a building, floor, or unit.');
 return '<div class="property-back">'+btn('All properties','property-list','','plain')+'</div>'+
  heading(E(p.name),E(p.address),btn('Edit property','add-property','','',p.id))+
  '<div class="property-detail">'+panel('Floor plans',planBody,plan?summary+' · Schematic layout': 'Bedrooms, bathrooms, and other rooms',btn('Add floor plan','add-plan','plus'))+
  panel('Utilities',table(['Utility','Provider','Document',''],utilityRows),'Link a PDF for each utility serving this property.',btn('Add utility','add-utility','plus'))+'</div>';
}
async function savePropertyDetails(p,updates){
 await persist({...state,properties:state.properties.map(x=>x.id===p.id?{...x,...updates}:x)});
 toast('Saved');
}
const pdfField=value=>field('PDF link','pdf',value,'url','placeholder="https://" maxlength="3500"');
function editPlan(key){
 const p=activeProperty(), plans=plansFor(p), plan=plans.find(x=>x.id===key);
 show(plan?'Edit floor plan':'Add floor plan',
  field('Unit or floor name','name',plan?.name,'text','required maxlength="100" placeholder="Unit 101 or first floor"')+pdfField(plan?.pdf)+
  '<p class="muted">Optionally link the original floor plan PDF.</p>',submitButton('Save plan'),async v=>{
   const updated={id:plan?.id??id(),name:required(v.name),pdf:pdfUrl(v.pdf),rooms:plan?.rooms??[]};
   await savePropertyDetails(p,{plans:plan?plans.map(x=>x.id===key?updated:x):[...plans,updated]});
   selectedPlan=updated.id;
  });
}
function firstOpenCell(rooms){
 for(let y=1;y<=layoutHeight;y++)for(let x=1;x<=layoutWidth;x++){
  if(!rooms.some(r=>overlaps(r,{x,y,w:1,h:1})))return {x,y,w:1,h:1};
 }
 return {x:1,y:1,w:1,h:1};
}
function editRoom(key){
 const p=activeProperty(), plan=planFor(p), room=plan.rooms.find(x=>x.id===key), placement=room??firstOpenCell(plan.rooms);
 const number=(label,name,max)=>field(label,name,placement[name],'number','required min="1" max="'+max+'" step="1"');
 show(room?'Edit room':'Add room',
  select('Room type','type',roomTypes.map(t=>option(t,t,room?.type)).join(''))+
  field('Room label','name',room?.name,'text','required maxlength="70" placeholder="Primary bedroom"')+
  '<p class="muted">Position the room on a 16-column × 12-row grid. Row 1 starts at the top and column 1 starts at the left.</p>'+
  '<div class="field-grid">'+number('Start column','x',layoutWidth)+number('Start row','y',layoutHeight)+number('Width in columns','w',layoutWidth)+number('Height in rows','h',layoutHeight)+'</div>',
  (room?btn('Remove room','remove-room','','',key):'')+submitButton('Save room'),async v=>{
   const updated={id:room?.id??id(),type:v.type,name:required(v.name),x:Number(v.x),y:Number(v.y),w:Number(v.w),h:Number(v.h)};
   if(!isRoomOnGrid(updated))throw new Error('Set the room position and size so it fits inside the grid.');
   if(plan.rooms.some(r=>r.id!==room?.id&&overlaps(r,updated)))throw new Error('This room overlaps an existing room. Change its position or size.');
   const rooms=room?plan.rooms.map(r=>r.id===key?updated:r):[...plan.rooms,updated];
   await saveRooms(p,plan,rooms);
  });
}
function saveRooms(p,plan,rooms){
 return savePropertyDetails(p,{plans:plansFor(p).map(x=>x.id===plan.id?{...x,rooms}:x)});
}
function removeRoom(key){
 const p=activeProperty(), plan=planFor(p);
 show('Remove this room?','<p>The room will be removed from this floor plan.</p>',btn('Cancel','close')+submitButton('Remove room'),()=>saveRooms(p,plan,plan.rooms.filter(r=>r.id!==key)));
}
function editUtility(key){
 const p=activeProperty(), utilities=utilitiesFor(p), utility=utilities.find(x=>x.id===key);
 show(utility?'Edit utility':'Add utility',
  field('Utility name','name',utility?.name,'text','required maxlength="100"')+
  field('Provider','provider',utility?.provider,'text','maxlength="120"')+
  pdfField(utility?.pdf)+'<p class="muted">Paste a link to the PDF in your document storage. The file’s existing permissions control who can open it.</p>',
  submitButton('Save utility'),async v=>{
   const updated={id:utility?.id??id(),name:required(v.name),provider:v.provider.trim(),pdf:pdfUrl(v.pdf)};
   await savePropertyDetails(p,{utilities:utility?utilities.map(x=>x.id===key?updated:x):[...utilities,updated]});
  });
}
