const APP_KEY = 'seguroagente_crm_v2';
const todayISO = () => new Date().toISOString().slice(0,10);
const uid = () => 'SA-' + Math.random().toString(36).slice(2,8).toUpperCase();
const money = n => new Intl.NumberFormat('es-GT',{style:'currency',currency:'GTQ'}).format(Number(n||0));
const dateFmt = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('es-GT') : '—';

const sections = {
  dashboard:{label:'Inicio', icon:'📊', sub:'Panel de control del agente de seguros'},
  clientes:{label:'Clientes', icon:'👥', sub:'Cartera de clientes asegurados'},
  prospectos:{label:'Prospectos', icon:'🎯', sub:'Oportunidades y embudo comercial'},
  polizas:{label:'Pólizas', icon:'🛡️', sub:'Control de pólizas, primas y vencimientos'},
  cotizaciones:{label:'Cotizaciones', icon:'📄', sub:'Propuestas enviadas y seguimiento'},
  reclamos:{label:'Reclamos', icon:'🚨', sub:'Siniestros, documentos y gestiones'},
  actividades:{label:'Agenda', icon:'🗓️', sub:'Pendientes, llamadas, visitas y tareas'},
  comisiones:{label:'Comisiones', icon:'💰', sub:'Producción y comisiones estimadas'},
  reportes:{label:'Reportes', icon:'📈', sub:'Resumen imprimible y exportable'},
  conocimiento:{label:'Conocimiento', icon:'📚', sub:'Guías rápidas de pólizas y ventas'},
  respaldo:{label:'Respaldo', icon:'💾', sub:'Exportar, importar y limpiar datos'}
};

const schemas = {
  clientes:[
    ['nombre','Nombre completo','text',true],['telefono','Teléfono / WhatsApp','tel',false],['correo','Correo','email',false],['dpi','DPI / NIT','text',false],['direccion','Dirección','text',false],['nacimiento','Fecha de nacimiento','date',false],['categoria','Categoría','select',false,['VIP','A','B','C','En riesgo','Referido']],['notas','Observaciones','textarea',false]
  ],
  prospectos:[
    ['nombre','Nombre completo','text',true],['telefono','Teléfono / WhatsApp','tel',false],['interes','Seguro de interés','select',false,['Vida','Médico','Vehículo','Hogar','Empresarial','Accidentes','Viaje','Otro']],['fuente','Fuente','select',false,['Referido','Redes sociales','Llamada','Visita','Campaña','Cliente actual','Otro']],['nivel','Nivel de interés','select',false,['Alto','Medio','Bajo']],['estado','Estado','select',false,['Nuevo','Contactado','Necesidad identificada','Cotización enviada','Seguimiento','Venta cerrada','Venta perdida']],['proxima','Fecha próxima acción','date',false],['notas','Notas de seguimiento','textarea',false]
  ],
  polizas:[
    ['cliente','Cliente','text',true],['aseguradora','Aseguradora','text',false],['tipo','Tipo de seguro','select',false,['Vida','Médico','Vehículo','Hogar','Empresarial','Accidentes','Viaje','Otro']],['numero','Número de póliza','text',false],['inicio','Inicio','date',false],['vencimiento','Vencimiento','date',false],['prima','Prima','number',false],['pago','Forma de pago','select',false,['Mensual','Trimestral','Semestral','Anual','Único']],['estado','Estado','select',false,['Activa','Por renovar','Vencida','Cancelada','En trámite']],['cobertura','Cobertura / deducible / beneficiarios','textarea',false]
  ],
  cotizaciones:[
    ['cliente','Cliente o prospecto','text',true],['tipo','Tipo de seguro','select',false,['Vida','Médico','Vehículo','Hogar','Empresarial','Accidentes','Viaje','Otro']],['aseguradora','Aseguradora','text',false],['monto','Monto asegurado','number',false],['prima','Prima cotizada','number',false],['fecha','Fecha de envío','date',false],['seguimiento','Próximo seguimiento','date',false],['estado','Estado','select',false,['En preparación','Enviada','En seguimiento','Aceptada','Rechazada','Vencida']],['notas','Condiciones y observaciones','textarea',false]
  ],
  reclamos:[
    ['cliente','Cliente','text',true],['poliza','Número de póliza','text',false],['tipo','Tipo de reclamo','select',false,['Vehículo','Médico','Vida','Hogar','Empresarial','Otro']],['evento','Fecha del evento','date',false],['reporte','Fecha de reporte','date',false],['estado','Estado','select',false,['Abierto','Documentos pendientes','Documentos recibidos','Enviado a aseguradora','En análisis','Aprobado','Rechazado','Pagado','Cerrado']],['documentos','Documentos requeridos o pendientes','textarea',false],['gestion','Próxima gestión','date',false],['notas','Descripción del caso y observaciones','textarea',false]
  ],
  actividades:[
    ['actividad','Actividad','text',true],['tipo','Tipo','select',false,['Llamada','Visita','Enviar cotización','Seguimiento','Renovación','Cobro','Reclamo','Entrega de póliza','Capacitación','Prospección']],['cliente','Cliente / prospecto','text',false],['fecha','Fecha','date',false],['hora','Hora','time',false],['prioridad','Prioridad','select',false,['Alta','Media','Baja']],['estado','Estado','select',false,['Pendiente','Realizada','Reprogramada','Cancelada']],['resultado','Resultado / notas','textarea',false]
  ],
  comisiones:[
    ['cliente','Cliente','text',true],['tipo','Tipo de seguro','select',false,['Vida','Médico','Vehículo','Hogar','Empresarial','Accidentes','Viaje','Otro']],['prima','Prima vendida','number',false],['porcentaje','% comisión','number',false],['fecha','Fecha de venta','date',false],['estado','Estado de pago','select',false,['Pendiente','Pagada','Anulada']],['notas','Observaciones','textarea',false]
  ]
};

