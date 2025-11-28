document.addEventListener("DOMContentLoaded", () => {
    listarClientes();
});

async function listarClientes() {
    try {
        const resposta = await fetch("http://localhost:3000/clientes");
        if (!resposta.ok) throw new Error("Erro ao buscar clientes");

        const clientes = await resposta.json();
        const tbody = document.getElementById("clientes-tbody");

        tbody.innerHTML = ""; // limpa a tabela antes de inserir

        clientes.forEach(cliente => {
            const tr = document.createElement("tr");

            tr.innerHTML = `
                <td>${cliente.id}</td>
                <td>${cliente.nome_cliente}</td>
                <td>${cliente.cpf_cnpj}</td>
                <td>${cliente.email || ""}</td>
                <td>${cliente.telefone || ""}</td>
                <td>${cliente.endereco || ""}</td>
                <td>${cliente.cidade || ""}</td>
                <td>${cliente.estado || ""}</td>
                <td>${cliente.cep || ""}</td>
            `;

            tbody.appendChild(tr);
        });

    } catch (erro) {
        console.error("Erro:", erro);
        alert("Não foi possível carregar os clientes!");
    }
}
