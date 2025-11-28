const API_BASE_URL = "http://localhost:3000";

let vendasOriginais = [];

document.addEventListener("DOMContentLoaded", () => {
  const filtroData = document.getElementById("filtro-data");
  const filtroTipo = document.getElementById("filtro-tipo");
  const filtroCondicao = document.getElementById("filtro-condicao");
  const filtroCliente = document.getElementById("filtro-cliente");
  const btnLimparFiltros = document.getElementById("btn-limpar-filtros");

  const tbodyVendas = document.getElementById("tbody-vendas");
  const spanResumoQtd = document.getElementById("resumo-qtd");
  const spanResumoTotal = document.getElementById("resumo-total");

  // Helper: número BR
  function formatarValor(num) {
    return Number(num || 0).toFixed(2).replace(".", ",");
  }

  // Carregar vendas da API
  async function carregarVendas() {
    try {
      const resp = await fetch(`${API_BASE_URL}/vendas`);
      if (!resp.ok) throw new Error("Falha ao buscar vendas");

      const dados = await resp.json();
      vendasOriginais = dados;

      aplicarFiltros(); // já renderiza com filtros "vazios" (tudo)
    } catch (err) {
      console.error("Erro ao carregar vendas:", err);
      alert("Erro ao carregar vendas. Verifique a API.");
    }
  }

  // Renderizar tabela a partir de uma lista filtrada
  function renderizarTabela(vendas) {
    tbodyVendas.innerHTML = "";

    if (!vendas.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 6;
      td.textContent = "Nenhuma venda encontrada com os filtros atuais.";
      td.style.textAlign = "center";
      td.style.padding = "12px";
      tr.appendChild(td);
      tbodyVendas.appendChild(tr);

      spanResumoQtd.textContent = "0";
      spanResumoTotal.textContent = "0,00";
      return;
    }

    let totalFiltrado = 0;

    vendas.forEach((v) => {
      const tr = document.createElement("tr");

      const tdId = document.createElement("td");
      tdId.textContent = v.id;

      const tdData = document.createElement("td");
      // v.data_venda vem como 'YYYY-MM-DD' – vamos dar uma formatada pra 'DD/MM/YYYY'
      if (v.data_venda) {
        const [ano, mes, dia] = v.data_venda.split("-");
        tdData.textContent = `${dia}/${mes}/${ano}`;
      } else {
        tdData.textContent = "-";
      }

      const tdCliente = document.createElement("td");
      tdCliente.textContent = v.nome_cliente || "-";

      const tdTipo = document.createElement("td");
      tdTipo.textContent = v.tipo_pagamento || "-";

      const tdCondicao = document.createElement("td");
      tdCondicao.textContent = v.condicao_pagamento || "-";

      const tdTotal = document.createElement("td");
      tdTotal.style.textAlign = "right";
      tdTotal.textContent = formatarValor(v.total_final);
      totalFiltrado += Number(v.total_final || 0);

      tr.appendChild(tdId);
      tr.appendChild(tdData);
      tr.appendChild(tdCliente);
      tr.appendChild(tdTipo);
      tr.appendChild(tdCondicao);
      tr.appendChild(tdTotal);

      tbodyVendas.appendChild(tr);
    });

    spanResumoQtd.textContent = String(vendas.length);
    spanResumoTotal.textContent = formatarValor(totalFiltrado);
  }

  // Aplica filtros em cima de vendasOriginais
  function aplicarFiltros() {
    const dataFiltro = filtroData.value; // 'YYYY-MM-DD'
    const tipoFiltro = filtroTipo.value;
    const condicaoFiltro = filtroCondicao.value;
    const clienteFiltro = filtroCliente.value.trim().toLowerCase();

    let filtradas = vendasOriginais.slice();

    // Filtro por data (dia)
    if (dataFiltro) {
      filtradas = filtradas.filter((v) => {
        return v.data_venda === dataFiltro;
      });
    }

    // Filtro por tipo de pagamento
    if (tipoFiltro) {
      filtradas = filtradas.filter((v) => {
        return (v.tipo_pagamento || "").toLowerCase() === tipoFiltro.toLowerCase();
      });
    }

    // Filtro por condição
    if (condicaoFiltro) {
      filtradas = filtradas.filter((v) => {
        return (v.condicao_pagamento || "").toLowerCase() === condicaoFiltro.toLowerCase();
      });
    }

    // Filtro por nome de cliente
    if (clienteFiltro) {
      filtradas = filtradas.filter((v) => {
        const nome = (v.nome_cliente || "").toLowerCase();
        return nome.includes(clienteFiltro);
      });
    }

    renderizarTabela(filtradas);
  }

  // Limpar filtros
  function limparFiltros() {
    filtroData.value = "";
    filtroTipo.value = "";
    filtroCondicao.value = "";
    filtroCliente.value = "";

    aplicarFiltros();
  }

  // Eventos
  filtroData.addEventListener("change", aplicarFiltros);
  filtroTipo.addEventListener("change", aplicarFiltros);
  filtroCondicao.addEventListener("change", aplicarFiltros);
  filtroCliente.addEventListener("input", aplicarFiltros);
  btnLimparFiltros.addEventListener("click", limparFiltros);

  // Chamada inicial
  carregarVendas();
});
