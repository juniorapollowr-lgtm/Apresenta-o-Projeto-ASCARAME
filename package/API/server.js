const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: "postgres", 
  host: "ascamare.crie8o4u243u.sa-east-1.rds.amazonaws.com",
  database: "Ascamare",
  password: "Ascamare123", 
  port: 5432,
  ssl: {
    require: true,
    rejectUnauthorized: false, 
  },
});

app.post("/produtos", async (req, res) => {
  const { produto, barras, fornecedor, quantidade, medida, preco, validade, ativo } = req.body;

  try {
    await pool.query(
      `INSERT INTO produtos 
        (produto, barras, fornecedor, quantidade, medida, preco, validade, ativo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [produto, barras, fornecedor, quantidade, medida, preco, validade, ativo ?? true]
    );
    res.status(201).send("Produto cadastrado com sucesso!");
  } catch (err) {
    console.error("Erro ao cadastrar produto:", err);
    res.status(500).send("Erro no servidor");
  }
});


app.get("/produtos", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM produtos ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar produtos:", err);
    res.status(500).send("Erro no servidor");
  }
});

app.post("/clientes", async (req, res) => {
  const { nome_cliente, cpf_cnpj, email, telefone, endereco, cidade, estado, cep } = req.body;

  try {
    await pool.query(
      `INSERT INTO clientes 
        (nome_cliente, cpf_cnpj, email, telefone, endereco, cidade, estado, cep)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [nome_cliente, cpf_cnpj, email, telefone, endereco, cidade, estado, cep]
    );
    res.status(201).send("Cliente cadastrado com sucesso!");
  } catch (err) {
    console.error("Erro ao cadastrar cliente:", err);
    res.status(500).send("Erro no servidor");
  }
});

app.get("/clientes", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM clientes ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar clientes:", err);
    res.status(500).send("Erro no servidor");
  }
});

app.post("/vendas", async (req, res) => {
  const {
    cliente_id,
    data_venda,         
    tipo_pagamento,       
    condicao_pagamento,    
    desconto_percentual,   
    observacoes,
    itens                  
  } = req.body;

  if (!cliente_id || !tipo_pagamento || !condicao_pagamento || !Array.isArray(itens) || itens.length === 0) {
    return res.status(400).json({
      erro: "Dados da venda incompletos. Informe cliente_id, tipo_pagamento, condicao_pagamento e pelo menos 1 item."
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let dataFinal = data_venda;
    if (!dataFinal) {
      const hoje = new Date();
      const ano = hoje.getFullYear();
      const mes = String(hoje.getMonth() + 1).padStart(2, "0");
      const dia = String(hoje.getDate()).padStart(2, "0");
      dataFinal = `${ano}-${mes}-${dia}`;
    }

    let totalBruto = 0;
    const itensCalculados = itens.map((item) => {
      const qtd = Number(item.quantidade || 0);
      const valor = Number(item.valor_unitario || 0);
      const subtotal = qtd * valor;
      totalBruto += subtotal;
      return {
        produto_id: item.produto_id,
        quantidade: qtd,
        valor_unitario: valor,
        subtotal,
      };
    });

    const descontoPct = Number(desconto_percentual || 0);
    const totalDesconto = totalBruto * (descontoPct / 100);
    const totalFinal = totalBruto - totalDesconto;

    const insertVendaQuery = `
      INSERT INTO vendas 
        (cliente_id, data_venda, tipo_pagamento, condicao_pagamento, 
         desconto_percentual, total_bruto, total_desconto, total_final, observacoes)
      VALUES 
        ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id;
    `;
    const vendaResult = await client.query(insertVendaQuery, [
      cliente_id,
      dataFinal,
      tipo_pagamento,
      condicao_pagamento,
      descontoPct,
      totalBruto,
      totalDesconto,
      totalFinal,
      observacoes || null,
    ]);

    const vendaId = vendaResult.rows[0].id;

    for (const item of itensCalculados) {
      const { produto_id, quantidade, valor_unitario, subtotal } = item;

      const estoqueRes = await client.query(
        "SELECT quantidade FROM produtos WHERE id = $1",
        [produto_id]
      );

      if (estoqueRes.rowCount === 0) {
        throw new Error(`Produto ${produto_id} não encontrado.`);
      }

      const estoqueAtual = Number(estoqueRes.rows[0].quantidade);
      if (estoqueAtual < quantidade) {
        throw new Error(`Estoque insuficiente para o produto ${produto_id}. Disponível: ${estoqueAtual}, solicitado: ${quantidade}.`);
      }

      await client.query(
        `INSERT INTO itens_venda 
           (venda_id, produto_id, quantidade, valor_unitario, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [vendaId, produto_id, quantidade, valor_unitario, subtotal]
      );

      await client.query(
        "UPDATE produtos SET quantidade = quantidade - $1 WHERE id = $2",
        [quantidade, produto_id]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      mensagem: "Venda registrada com sucesso!",
      venda_id: vendaId,
      total_bruto: totalBruto,
      total_final: totalFinal,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Erro ao registrar venda:", err);
    res.status(500).json({
      erro: "Erro ao registrar venda.",
      detalhe: err.message,
    });
  } finally {
    client.release();
  }
});

app.get("/vendas", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        v.id,
        v.data_venda,
        v.tipo_pagamento,
        v.condicao_pagamento,
        v.total_final,
        c.nome_cliente
      FROM vendas v
      JOIN clientes c ON c.id = v.cliente_id
      ORDER BY v.id DESC;
    `);

    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar vendas:", err);
    res.status(500).send("Erro no servidor");
  }
});

app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});
