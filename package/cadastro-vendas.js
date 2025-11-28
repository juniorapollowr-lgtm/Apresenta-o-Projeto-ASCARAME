const API_BASE_URL = "http://localhost:3000";

let clientesOriginais = [];
let produtosOriginais = [];
let itensVenda = []; 
document.addEventListener("DOMContentLoaded", () => {
  const selectCliente = document.getElementById("cliente-venda");
  const inputBuscaCliente = document.getElementById("busca-cliente");

  const selectProduto = document.getElementById("produto-venda");
  const inputBuscaProduto = document.getElementById("busca-produto");

  const inputDataVenda = document.getElementById("data-venda");
  const inputEstoqueAtual = document.getElementById("estoque-atual");
  const inputValorUnitario = document.getElementById("valor-unitario");
  const inputQuantidade = document.getElementById("quantidade-produto");
  const inputSubtotalItem = document.getElementById("subtotal-item");

  const inputDescontoVenda = document.getElementById("desconto-venda");
  const spanTotalBruto = document.getElementById("total-bruto");
  const spanTotalDesconto = document.getElementById("total-desconto");
  const spanTotalFinal = document.getElementById("total-final");

  const tbodyItens = document.getElementById("tbody-itens-venda");
  const btnAdicionarItem = document.getElementById("btn-adicionar-item");
  const btnSalvarVenda = document.getElementById("btn-salvar-venda");
  const btnCancelarVenda = document.getElementById("btn-cancelar-venda");

  const selectTipoPagamento = document.getElementById("tipo-pagamento");
  const selectCondicaoPagamento = document.getElementById("condicao-pagamento");
  const textareaObs = document.getElementById("obs-venda");

  if (inputDataVenda) {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    inputDataVenda.value = `${ano}-${mes}-${dia}`;
  }

  function parseNumeroBR(valor) {
    if (typeof valor === "number") return valor;
    if (!valor) return 0;
    return Number(String(valor).replace(",", "."));
  }


  async function carregarClientes() {
    try {
      const resp = await fetch(`${API_BASE_URL}/clientes`);
      if (!resp.ok) throw new Error("Falha ao buscar clientes");

      const dados = await resp.json();
      clientesOriginais = dados; 

      preencherSelectClientes(dados);
    } catch (err) {
      console.error("Erro ao carregar clientes:", err);
      alert("Erro ao carregar clientes. Verifique a API.");
    }
  }

  function preencherSelectClientes(clientes) {
    selectCliente.innerHTML = `<option value="">Selecione um cliente</option>`;

    clientes.forEach((cli) => {
      const option = document.createElement("option");
      option.value = cli.id;
      option.textContent = `${cli.id} - ${cli.nome_cliente}`;
      selectCliente.appendChild(option);
    });
  }

  function filtrarClientes(termo) {
    const busca = termo.toLowerCase().trim();

    if (!busca) {
      preencherSelectClientes(clientesOriginais);
      return;
    }

    const filtrados = clientesOriginais.filter((cli) => {
      const idStr = String(cli.id ?? "").toLowerCase();
      const nomeStr = String(cli.nome_cliente ?? "").toLowerCase();
      return idStr.includes(busca) || nomeStr.includes(busca);
    });

    preencherSelectClientes(filtrados);
  }

  async function carregarProdutos() {
    try {
      const resp = await fetch(`${API_BASE_URL}/produtos`);
      if (!resp.ok) throw new Error("Falha ao buscar produtos");

      const dados = await resp.json();
      produtosOriginais = dados;

      preencherSelectProdutos(dados);
    } catch (err) {
      console.error("Erro ao carregar produtos:", err);
      alert("Erro ao carregar produtos. Verifique a API.");
    }
  }

  function preencherSelectProdutos(produtos) {
    selectProduto.innerHTML = `<option value="">Selecione um produto</option>`;

    produtos.forEach((prod) => {
      const option = document.createElement("option");
      option.value = prod.id; 
      option.textContent = `${prod.id} - ${prod.produto}`;
      selectProduto.appendChild(option);
    });
  }

  function filtrarProdutos(termo) {
    const busca = termo.toLowerCase().trim();

    if (!busca) {
      preencherSelectProdutos(produtosOriginais);
      return;
    }

    const filtrados = produtosOriginais.filter((prod) => {
      const idStr = String(prod.id ?? "").toLowerCase();
      const nomeStr = String(prod.produto ?? "").toLowerCase();
      return idStr.includes(busca) || nomeStr.includes(busca);
    });

    preencherSelectProdutos(filtrados);
  }

  function atualizarInfoProdutoSelecionado() {
    const idSelecionado = Number(selectProduto.value);
    if (!idSelecionado) {
      inputEstoqueAtual.value = "-";
      inputValorUnitario.value = "";
      inputSubtotalItem.value = "0,00";
      return;
    }

    const produto = produtosOriginais.find((p) => p.id === idSelecionado);
    if (!produto) {
      inputEstoqueAtual.value = "-";
      inputValorUnitario.value = "";
      inputSubtotalItem.value = "0,00";
      return;
    }

    inputEstoqueAtual.value = produto.quantidade ?? "-";
    inputValorUnitario.value = produto.preco ?? 0;

    calcularSubtotal();
  }

  function calcularSubtotal() {
    const qtd = parseNumeroBR(inputQuantidade.value || 0);
    const valor = parseNumeroBR(inputValorUnitario.value || 0);
    const subtotal = qtd * valor;
    inputSubtotalItem.value = subtotal.toFixed(2).replace(".", ",");
  }

  function atualizarTotaisVenda() {
    let totalBruto = 0;
    itensVenda.forEach((item) => {
      totalBruto += item.subtotal;
    });

    const descontoPct = parseNumeroBR(inputDescontoVenda.value || 0);
    const totalDesconto = totalBruto * (descontoPct / 100);
    const totalFinal = totalBruto - totalDesconto;

    spanTotalBruto.textContent = totalBruto.toFixed(2).replace(".", ",");
    spanTotalDesconto.textContent = `${descontoPct}%`;
    spanTotalFinal.textContent = totalFinal.toFixed(2).replace(".", ",");
  }

  function renderizarTabelaItens() {
    tbodyItens.innerHTML = "";

    itensVenda.forEach((item, index) => {
      const tr = document.createElement("tr");

      const tdProduto = document.createElement("td");
      tdProduto.textContent = `${item.produto_id} - ${item.produto_nome}`;

      const tdQtd = document.createElement("td");
      tdQtd.textContent = item.quantidade;

      const tdValorUnit = document.createElement("td");
      tdValorUnit.textContent = item.valor_unitario.toFixed(2).replace(".", ",");

      const tdSubtotal = document.createElement("td");
      tdSubtotal.textContent = item.subtotal.toFixed(2).replace(".", ",");

      const tdAcoes = document.createElement("td");
      const btnRemover = document.createElement("button");
      btnRemover.textContent = "Remover";
      btnRemover.style.background = "#ef4444";
      btnRemover.style.color = "#fff";
      btnRemover.style.borderRadius = "999px";
      btnRemover.style.padding = "4px 10px";
      btnRemover.style.fontSize = "0.8rem";
      btnRemover.style.cursor = "pointer";

      btnRemover.addEventListener("click", () => {
        itensVenda.splice(index, 1);
        renderizarTabelaItens();
        atualizarTotaisVenda();
      });

      tdAcoes.appendChild(btnRemover);

      tr.appendChild(tdProduto);
      tr.appendChild(tdQtd);
      tr.appendChild(tdValorUnit);
      tr.appendChild(tdSubtotal);
      tr.appendChild(tdAcoes);

      tbodyItens.appendChild(tr);
    });

    atualizarTotaisVenda();
  }

  function adicionarItemVenda() {
    const produtoId = Number(selectProduto.value);
    if (!produtoId) {
      alert("Selecione um produto.");
      return;
    }

    const produto = produtosOriginais.find((p) => p.id === produtoId);
    if (!produto) {
      alert("Produto não encontrado.");
      return;
    }

    const quantidade = parseNumeroBR(inputQuantidade.value || 0);
    const valorUnitario = parseNumeroBR(inputValorUnitario.value || 0);
    const estoqueAtual = parseNumeroBR(inputEstoqueAtual.value || 0);

    if (quantidade <= 0) {
      alert("Informe uma quantidade maior que zero.");
      return;
    }

    if (valorUnitario <= 0) {
      alert("Informe um valor unitário válido.");
      return;
    }

    if (estoqueAtual < quantidade) {
      alert(`Estoque insuficiente. Disponível: ${estoqueAtual}.`);
      return;
    }

    const subtotal = quantidade * valorUnitario;

    itensVenda.push({
      produto_id: produtoId,
      produto_nome: produto.produto,
      quantidade,
      valor_unitario: valorUnitario,
      subtotal,
    });

    renderizarTabelaItens();

    selectProduto.value = "";
    inputBuscaProduto.value = "";
    inputEstoqueAtual.value = "-";
    inputValorUnitario.value = "";
    inputQuantidade.value = 1;
    inputSubtotalItem.value = "0,00";
  }

  function limparFormularioVenda() {
    selectCliente.value = "";
    inputBuscaCliente.value = "";
    inputDataVenda.value = inputDataVenda.value;
    selectTipoPagamento.value = "";
    selectCondicaoPagamento.value = "";
    inputDescontoVenda.value = 0;
    textareaObs.value = "";

    itensVenda = [];
    renderizarTabelaItens();
  }

  async function finalizarVenda() {
    const clienteId = Number(selectCliente.value);
    const dataVenda = inputDataVenda.value;
    const tipoPagamento = selectTipoPagamento.value;
    const condicaoPagamento = selectCondicaoPagamento.value;
    const descontoPercentual = parseNumeroBR(inputDescontoVenda.value || 0);
    const observacoes = textareaObs.value || "";

    if (!clienteId) {
      alert("Selecione um cliente.");
      return;
    }

    if (!tipoPagamento) {
      alert("Selecione o tipo de pagamento.");
      return;
    }

    if (!condicaoPagamento) {
      alert("Selecione a condição de pagamento.");
      return;
    }

    if (!itensVenda.length) {
      alert("Adicione pelo menos um item na venda.");
      return;
    }

    const payload = {
      cliente_id: clienteId,
      data_venda: dataVenda || null,
      tipo_pagamento: tipoPagamento,
      condicao_pagamento: condicaoPagamento,
      desconto_percentual: descontoPercentual,
      observacoes,
      itens: itensVenda.map((item) => ({
        produto_id: item.produto_id,
        quantidade: item.quantidade,
        valor_unitario: item.valor_unitario,
      })),
    };

    try {
      const resp = await fetch(`${API_BASE_URL}/vendas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await resp.json();

      if (!resp.ok) {
        console.error("Erro ao salvar venda:", data);
        alert(`Erro ao salvar venda: ${data.detalhe || data.erro || "erro desconhecido"}`);
        return;
      }

      alert(`Venda registrada com sucesso! Nº: ${data.venda_id}`);
      limparFormularioVenda();
    } catch (err) {
      console.error("Erro na requisição de venda:", err);
      alert("Erro ao enviar venda para a API.");
    }
  }

  inputBuscaCliente.addEventListener("input", (e) => {
    filtrarClientes(e.target.value);
  });

  inputBuscaProduto.addEventListener("input", (e) => {
    filtrarProdutos(e.target.value);
  });

  selectProduto.addEventListener("change", atualizarInfoProdutoSelecionado);

  inputQuantidade.addEventListener("input", calcularSubtotal);
  inputValorUnitario.addEventListener("input", calcularSubtotal);

  btnAdicionarItem.addEventListener("click", adicionarItemVenda);

  btnSalvarVenda.addEventListener("click", finalizarVenda);

  btnCancelarVenda.addEventListener("click", () => {
    if (confirm("Deseja realmente cancelar a venda atual?")) {
      limparFormularioVenda();
    }
  });

  inputDescontoVenda.addEventListener("input", atualizarTotaisVenda);

  carregarClientes();
  carregarProdutos();
});
