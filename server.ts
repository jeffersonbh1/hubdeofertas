import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory Data Structures (Mock Database)
let users = [
  { id: 1, email: 'admin@bidhub.com', password: 'admin123', role: 'admin', active: true, created_at: new Date().toISOString() }
];

let profiles = [
  { id: 1, user_id: 1, name: 'Administrador BidHub', created_at: new Date().toISOString() }
];

let compradores = [
  { id: 1, nome_empresa: 'BidHub Matriz', cnpj: '00.000.000/0001-00', endereco: 'Rua Principal, 100', cidade: 'São Paulo', uf: 'SP', status: true, created_at: new Date().toISOString() }
];

let fornecedores = [
  { id: 1, nome_fornecedor: 'Fornecedor Exemplo', cnpj: '11.111.111/0001-11', email: 'contato@exemplo.com', endereco: 'Av. Industrial, 500', cidade: 'Curitiba', uf: 'PR', status: true, created_at: new Date().toISOString() }
];

let segmentos = [
  { id: 1, nome_segmento: 'Papelaria' },
  { id: 2, nome_segmento: 'Informática' },
  { id: 3, nome_segmento: 'Limpeza' },
  { id: 4, nome_segmento: 'Mobiliário' },
  { id: 5, nome_segmento: 'Serviços' }
];

let user_compradores = [
  { id: 1, user_id: 1, comprador_id: 1 }
];

let user_fornecedores = [];

let comprador_segmentos = [
  { id: 1, comprador_id: 1, segmento_id: 1 },
  { id: 2, comprador_id: 1, segmento_id: 2 }
];

let fornecedor_segmentos = [];

let produtos = [
  { id: 1, nome_produto: 'Papel A4', comprador_id: 1, observacao: 'Pacote com 500 folhas', unidade_medida_id: 1, status: true },
  { id: 2, nome_produto: 'Cadeira de Escritório', comprador_id: 1, observacao: 'Ergonômica', unidade_medida_id: 2, status: true }
];

let unidade_medida = [
  { id: 1, nome: 'Pacote', sigla: 'PCT' },
  { id: 2, nome: 'Unidade', sigla: 'UN' },
  { id: 3, nome: 'Caixa', sigla: 'CX' }
];

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "BidHub API is running (In-Memory Mode)" });
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  
  try {
    console.log(`Attempting login for: ${email}`);
    
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: "E-mail ou senha inválidos."
      });
    }

    if (!user.active) {
      return res.status(401).json({ 
        success: false, 
        message: "Este usuário está inativo. Entre em contato com o administrador." 
      });
    }

    const profile = profiles.find(p => p.user_id === user.id);
    const compradorLink = user_compradores.find(uc => uc.user_id === user.id);
    const fornecedorLink = user_fornecedores.find(uf => uf.user_id === user.id);

    const comprador = compradorLink ? compradores.find(c => c.id === compradorLink.comprador_id) : null;
    const fornecedor = fornecedorLink ? fornecedores.find(f => f.id === fornecedorLink.fornecedor_id) : null;

    const { password: _, ...userWithoutPassword } = user;
    res.json({ 
      success: true, 
      user: { 
        ...userWithoutPassword, 
        profile_name: profile?.name,
        comprador_id: compradorLink?.comprador_id,
        fornecedor_id: fornecedorLink?.fornecedor_id,
        empresa_name: comprador?.nome_empresa || fornecedor?.nome_fornecedor
      } 
    });
  } catch (err) {
    console.error("Internal error during login:", err);
    res.status(500).json({ success: false, message: "Erro interno no servidor." });
  }
});

app.put("/api/users/me", async (req, res) => {
  const { id, name, email, password, segmentIds } = req.body;
  
  try {
    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) return res.status(404).json({ success: false, message: "Usuário não encontrado." });

    if (email) users[userIndex].email = email;
    if (password) users[userIndex].password = password;

    const profileIndex = profiles.findIndex(p => p.user_id === id);
    if (profileIndex !== -1 && name) profiles[profileIndex].name = name;

    const user = users[userIndex];
    const profile = profiles[profileIndex];

    // Update segments if it's a buyer
    if (Array.isArray(segmentIds)) {
      let compradorLink = user_compradores.find(uc => uc.user_id === id);
      if (!compradorLink) {
        const newCompradorId = compradores.length + 1;
        compradores.push({
          id: newCompradorId,
          nome_empresa: 'Nova Empresa',
          cnpj: '',
          endereco: '',
          cidade: '',
          uf: '',
          status: true,
          created_at: new Date().toISOString()
        });
        compradorLink = { id: user_compradores.length + 1, user_id: id, comprador_id: newCompradorId };
        user_compradores.push(compradorLink);
      }

      // Delete existing segments
      comprador_segmentos = comprador_segmentos.filter(cs => cs.comprador_id !== compradorLink!.comprador_id);

      // Insert new segments
      if (segmentIds.length > 0) {
        segmentIds.forEach(sid => {
          comprador_segmentos.push({
            id: comprador_segmentos.length + 1,
            comprador_id: compradorLink!.comprador_id,
            segmento_id: sid
          });
        });
      }
    }

    const compradorLink = user_compradores.find(uc => uc.user_id === id);
    const comprador = compradorLink ? compradores.find(c => c.id === compradorLink.comprador_id) : null;

    const { password: _, ...userWithoutPassword } = user;
    res.json({ 
      success: true, 
      user: { 
        ...userWithoutPassword, 
        profile_name: profile?.name,
        empresa_name: comprador?.nome_empresa,
        comprador_id: compradorLink?.comprador_id
      } 
    });
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ success: false, message: "Erro ao atualizar dados." });
  }
});

