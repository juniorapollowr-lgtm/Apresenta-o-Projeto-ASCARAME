async function cadastrarCliente() {
  const nome = document.getElementById("nome_cliente").value.trim();
  const cpfCnpj = document.getElementById("cpf_cnpj").value.trim();
  const email = document.getElementById("email").value.trim();
  const telefone = document.getElementById("telefone").value.trim();
  const endereco = document.getElementById("endereco").value.trim();
  const cidade = document.getElementById("cidade").value.trim();
  const estado = document.getElementById("estado").value.trim();
  const cep = document.getElementById("cep").value.trim();

  if (!nome || !cpfCnpj) {
    alert("Preencha os campos obrigatórios: Nome e CPF/CNPJ!");
    return;
  }

  const novoCliente = {
    nome_cliente: nome,
    cpf_cnpj: cpfCnpj,
    email,
    telefone,
    endereco,
    cidade,
    estado,
    cep
  };

  try {
    const resposta = await fetch("http://localhost:3000/clientes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoCliente)
    });

    const texto = await resposta.text();

    if (resposta.ok) {
      alert("✅ Cliente cadastrado com sucesso!");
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
}