const columns = {
  clientes:['nombre','telefono','correo','categoria','notas'],
  prospectos:['nombre','telefono','interes','nivel','estado','proxima'],
  polizas:['cliente','tipo','aseguradora','numero','vencimiento','prima','estado'],
  cotizaciones:['cliente','tipo','prima','fecha','seguimiento','estado'],
  reclamos:['cliente','tipo','estado','gestion','documentos'],
  actividades:['actividad','tipo','cliente','fecha','hora','prioridad','estado'],
  comisiones:['cliente','tipo','prima','porcentaje','comision','fecha','estado']
};

let state = load();
let current = 'dashboard';
let editing = null;
let deferredPrompt = null;

function load(){
  const saved = localStorage.getItem(APP_KEY);
  if(saved) return JSON.parse(saved);
  const base = {}; Object.keys(schemas).forEach(k => base[k]=[]);
  return base;
}
function save(){ localStorage.setItem(APP_KEY, JSON.stringify(state)); }
function toast(msg){ const t=document.createElement('div'); t.className='toast'; t.textContent=msg; document.body.appendChild(t); setTimeout(()=>t.remove(),2400); }
function daysUntil(date){ if(!date) return 99999; const a=new Date(todayISO()+'T00:00:00'); const b=new Date(date+'T00:00:00'); return Math.ceil((b-a)/86400000); }
function statusPill(val){
  const v = String(val || '—');
  let cls = 'pill';
  if(/activa|aceptada|pagada|realizada|cerrado|aprobado|alto/i.test(v)) cls += ' ok';
  if(/vencida|rechazada|cancelada|perdida|anulada|bajo/i.test(v)) cls += ' bad';
  if(/pendiente|seguimiento|renovar|análisis|medio|abierto/i.test(v)) cls += ' warn';
  return `<span class="${cls}">${v}</span>`;
}

function init(){
  renderNav(); render();
  document.getElementById('menuBtn').onclick = () => document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('newQuickBtn').onclick = () => current in schemas ? openForm(current) : openForm('clientes');
  document.getElementById('closeModal').onclick = closeForm;
  document.getElementById('modal').addEventListener('click', e => { if(e.target.id==='modal') closeForm(); });
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt=e; const b=document.getElementById('installBtn'); b.hidden=false; b.onclick=()=>{ deferredPrompt.prompt(); deferredPrompt=null; b.hidden=true; }; });
  if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
}

function renderNav(){
  const nav = document.getElementById('mainNav');
  nav.innerHTML = Object.entries(sections).map(([key,s])=>`<button class="navBtn ${current===key?'active':''}" data-key="${key}"><span class="navIcon">${s.icon}</span>${s.label}</button>`).join('');
  nav.querySelectorAll('button').forEach(b=> b.onclick=()=>{ current=b.dataset.key; document.getElementById('sidebar').classList.remove('open'); render(); renderNav(); });
}
function setTitle(){ document.getElementById('pageTitle').textContent=sections[current].label; document.getElementById('pageSub').textContent=sections[current].sub; document.getElementById('newQuickBtn').hidden = !(current in schemas); }
function render(){ setTitle(); const view=document.getElementById('view'); view.innerHTML=''; if(current==='dashboard') view.innerHTML=dashboard(); else if(current==='reportes') view.innerHTML=reports(); else if(current==='conocimiento') view.innerHTML=knowledge(); else if(current==='respaldo') view.innerHTML=backup(); else view.innerHTML=listView(current); bindView(); }

