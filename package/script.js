async function cadastrarProduto() {
  const produto = document.getElementById("produto").value.trim();
  const barras = document.getElementById("barras").value.trim();
  const fornecedor = document.getElementById("fornercedor").value.trim();
  const quantidade = document.getElementById("Quantidade").value.trim();
  const medida = document.getElementById("U.medida").value;
  const preco = document.getElementById("Preço").value.trim();
  const validade = document.getElementById("Validade").value;

  if (!produto || !quantidade || !preco) {
    alert("Preencha os campos obrigatórios: Produto, Quantidade e Preço!");
    return;
  }

  const novoProduto = {
    produto,
    barras,
    fornecedor,
    quantidade,
    medida,
    preco,
    validade
  };

  try {
    const resposta = await fetch("http://localhost:3000/produtos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoProduto)
    });

    const texto = await resposta.text();

    if (resposta.ok) {
      alert("✅ Produto cadastrado com sucesso!");
      limparCampos();
    } else {
      alert("❌ Erro ao cadastrar: " + texto);
    }

  } catch (erro) {
    console.error("Erro:", erro);
    alert("⚠️ Não foi possível conectar à API!");
  }
}

function limparCampos() {
  document.querySelectorAll("input").forEach(input => input.value = "");
  document.getElementById("U.medida").selectedIndex = 0;
}
