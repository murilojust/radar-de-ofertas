const container = document.getElementById("productDetail");

const id = new URLSearchParams(location.search).get("id");

const money = n =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(n);

const esc = s =>
  String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

const categories = {
  tecnologia: "Tecnologia",
  beleza: "Beleza",
  moda: "Moda",
  casa: "Casa",
  outros: "Outros"
};

function img(p) {
  const fallback = `
    <span class="product-emoji image-fallback">
      ${esc(p.emoji || "🛍️")}
    </span>
  `;

  if (!p.imagem) return fallback;

  return `
    ${fallback}
    <img
      src="${esc(p.imagem)}"
      alt="${esc(p.nome)}"
      onerror="this.remove();this.parentElement.classList.remove('has-image')"
    >
  `;
}

function renderPrice(p) {
  const preco = Number(p.preco);
  const anterior = Number(p.precoAnterior);

  const temPreco = Number.isFinite(preco) && preco > 0;

  const temDesconto =
    temPreco &&
    Number.isFinite(anterior) &&
    anterior > preco;

  const desconto = temDesconto
    ? Math.round((1 - preco / anterior) * 100)
    : 0;

  if (!temPreco) {
    return `
      <div class="detail-price-panel">
        <span class="price-label">Preço</span>
        <strong class="detail-price">Preço a confirmar</strong>
      </div>
    `;
  }

  return `
    <div class="detail-price-panel">

      <span class="price-label">PREÇO ATUAL</span>

      <strong class="detail-price">
        ${money(preco)}
      </strong>

      ${temDesconto ? `
        <div class="price-discount-row">
          <del class="detail-old-price">
            ${money(anterior)}
          </del>

          <span class="detail-discount">
            ${desconto}% OFF
          </span>
        </div>
      ` : ""}

      <span class="price-update-note">
        Confira as condições na loja parceira.
      </span>

    </div>
  `;
}

fetch("data/produtos.json")
  .then(r => {
    if (!r.ok) throw Error("Falha ao carregar catálogo.");
    return r.json();
  })
  .then(items => {

    const p = items.find(x => String(x.id) === String(id));

    if (!p) {
      container.innerHTML = `
        <div class="detail-not-found">
          <h1>Produto não encontrado</h1>
        </div>
      `;
      return;
    }

    const validLink =
      typeof p.link === "string" &&
      /^https?:\/\//i.test(p.link);

    const demonstracao = Boolean(p.demonstracao);

    container.innerHTML = `

      <div class="detail-layout">

        <div class="detail-image ${p.imagem ? "has-image" : ""}">
          ${img(p)}
        </div>

        <div class="detail-copy">

          ${renderPrice(p)}

          <span class="product-category">
            ${esc(categories[p.categoria] || "Outros")}
            ${p.loja ? " · " + esc(p.loja) : ""}
          </span>

          <h1>${esc(p.nome)}</h1>

          <p class="detail-description">
            ${esc(p.descricao || "Consulte as informações diretamente na loja parceira.")}
          </p>

          <p class="detail-store">
            ${demonstracao
              ? "Produto demonstrativo. Dados comerciais ainda não cadastrados."
              : "Consulte preço, frete e disponibilidade na loja parceira."
            }
          </p>

          ${validLink ? `
            <a
              class="detail-buy"
              href="${esc(p.link)}"
              target="_blank"
              rel="sponsored nofollow noopener"
            >
              IR À LOJA PARCEIRA ↗
            </a>
          ` : `
            <span class="detail-buy disabled">
              LINK DE COMPRA AINDA NÃO CONFIGURADO
            </span>
          `}

          <p class="detail-disclaimer">
            Alguns links podem ser de afiliados. O Radar de Ofertas
            poderá receber comissão por compras realizadas, sem custo
            adicional para você. Preços e condições podem mudar;
            confirme as informações na loja.
          </p>

        </div>

      </div>
    `;

    document.title = p.nome + " | Radar de Ofertas";

  })
  .catch(error => {
    console.error(error);

    container.innerHTML = `
      <p>Não foi possível carregar o produto.
      Verifique o catálogo ou abra o projeto com Live Server.</p>
    `;
  });

document.getElementById("year").textContent =
  new Date().getFullYear();