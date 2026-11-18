const grid = document.getElementById("productGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const categoryNav = document.getElementById("categoryNav");
const menuToggle = document.getElementById("menuToggle");

let produtos = [];
let categoriaAtual = "todos";
let termoAtual = "";

const nomesCategoria = {
  tecnologia: "Tecnologia", beleza: "Beleza", moda: "Moda",
  casa: "Casa", outros: "Outros"
};

function escapar(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));
}
function moeda(valor) {
  return new Intl.NumberFormat("pt-BR", {style:"currency", currency:"BRL"}).format(valor);
}
function desconto(p) {
  if (!(p.preco > 0) || !(p.precoAnterior > p.preco)) return 0;
  return Math.round((1 - p.preco / p.precoAnterior) * 100);
}
function imagemHTML(p, detalhe=false) {
  const fallback = `<span class="product-emoji image-fallback" aria-hidden="true">${escapar(p.emoji || "🛍️")}</span>`;
  if (!p.imagem) return fallback;
  const src = escapar(p.imagem);
  return `${fallback}<img src="${src}" alt="${escapar(p.nome)}" loading="lazy" onerror="this.remove();this.parentElement.classList.remove('has-image')">`;
}
function criarCard(p) {
  const categoria = nomesCategoria[p.categoria] || "Outros";
  const d = desconto(p);
  const preco = Number.isFinite(p.preco) && p.preco > 0
    ? `<strong>${moeda(p.preco)}</strong>${p.precoAnterior > p.preco ? `<del>${moeda(p.precoAnterior)}</del>` : ""}`
    : `<span class="price-placeholder">Preço a confirmar</span>`;
  const etiqueta = p.demonstracao ? "EXEMPLO" : (d ? `${d}% OFF` : categoria.toUpperCase());
  return `<article class="product-card">
    <a class="product-image product-image-link ${p.imagem ? "has-image" : ""}" href="produto.html?id=${encodeURIComponent(p.id)}" aria-label="Ver ${escapar(p.nome)}">
      <span class="demo-label">${etiqueta}</span>${imagemHTML(p)}
    </a>
    <div class="product-info">
      <span class="product-category">${categoria}${p.loja ? " · " + escapar(p.loja) : ""}</span>
      <h3><a href="produto.html?id=${encodeURIComponent(p.id)}">${escapar(p.nome)}</a></h3>
      <div class="price-placeholder">${preco}</div>
      <a class="product-link" href="produto.html?id=${encodeURIComponent(p.id)}">VER DETALHES →</a>
    </div>
  </article>`;
}
function renderizarProdutos() {
  let lista = produtos.filter(p => {
    const texto = `${p.nome} ${p.descricao || ""} ${p.loja || ""} ${nomesCategoria[p.categoria] || ""}`.toLocaleLowerCase("pt-BR");
    return texto.includes(termoAtual) && (categoriaAtual === "todos" || p.categoria === categoriaAtual);
  });
  const ordem = sortSelect.value;
  if (ordem === "price-asc") lista.sort((a,b) => (a.preco ?? Infinity) - (b.preco ?? Infinity));
  if (ordem === "price-desc") lista.sort((a,b) => (b.preco ?? -Infinity) - (a.preco ?? -Infinity));
  if (ordem === "discount") lista.sort((a,b) => desconto(b) - desconto(a));
  if (ordem === "featured") lista.sort((a,b) => Number(b.destaque) - Number(a.destaque));
  grid.innerHTML = lista.map(criarCard).join("");
  emptyState.hidden = lista.length !== 0;
}
function selecionarCategoria(categoria) {
  categoriaAtual = categoria;
  document.querySelectorAll("[data-category]").forEach(el => {
    el.classList.toggle("active", el.matches("a") && el.dataset.category === categoria);
    el.classList.toggle("selected", el.matches("button") && el.dataset.category === categoria);
  });
  renderizarProdutos();
}
document.getElementById("searchForm").addEventListener("submit", e => {
  e.preventDefault(); termoAtual = searchInput.value.trim().toLocaleLowerCase("pt-BR");
  renderizarProdutos(); document.getElementById("ofertas").scrollIntoView({behavior:"smooth"});
});
searchInput.addEventListener("input", () => {termoAtual = searchInput.value.trim().toLocaleLowerCase("pt-BR");renderizarProdutos();});
sortSelect.addEventListener("change", renderizarProdutos);
document.querySelectorAll("[data-category]").forEach(el => el.addEventListener("click", e => {
  e.preventDefault(); selecionarCategoria(el.dataset.category);
  if (categoryNav.classList.contains("open")) {categoryNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");}
}));
menuToggle.addEventListener("click", () => {
  const open = categoryNav.classList.toggle("open"); menuToggle.setAttribute("aria-expanded", String(open));
});
document.getElementById("year").textContent = new Date().getFullYear();

fetch("data/produtos.json")
  .then(r => {if(!r.ok) throw new Error("Falha ao carregar catálogo"); return r.json();})
  .then(data => {produtos = data; renderizarProdutos();})
  .catch(() => {grid.innerHTML = '<p class="empty-state">Não foi possível carregar o catálogo. Abra o projeto com Live Server.</p>';});