function dashboard(){
  const renewSoon = state.polizas.filter(p => daysUntil(p.vencimiento)<=30 && daysUntil(p.vencimiento)>=0).length;
  const overdue = state.polizas.filter(p => daysUntil(p.vencimiento)<0 && p.estado!=='Cancelada').length;
  const pendingActs = state.actividades.filter(a => a.estado!=='Realizada' && (!a.fecha || a.fecha<=todayISO())).length;
  const openClaims = state.reclamos.filter(r => !['Cerrado','Pagado','Rechazado'].includes(r.estado)).length;
  const sales = state.comisiones.reduce((s,r)=>s+Number(r.prima||0),0);
  const comm = state.comisiones.reduce((s,r)=>s+(Number(r.prima||0)*Number(r.porcentaje||0)/100),0);
  return `<div class="viewPad">
    <div class="hero">
      <section class="heroCard"><span class="badge">🛡️ Control comercial de seguros</span><h2>Organiza ventas, servicio y renovaciones en un solo lugar</h2><p>Registra clientes, prospectos, pólizas, reclamos y actividades. Usa el panel diario para no perder seguimientos importantes.</p><button class="primary" data-add="prospectos">Agregar prospecto</button></section>
      <section class="card"><h3>Recomendación diaria</h3><p>Primero atiende pólizas por vencer, luego cotizaciones enviadas y finalmente prospectos nuevos. Una cartera ordenada vende más y retiene mejor.</p><button class="ghost" onclick="window.print()">Imprimir resumen</button></section>
    </div>
    <div class="grid stats">
      ${stat('Clientes',state.clientes.length,'👥')}${stat('Prospectos',state.prospectos.length,'🎯')}${stat('Pólizas por vencer',renewSoon,'⏰')}${stat('Reclamos abiertos',openClaims,'🚨')}${stat('Actividades hoy',pendingActs,'🗓️')}${stat('Pólizas vencidas',overdue,'⚠️')}${stat('Prima vendida',money(sales),'💼')}${stat('Comisión estimada',money(comm),'💰')}
    </div>
    <div class="grid two">
      <section class="card"><h3>Próximas renovaciones</h3>${miniRenewals()}</section>
      <section class="card"><h3>Actividades pendientes</h3>${miniActivities()}</section>
    </div>
  </div>`;
}
function stat(label,n,icon){ return `<div class="stat"><span>${icon} ${label}</span><div class="n">${n}</div></div>`; }
function miniRenewals(){ const arr=[...state.polizas].filter(p=>daysUntil(p.vencimiento)<=60).sort((a,b)=>daysUntil(a.vencimiento)-daysUntil(b.vencimiento)).slice(0,6); return arr.length?`<table><tbody>${arr.map(p=>`<tr><td>${p.cliente||'—'}</td><td>${p.tipo||'—'}</td><td>${dateFmt(p.vencimiento)}</td><td>${daysUntil(p.vencimiento)} días</td></tr>`).join('')}</tbody></table>`:emptyHTML(); }
function miniActivities(){ const arr=[...state.actividades].filter(a=>a.estado!=='Realizada').sort((a,b)=>(a.fecha||'9999').localeCompare(b.fecha||'9999')).slice(0,6); return arr.length?`<table><tbody>${arr.map(a=>`<tr><td>${a.actividad||'—'}</td><td>${a.cliente||'—'}</td><td>${dateFmt(a.fecha)} ${a.hora||''}</td><td>${statusPill(a.prioridad)}</td></tr>`).join('')}</tbody></table>`:emptyHTML(); }

