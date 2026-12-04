const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ADM=()=>localStorage.getItem('adm')||'';
async function api(path,opt={}){const r=await fetch(path,{...opt,headers:{'content-type':'application/json','x-admin':ADM(),...(opt.headers||{})}});if(!r.ok){const e=new Error('http '+r.status);e.status=r.status;throw e}return r.json()}
const fd=t=>t?new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—';
function login(msg){
 $('#view').innerHTML=`<section class="wrap"><h1 style="font-size:clamp(40px,10vw,90px)">Propostas</h1><p class="mut">${esc(msg||'Digite a senha para entrar.')}</p><div class="apv"><input id="pw" type="password" placeholder="Senha" autocomplete="current-password"><button class="btn" id="go">Entrar</button></div></section>`;
 const go=()=>{localStorage.setItem('adm',$('#pw').value);home()};
 $('#go').onclick=go;$('#pw').onkeydown=e=>{if(e.key=='Enter')go()};
}
async function home(){try{const r=await api('/api/proposals?list=1');draw(r.rows)}catch(e){login(e.status==401?'Senha incorreta.':'Não consegui conectar. Tente de novo.')}}
function line(r){
 const ap=r.approved?`<span class="st">Aprovada por ${esc(r.approved.nome)} em ${fd(r.approved.t)}</span>`:'';
 const stt=r.tpl?'<span class="st">Modelo</span>':(r.pub?`<span class="st">Publicada</span><span class="st">${r.views} aberturas${r.lastView?', última '+fd(r.lastView):''}</span>`:'<span class="st">Rascunho</span>');
 return `<div class="prow"><div><b>${esc(r.cliente||'Sem nome')}</b><div class="mut" style="font-size:14px;margin-top:4px">${esc(r.evento||'')} ${stt}${ap}</div></div><div class="acts">
 <a class="btn" href="/admin?id=${r.id}">${r.tpl?'Editar modelo':'Abrir'}</a>
 ${r.pub?`<button class="btn ghost" data-cp="${r.id}" style="color:var(--fg);border-color:var(--line)">Copiar link</button>`:''}
 <button class="btn ghost" data-dup="${r.id}" style="color:var(--fg);border-color:var(--line)">${r.tpl?'Usar modelo':'Duplicar'}</button>
 <button class="btn ghost" data-tpl="${r.id}" data-on="${r.tpl?0:1}" style="color:var(--fg);border-color:var(--line)">${r.tpl?'Tirar de modelos':'Salvar como modelo'}</button>
 <button class="btn ghost" data-del="${r.id}" style="color:var(--fg);border-color:var(--line)">Excluir</button></div></div>`}
function draw(rows){
 const a=rows.filter(r=>!r.tpl),t=rows.filter(r=>r.tpl);
 $('#view').innerHTML=`<section class="wrap"><h1 style="font-size:clamp(40px,10vw,90px)">Propostas</h1><div class="acts"><button class="btn" id="new">Nova proposta</button><button class="btn ghost" id="out" style="color:var(--fg);border-color:var(--line)">Sair</button></div>
 <h2 style="margin-top:36px">Em andamento</h2>${a.map(line).join('')||'<p class="mut">Nenhuma proposta ainda.</p>'}
 ${t.length?`<h2 style="margin-top:36px">Modelos</h2>${t.map(line).join('')}`:''}</section>`;
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 try{
 if(b.id=='new'){const r=await api('/api/proposals',{method:'POST',body:JSON.stringify({state:{}})});location.href='/admin?id='+r.id}
 else if(b.id=='out'){localStorage.removeItem('adm');login()}
 else if(b.dataset.dup){const r=await api('/api/proposals?action=duplicate&id='+b.dataset.dup,{method:'POST',body:'{}'});location.href='/admin?id='+r.id}
 else if(b.dataset.tpl){await api('/api/proposals?action=template&id='+b.dataset.tpl+'&tpl='+b.dataset.on,{method:'POST',body:'{}'});home()}
 else if(b.dataset.cp){await navigator.clipboard.writeText(location.origin+'/p/'+b.dataset.cp);b.textContent='Copiado'}
 else if(b.dataset.del){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Toque de novo para excluir';setTimeout(()=>{b.dataset.arm='';b.textContent='Excluir'},3500)}else{await api('/api/proposals?id='+b.dataset.del,{method:'DELETE'});home()}}
 }catch(x){alert('Não foi possível concluir. '+(x.status==401?'Entre de novo.':'Tente novamente.'))}
});
home();
