const container = document.getElementById("productDetail");
const id = new URLSearchParams(location.search).get("id");
const money = n => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n);
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const categories = {tecnologia:"Tecnologia",beleza:"Beleza",moda:"Moda",casa:"Casa",outros:"Outros"};
function img(p) {
  const fallback = `<span class="product-emoji image-fallback">${esc(p.emoji || "🛍️")}</span>`;
  if (!p.imagem) return fallback;
  return `${fallback}<img src="${esc(p.imagem)}" alt="${esc(p.nome)}" onerror="this.remove();this.parentElement.classList.remove('has-image')">`;
}
fetch("data/produtos.json").then(r=>{if(!r.ok)throw Error();return r.json();}).then(items=>{
  const p=items.find(x=>String(x.id)===String(id));
  if(!p){container.innerHTML='<div class="detail-not-found"><h1>Produto não encontrado</h1><a class="detail-back" href="index.html">← Voltar às ofertas</a></div>';return;}
  const d=p.preco>0 && p.precoAnterior>p.preco ? Math.round((1-p.preco/p.precoAnterior)*100) : 0;
  const price=p.preco>0?`<strong class="detail-price">${money(p.preco)}</strong>${p.precoAnterior>p.preco?`<del class="detail-old-price">${money(p.precoAnterior)}</del>`:""}`:'<strong class="detail-price">Preço a confirmar</strong>';
  const validLink=typeof p.link==="string" && /^https?:\/\//i.test(p.link);
  container.innerHTML=`<a class="detail-back" href="index.html#ofertas">← Voltar às ofertas</a>
  <div class="detail-layout"><div class="detail-image ${p.imagem ? "has-image" : ""}">${d?`<span class="demo-label">${d}% OFF</span>`:""}${img(p)}</div>
  <div class="detail-copy"><span class="product-category">${esc(categories[p.categoria]||"Outros")}${p.loja?" · "+esc(p.loja):""}</span>
  <h1>${esc(p.nome)}</h1><p class="detail-description">${esc(p.descricao||"Consulte as informações e condições diretamente na loja parceira.")}</p>
  ${price}<p class="detail-store">${p.demonstracao?"Produto demonstrativo. Dados comerciais ainda não cadastrados.": "Confira preço, frete e disponibilidade na loja parceira."}</p>
  ${validLink?`<a class="detail-buy" href="${esc(p.link)}" target="_blank" rel="sponsored nofollow noopener">IR À LOJA PARCEIRA ↗</a>`:'<span class="detail-buy disabled">LINK DE COMPRA AINDA NÃO CONFIGURADO</span>'}
  <p class="detail-disclaimer">Alguns links podem ser de afiliados. O Radar de Ofertas poderá receber comissão por compras realizadas, sem custo adicional para você. Preços e condições podem mudar; confirme as informações na loja.</p></div></div>`;
  document.title=p.nome+" | Radar de Ofertas";
}).catch(()=>{container.innerHTML='<p>Não foi possível carregar o produto. Abra o projeto com Live Server.</p>';});
document.getElementById("year").textContent=new Date().getFullYear();