function listView(key){
  const rows = state[key] || [];
  return `<div class="viewPad"><div class="toolbar"><input class="search" id="searchBox" placeholder="Buscar en ${sections[key].label.toLowerCase()}..."/><button class="primary" data-add="${key}">+ Agregar</button><button class="ghost" data-exportcsv="${key}">Exportar CSV</button></div><div id="listArea">${tableHTML(key, rows)}</div></div>`;
}
function tableHTML(key, rows){ if(!rows.length) return emptyHTML(); const cols=columns[key]; return `<div class="tableWrap"><table><thead><tr>${cols.map(c=>`<th>${labelFor(key,c)}</th>`).join('')}<th>Acciones</th></tr></thead><tbody>${rows.map(r=>rowHTML(key,r,cols)).join('')}</tbody></table></div>`; }
function rowHTML(key,r,cols){ return `<tr>${cols.map(c=>`<td>${cellValue(key,r,c)}</td>`).join('')}<td class="actions"><button class="smallBtn" data-edit="${key}:${r.id}">Editar</button><button class="smallBtn" data-dup="${key}:${r.id}">Duplicar</button><button class="smallBtn" data-del="${key}:${r.id}">Eliminar</button></td></tr>`; }
function cellValue(key,r,c){ if(c==='comision') return money(Number(r.prima||0)*Number(r.porcentaje||0)/100); if(/fecha|inicio|vencimiento|proxima|seguimiento|gestion|evento|reporte/.test(c)) return dateFmt(r[c]); if(['estado','prioridad','nivel','categoria'].includes(c)) return statusPill(r[c]); if(['prima','monto'].includes(c)) return money(r[c]); return (r[c]||'—').toString().replace(/[<>&]/g, s => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[s])); }
function labelFor(key,c){ const found=(schemas[key]||[]).find(f=>f[0]===c); return found?found[1]:c==='comision'?'Comisión estimada':c; }
function emptyHTML(){ return document.getElementById('emptyTpl').innerHTML; }

function openForm(key, id=null){
  editing = {key,id};
  const rec = id ? state[key].find(x=>x.id===id) : {};
  document.getElementById('modalTitle').textContent = `${id?'Editar':'Nuevo'} ${sections[key].label}`;
  const form = document.getElementById('recordForm');
  form.innerHTML = `<div class="formGrid">${schemas[key].map(([name,label,type,required,options])=>fieldHTML(name,label,type,required,options,rec[name])).join('')}<div class="formActions"><button type="button" class="ghost" id="cancelForm">Cancelar</button><button class="primary">Guardar</button></div></div>`;
  form.onsubmit = submitForm;
  document.getElementById('cancelForm').onclick=closeForm;
  document.getElementById('modal').classList.add('show');
  document.getElementById('modal').setAttribute('aria-hidden','false');
}
function fieldHTML(name,label,type,required,options,value=''){
  const full = type==='textarea' || ['notas','cobertura','documentos','resultado'].includes(name) ? ' fullField' : '';
  if(type==='select') return `<div class="field${full}"><label>${label}</label><select name="${name}" ${required?'required':''}><option value="">Seleccionar</option>${options.map(o=>`<option ${o==value?'selected':''}>${o}</option>`).join('')}</select></div>`;
  if(type==='textarea') return `<div class="field${full}"><label>${label}</label><textarea name="${name}" ${required?'required':''}>${value||''}</textarea></div>`;
  return `<div class="field${full}"><label>${label}</label><input name="${name}" type="${type}" value="${value||''}" ${required?'required':''}></div>`;
}
function submitForm(e){
  e.preventDefault(); const {key,id}=editing; const data=Object.fromEntries(new FormData(e.target).entries());
  if(id){ const i=state[key].findIndex(x=>x.id===id); state[key][i]={...state[key][i],...data,updatedAt:new Date().toISOString()}; toast('Registro actualizado'); }
  else { state[key].push({id:uid(),...data,createdAt:new Date().toISOString()}); toast('Nuevo registro agregado'); }
  save(); closeForm(); render();
}
function closeForm(){ document.getElementById('modal').classList.remove('show'); document.getElementById('modal').setAttribute('aria-hidden','true'); editing=null; }

function bindView(){
  document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>openForm(b.dataset.add));
  document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.edit.split(':'); openForm(k,id);});
  document.querySelectorAll('[data-dup]').forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.dup.split(':'); const r=state[k].find(x=>x.id===id); state[k].push({...r,id:uid(),nombre:(r.nombre||r.cliente||'Registro')+' copia',createdAt:new Date().toISOString()}); save(); render(); toast('Registro duplicado');});
  document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const [k,id]=b.dataset.del.split(':'); if(confirm('¿Eliminar este registro?')){state[k]=state[k].filter(x=>x.id!==id); save(); render(); toast('Registro eliminado');}});
  document.querySelectorAll('[data-exportcsv]').forEach(b=>b.onclick=()=>exportCSV(b.dataset.exportcsv));
  const search=document.getElementById('searchBox'); if(search) search.oninput=()=>{const q=search.value.toLowerCase(); const rows=state[current].filter(r=>JSON.stringify(r).toLowerCase().includes(q)); document.getElementById('listArea').innerHTML=tableHTML(current,rows); bindView();};
  document.getElementById('exportAllBtn')?.addEventListener('click', exportJSON);
  document.getElementById('importFile')?.addEventListener('change', importJSON);
  document.getElementById('clearBtn')?.addEventListener('click', clearAll);
}