app.get("/api/segments", async (req, res) => {
  res.json({ success: true, segments: segmentos });
});

app.get("/api/buyers", async (req, res) => {
  res.json({ success: true, buyers: compradores });
});

app.post("/api/buyers", async (req, res) => {
  const { nome_empresa, cnpj, endereco, cidade, uf, status, segmentIds } = req.body;
  try {
    const newBuyer = {
      id: compradores.length + 1,
      nome_empresa,
      cnpj,
      endereco,
      cidade,
      uf,
      status: status ?? true,
      created_at: new Date().toISOString()
    };
    compradores.push(newBuyer);

    if (Array.isArray(segmentIds) && segmentIds.length > 0) {
      segmentIds.forEach(sid => {
        comprador_segmentos.push({
          id: comprador_segmentos.length + 1,
          comprador_id: newBuyer.id,
          segmento_id: sid
        });
      });
    }

    res.json({ success: true, buyer: newBuyer });
  } catch (err) {
    res.status(500).json({ success: false, message: "Erro ao criar comprador." });
  }
});

app.put("/api/buyers/:id", async (req, res) => {
  const { id } = req.params;
  const { nome_empresa, cnpj, endereco, cidade, uf, status, segmentIds } = req.body;
  try {
    const index = compradores.findIndex(c => c.id === parseInt(id));
    if (index === -1) return res.status(404).json({ success: false, message: "Comprador não encontrado." });

    compradores[index] = { ...compradores[index], nome_empresa, cnpj, endereco, cidade, uf, status };

    if (Array.isArray(segmentIds)) {
      comprador_segmentos = comprador_segmentos.filter(cs => cs.comprador_id !== parseInt(id));
      segmentIds.forEach(sid => {
        comprador_segmentos.push({
          id: comprador_segmentos.length + 1,
          comprador_id: parseInt(id),
          segmento_id: sid
        });
      });
    }

    res.json({ success: true, buyer: compradores[index] });
  } catch (err) {
    res.status(500).json({ success: false, message: "Erro ao atualizar comprador." });
  }
});

app.get("/api/buyers/:id/segments", async (req, res) => {
  const { id } = req.params;
  const ids = comprador_segmentos.filter(cs => cs.comprador_id === parseInt(id)).map(cs => cs.segmento_id);
  res.json({ success: true, segmentIds: ids });
});

app.delete("/api/buyers/:id", async (req, res) => {
  const { id } = req.params;
  const index = compradores.findIndex(c => c.id === parseInt(id));
  if (index !== -1) compradores[index].status = false;
  res.json({ success: true, message: "Comprador excluído com sucesso." });
});

app.get("/api/admin/users", async (req, res) => {
  const data = users.map(u => {
    const profile = profiles.find(p => p.user_id === u.id);
    const compradorLink = user_compradores.find(uc => uc.user_id === u.id);
    const comprador = compradorLink ? compradores.find(c => c.id === compradorLink.comprador_id) : null;
    return {
      ...u,
      profile_name: profile?.name,
      empresa_name: comprador?.nome_empresa
    };
  });
  res.json({ success: true, users: data });
});

app.post("/api/admin/users", async (req, res) => {
  const { name, email, password, empresa_id, profile_id, segmentIds } = req.body;
  try {
    const newUser = {
      id: users.length + 1,
      email,
      password,
      role: profile_id === 1 ? 'admin' : 'buyer',
      active: true,
      created_at: new Date().toISOString()
    };
    users.push(newUser);

    profiles.push({
      id: profiles.length + 1,
      user_id: newUser.id,
      name,
      created_at: new Date().toISOString()
    });

    if (empresa_id) {
      user_compradores.push({
        id: user_compradores.length + 1,
        user_id: newUser.id,
        comprador_id: empresa_id
      });
    }

    res.json({ success: true, user: newUser });
  } catch (err) {
    res.status(500).json({ success: false, message: "Erro ao criar usuário." });
  }
});

