async function carregarProdutos() {
  try {
    const resposta = await fetch("http://localhost:3000/produtos");
    const produtos = await resposta.json();

    const tbody = document.querySelector("table tbody");
    tbody.innerHTML = ""; 

    produtos.forEach(prod => {
      const statusClass = prod.ativo ? "ativo" : "vencido";

      const valorTotal = prod.preco * prod.quantidade;

      tbody.innerHTML += `
        <tr>
          <td><span class="dot ${statusClass}"></span></td>
          <td>${prod.produto}</td>
          <td>${prod.fornecedor}</td>
          <td>R$${prod.preco}</td>
          <td>${prod.quantidade}</td>
          <td>${prod.medida}</td>
          <td>R$${valorTotal.toFixed(2)}</td>
          <td>${prod.validade}</td>
          <td>
            <button class="editar">✏️</button>
            <button class="ver">📄</button>
            <button class="excluir">❌</button>
          </td>
        </tr>
      `;
    });
  } catch (erro) {
    console.error("Erro ao carregar produtos:", erro);
    alert("Não foi possível carregar os produtos da API!");
  }
}

window.addEventListener("DOMContentLoaded", carregarProdutos);