function reports(){
  const sales = state.comisiones.reduce((s,r)=>s+Number(r.prima||0),0);
  const comm = state.comisiones.reduce((s,r)=>s+(Number(r.prima||0)*Number(r.porcentaje||0)/100),0);
  return `<div class="viewPad"><div class="toolbar"><button class="primary" onclick="window.print()">Imprimir / guardar PDF</button><button class="ghost" data-exportcsv="actividades">Exportar agenda</button></div>
  <section class="reportBox"><h2>Reporte ejecutivo SeguroAgente CRM</h2><p>Fecha: ${dateFmt(todayISO())}</p><div class="grid stats">${stat('Clientes',state.clientes.length,'👥')}${stat('Prospectos',state.prospectos.length,'🎯')}${stat('Pólizas',state.polizas.length,'🛡️')}${stat('Reclamos',state.reclamos.length,'🚨')}${stat('Prima vendida',money(sales),'💼')}${stat('Comisión estimada',money(comm),'💰')}</div><h3>Recomendaciones</h3><ul><li>Revisar cada mañana pólizas con vencimiento menor a 30 días.</li><li>Contactar prospectos de interés alto antes de 24 horas.</li><li>Registrar cada llamada o visita con próxima acción y fecha.</li><li>Mantener los reclamos con estado actualizado para mejorar servicio.</li></ul></section></div>`;
}
function knowledge(){
  const items=[['Seguro de vida','Protección económica para beneficiarios. En venta, enfoque en familia, deudas y continuidad financiera.'],['Seguro médico','Controlar red médica, deducibles, copagos, preexistencias y procesos de reembolso.'],['Seguro de vehículo','Explicar daños propios, robo, responsabilidad civil, asistencia vial y deducible.'],['Seguro empresarial','Evaluar incendio, robo, responsabilidad civil, equipo electrónico, transporte y lucro cesante.'],['Guion de seguimiento','Confirmar recepción de cotización, resolver dudas y dejar definida la próxima llamada.'],['Renovaciones','Contactar 60, 30, 15 y 7 días antes del vencimiento para evitar pérdida de cobertura.']];
  return `<div class="viewPad"><div class="knowledge">${items.map(([t,p])=>`<article><h3>${t}</h3><p>${p}</p></article>`).join('')}</div></div>`;
}
function backup(){
  return `<div class="viewPad"><section class="card"><h2>Respaldo de información</h2><p>Los datos se guardan localmente en este navegador. Exporta respaldos con frecuencia para no perder tu cartera.</p><div class="toolbar"><button class="primary" id="exportAllBtn">Exportar respaldo JSON</button><label class="ghost">Importar JSON<input id="importFile" type="file" accept="application/json" hidden></label><button class="danger" id="clearBtn">Limpiar datos</button></div><p><strong>Consejo:</strong> guarda el respaldo en Google Drive, OneDrive o una memoria externa.</p></section></div>`;
}
function exportJSON(){ const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}); download(blob,`SeguroAgente_respaldo_${todayISO()}.json`); }
function importJSON(e){ const file=e.target.files[0]; if(!file) return; const reader=new FileReader(); reader.onload=()=>{try{const data=JSON.parse(reader.result); Object.keys(schemas).forEach(k=>{ if(!Array.isArray(data[k])) data[k]=[]; }); state=data; save(); render(); toast('Respaldo importado');}catch{alert('Archivo JSON inválido');}}; reader.readAsText(file); }
function clearAll(){ if(confirm('Esto eliminará todos los datos guardados en este navegador. ¿Continuar?')){ const base={}; Object.keys(schemas).forEach(k=>base[k]=[]); state=base; save(); render(); toast('Datos eliminados'); } }
function exportCSV(key){ const rows=state[key]; if(!rows.length){toast('No hay datos para exportar');return;} const fields=[...new Set(rows.flatMap(r=>Object.keys(r)))]; const csv=[fields.join(','),...rows.map(r=>fields.map(f=>'"'+String(r[f]??'').replace(/"/g,'""')+'"').join(','))].join('\n'); download(new Blob([csv],{type:'text/csv;charset=utf-8'}),`${key}_${todayISO()}.csv`); }
function download(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000); }

init();