app.get("/api/profiles", async (req, res) => {
  res.json({ success: true, profiles });
});

app.get("/api/users/:id/segments", async (req, res) => {
  const { id } = req.params;
  const compradorLink = user_compradores.find(uc => uc.user_id === parseInt(id));
  if (!compradorLink) return res.json({ success: true, segmentIds: [] });
  const ids = comprador_segmentos.filter(cs => cs.comprador_id === compradorLink.comprador_id).map(cs => cs.segmento_id);
  res.json({ success: true, segmentIds: ids });
});

app.get("/api/units-of-measure", async (req, res) => {
  res.json({ success: true, units: unidade_medida });
});

app.get("/api/products", async (req, res) => {
  const { comprador_id } = req.query;
  const data = produtos
    .filter(p => p.comprador_id === parseInt(comprador_id as string) && p.status)
    .map(p => {
      const unit = unidade_medida.find(u => u.id === p.unidade_medida_id);
      return {
        ...p,
        unidade_nome: unit?.nome,
        unidade_sigla: unit?.sigla
      };
    });
  res.json({ success: true, products: data });
});

app.post("/api/products", async (req, res) => {
  const { nome_produto, comprador_id, observacao, unidade_medida_id } = req.body;
  const newProduct = {
    id: produtos.length + 1,
    nome_produto,
    comprador_id,
    observacao,
    unidade_medida_id,
    status: true
  };
  produtos.push(newProduct);
  res.json({ success: true, product: newProduct });
});

app.put("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  const { nome_produto, observacao, status, unidade_medida_id } = req.body;
  const index = produtos.findIndex(p => p.id === parseInt(id));
  if (index !== -1) {
    produtos[index] = { ...produtos[index], nome_produto, observacao, status, unidade_medida_id };
    res.json({ success: true, product: produtos[index] });
  } else {
    res.status(404).json({ success: false, message: "Produto não encontrado." });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  const { id } = req.params;
  const index = produtos.findIndex(p => p.id === parseInt(id));
  if (index !== -1) produtos[index].status = false;
  res.json({ success: true, message: "Produto removido com sucesso." });
});

app.get("/api/suppliers", async (req, res) => {
  res.json({ success: true, suppliers: fornecedores });
});

app.post("/api/suppliers", async (req, res) => {
  const { nome_fornecedor, cnpj, email, endereco, cidade, uf, status, segmentIds } = req.body;
  const newSupplier = {
    id: fornecedores.length + 1,
    nome_fornecedor,
    cnpj,
    email,
    endereco,
    cidade,
    uf,
    status: status ?? true,
    created_at: new Date().toISOString()
  };
  fornecedores.push(newSupplier);

  if (Array.isArray(segmentIds)) {
    segmentIds.forEach(sid => {
      fornecedor_segmentos.push({
        id: fornecedor_segmentos.length + 1,
        fornecedor_id: newSupplier.id,
        segmento_id: sid
      });
    });
  }
  res.json({ success: true, supplier: newSupplier });
});

app.put("/api/suppliers/:id", async (req, res) => {
  const { id } = req.params;
  const { nome_fornecedor, cnpj, email, endereco, cidade, uf, status, segmentIds } = req.body;
  const index = fornecedores.findIndex(f => f.id === parseInt(id));
  if (index !== -1) {
    fornecedores[index] = { ...fornecedores[index], nome_fornecedor, cnpj, email, endereco, cidade, uf, status };
    if (Array.isArray(segmentIds)) {
      fornecedor_segmentos = fornecedor_segmentos.filter(fs => fs.fornecedor_id !== parseInt(id));
      segmentIds.forEach(sid => {
        fornecedor_segmentos.push({
          id: fornecedor_segmentos.length + 1,
          fornecedor_id: parseInt(id),
          segmento_id: sid
        });
      });
    }
    res.json({ success: true, supplier: fornecedores[index] });
  } else {
    res.status(404).json({ success: false, message: "Fornecedor não encontrado." });
  }
});

app.delete("/api/suppliers/:id", async (req, res) => {
  const { id } = req.params;
  const index = fornecedores.findIndex(f => f.id === parseInt(id));
  if (index !== -1) fornecedores[index].status = false;
  res.json({ success: true, message: "Fornecedor excluído com sucesso." });
});

app.get("/api/suppliers/:id/segments", async (req, res) => {
  const { id } = req.params;
  const ids = fornecedor_segmentos.filter(fs => fs.fornecedor_id === parseInt(id)).map(fs => fs.segmento_id);
  res.json({ success: true, segmentIds: ids });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
