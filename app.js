// Configurações editáveis
const WHATSAPP_NUMBER = "555137225848"; // formato internacional sem + (BR country code 55)
const WHATSAPP_DISPLAY = "51 3722-5848";
const DELAY_TAX = 10.00; // adicional para tele no perímetro urbano
// Horário de funcionamento - editar conforme necessário
// Nota: dias: 1=Monday ... 7=Sunday
const SCHEDULE = [
  {days:[1,2,3,4], open: "10:00", close:"22:00"}, // seg-qui
  {days:[5,6,7], open: "10:00", close:"23:00"}  // sex-dom
];

// Menu inicial (exemplo) - editar ingredientes/preços conforme necessidade
const MENU = [
  {id: "xsalada", cat:"Lanches Tradicionais", name:"X-Salada", price:18.00, ingredients:["pão","maionese","alface","tomate","queijo","presunto","hambúrguer 90g"]},
  {id: "xbacon", cat:"Lanches Tradicionais", name:"X-Bacon", price:22.00, ingredients:["pão","maionese","bacon","queijo","hambúrguer 90g"]},
  {id: "porcao", cat:"Porções", name:"Porção de Batata", price:14.00, ingredients:["batata","sal","molho"]},
  {id: "coca", cat:"Bebidas", name:"Coca 350ml", price:6.00, ingredients:["refrigerante"]},
];

// --- não precisa alterar abaixo ---
const categories = [...new Set(MENU.map(i=>i.cat))];
const cart = [];

function formatMoney(v){ return v.toFixed(2).replace('.',','); }

function buildCategories(){
  const nav = document.getElementById('categories');
  categories.forEach((c,i)=>{
    const b = document.createElement('button');
    b.textContent = c;
    b.onclick = ()=>showCategory(c);
    if(i===0){ b.classList.add('active'); showCategory(c); }
    nav.appendChild(b);
  });
}

function showCategory(cat){
  document.querySelectorAll('#categories button').forEach(b=>b.classList.remove('active'));
  Array.from(document.querySelectorAll('#categories button')).find(b=>b.textContent===cat).classList.add('active');
  const menu = document.getElementById('menu'); menu.innerHTML='';
  MENU.filter(it=>it.cat===cat).forEach(it=>{
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `<h4>${it.name} — R$ ${formatMoney(it.price)}</h4>
      <div class="ingredients"><strong>Ingredientes:</strong> ${it.ingredients.join(', ')}</div>
      <div class="controls">
        <label>Qtd <input type="number" min="1" value="1" style="width:60px" id="q_${it.id}"/></label>
        <button data-id="${it.id}">Adicionar</button>
      </div>`;
    const btn = card.querySelector('button');
    btn.onclick = ()=>{
      const qty = parseInt(card.querySelector('input').value)||1;
      addToCart(it, qty);
    };
    menu.appendChild(card);
  });
}

function addToCart(item, qty){
  const entry = {
    uid: Date.now()+Math.random(),
    id: item.id,
    name: item.name,
    price: item.price,
    qty,
    removed: [],
    observation: ''
  };
  cart.push(entry);
  renderCart();
}

function renderCart(){
  const box = document.getElementById('items'); box.innerHTML='';
  cart.forEach(line=>{
    const div = document.createElement('div'); div.className='line';
    const menuItem = MENU.find(m=>m.id===line.id);
    div.innerHTML = `<strong>${line.qty}x ${line.name}</strong> — R$ ${formatMoney(line.price*line.qty)}<br>
      <div class="ingredients"><small>${menuItem.ingredients.join(', ')}</small></div>
      <div>
        <label>Remover ingredientes (selecione):</label><br>
        ${menuItem.ingredients.map((ing,idx)=>`<label style="font-size:13px"><input type="checkbox" data-uid="${line.uid}" data-ing="${ing}"/> ${ing}</label>`).join('<br>')}
      </div>
      <textarea class="observ" placeholder="Observações (ex: sem picles)" data-uid="${line.uid}">${line.observation||''}</textarea>
      <div style="text-align:right;margin-top:6px"><button data-del="${line.uid}">Remover item</button></div>`;
    box.appendChild(div);
  });

  // attach handlers
  document.querySelectorAll('input[type=checkbox]').forEach(cb=>cb.onchange = ev=>{
    const uid = ev.target.dataset.uid; const ing = ev.target.dataset.ing;
    const item = cart.find(c=>c.uid==uid);
    if(!item) return;
    if(ev.target.checked) item.removed.push(ing); else item.removed = item.removed.filter(x=>x!==ing);
    renderTotals();
  });
  document.querySelectorAll('.observ').forEach(t=>t.oninput = ev=>{
    const uid = ev.target.dataset.uid; const item = cart.find(c=>c.uid==uid);
    if(item) item.observation = ev.target.value;
  });
  document.querySelectorAll('button[data-del]').forEach(b=>b.onclick = ev=>{
    const uid = ev.target.getAttribute('data-del');
    const idx = cart.findIndex(c=>c.uid==uid);
    if(idx>-1){ cart.splice(idx,1); renderCart(); }
  });

  renderTotals();
  document.getElementById('printOption').style.display = cart.length>0 ? 'block' : 'none';
}

function renderTotals(){
  const subtotal = cart.reduce((s,it)=>s + it.price*it.qty,0);
  const fulfillment = document.querySelector('input[name=fulfillment]:checked').value;
  const taxa = fulfillment==='delivery' && subtotal>0 ? DELAY_TAX : 0;
  document.getElementById('subtotal').textContent = formatMoney(subtotal);
  document.getElementById('taxa').textContent = formatMoney(taxa);
  document.getElementById('total').textContent = formatMoney(subtotal + taxa);
}

document.getElementById('finalizar').onclick = ()=>{
  if(cart.length===0){ alert('Seu pedido está vazio.'); return; }
  if(!isOpen()){ alert('A lancheria está fora do horário de funcionamento. Não é possível enviar pedidos agora.'); return; }
  // montar mensagem
  const fulfillment = document.querySelector('input[name=fulfillment]:checked').value;
  const addr = document.getElementById('address').value || '';
  let msg = `📦 *Novo Pedido - Carlao Lanches*%0A%0A`;
  msg += `🍔 Itens:%0A`;
  cart.forEach((it,idx)=>{
    msg += `${it.qty}x ${it.name} - R$ ${formatMoney(it.price*it.qty)}%0A`;
    if(it.removed.length) msg += `- Sem: ${it.removed.join(', ')}%0A`;
    if(it.observation) msg += `- Obs: ${encodeURIComponent(it.observation)}%0A`;
  });
  msg += `%0A`;
  msg += `💳 Subtotal: R$ ${formatMoney(cart.reduce((s,it)=>s+it.price*it.qty,0))}%0A`;
  msg += `🚚 Forma: ${fulfillment.toUpperCase()}${fulfillment==='delivery' ? ' (+R$ '+formatMoney(DELAY_TAX)+')' : ''}%0A`;
  if(addr) msg += `🏠 Endereço: ${encodeURIComponent(addr)}%0A`;
  msg += `%0A`;
  msg += `🕒 Horário estimado conforme política da lancheria.%0A`;
  // show modal preview (human readable)
  const preview = `Novo Pedido - Carlao Lanches\n\n` + cart.map(it=>`${it.qty}x ${it.name} ${it.removed.length?'- Sem: '+it.removed.join(', '):''} ${it.observation?'- Obs: '+it.observation:''}`).join('\n') + `\n\nTotal: R$ ${formatMoney(cart.reduce((s,it)=>s+it.price*it.qty,0) + (fulfillment==='delivery'?DELAY_TAX:0))}\nForma: ${fulfillment.toUpperCase()}\n${addr?('Endereço: '+addr):''}`;
  document.getElementById('preview').textContent = preview;
  document.getElementById('modal').style.display='flex';

  // set confirm action
  document.getElementById('confirmSend').onclick = ()=>{
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`;
    window.open(url,'_blank');
  };
};

document.getElementById('closeModal').onclick = ()=>document.getElementById('modal').style.display='none';

// imprimir cupom (gera ticket.html com conteúdo do pedido em nova aba)
document.getElementById('imprimir').onclick = ()=>{
  if(cart.length===0){ alert('Pedido vazio.'); return; }
  const w = window.open('ticket.html','_blank');
  // comunicação via localStorage para facilitar (ticket.html lê "carlao_ticket")
  localStorage.setItem('carlao_ticket', JSON.stringify({cart, total: document.getElementById('total').textContent}));
  setTimeout(()=>{ w.location.reload(); }, 300);
};

// mostrar address input
document.querySelectorAll('input[name=fulfillment]').forEach(r=>r.onchange = ()=>{
  const val = document.querySelector('input[name=fulfillment]:checked').value;
  document.getElementById('addressBox').style.display = val==='delivery'? 'block':'none';
  renderTotals();
});

// horário de funcionamento: verifica se está aberto
function parseHM(hm){ const [hh,mm]=hm.split(':').map(Number); return {hh,mm}; }
function isOpen(){
  try{
    const now = new Date();
    const day = now.getDay(); // 0=Sun ... 6=Sat
    const dayNum = day===0?7:day; // make 1..7
    for(const s of SCHEDULE){
      if(s.days.includes(dayNum)){
        const open = parseHM(s.open); const close = parseHM(s.close);
        const cur = {hh: now.getHours(), mm: now.getMinutes()};
        const curMinutes = cur.hh*60 + cur.mm;
        const openMinutes = open.hh*60 + open.mm;
        const closeMinutes = close.hh*60 + close.mm;
        return curMinutes>=openMinutes && curMinutes<=closeMinutes;
      }
    }
    return false;
  }catch(e){ return true; }
}

function updateOpenStatus(){
  const status = document.getElementById('openStatus');
  if(isOpen()){ status.textContent = 'Aberto - Aceitando pedidos'; status.style.color='lightgreen' }
  else { status.textContent = 'Fechado - Não aceitamos pedidos agora'; status.style.color='orange' }
  // re-check every minute
  setTimeout(updateOpenStatus, 60000);
}

buildCategories(); updateOpenStatus();
