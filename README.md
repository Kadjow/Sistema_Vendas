# Sistema Vendas
# CRM de Vendas

> **Demo ao vivo:** [devdag.com.br/projetos/spark](https://devdag.com.br/projetos/spark) · versão web do app de vendas, recriada em React (pasta [`Web/`](Web/)), roda no navegador sem cadastro.

## Sobre o Projeto

Este é um CRM de vendas desenvolvido como um trabalho acadêmico. O sistema consiste em:

- 📱 **Aplicação Mobile (Flutter)** para emissão de vendas.
- 🖥️ **Aplicação Desktop (C#)** que simula um Power BI para controle de vendas e vendedores.
- 🔄 **Middleware (Python)** para gerenciar requisições e interações com o banco de dados Supabase.

---

## Tecnologias Utilizadas

- **Flutter** 📱: Aplicação mobile para emissão de vendas.
- **C#** 🖥️: Aplicação desktop para controle e análise de dados.
- **Python** 🐍: Middleware para comunicação entre aplicações e banco de dados.
- **Supabase** 🗄️: Banco de dados utilizado para armazenar informações.

---

## Funcionalidades

### 📊 Controle "Geral" (Desktop - C#)

- Processamento de dados (BI);
- Controle de produtos;
- Gestão de funcionários;
- Controle de clientes.

### 🛒 Emissão de Vendas (Mobile - Flutter)

- Emissão de vendas;
- Autenticação (login e senha);
- Interface amigável;
- Suporte ao funcionamento offline (salvar em documentos);
- Cadastro de novos clientes.

### 🔄 Middleware (Python)

- Gerenciamento de requisições;
- Tratamento de dados;
- Interação com o banco de dados (pegar e devolver informações);
- Segurança contra invasões.

---

## Desenvolvedores

- **Carlos Eduardo Menegassi** - 💻 Responsável pelo Desktop (C#).
- **Diogo Arthur Gulhak** - 📱 Responsável pelo Mobile (Flutter).
- **Saymon Carneiro de Bastiani** - 🐍 Responsável pelo Middleware (Python).

---

---

## Configuração local

O app mobile lê as variáveis de um arquivo `Flutter/.env`, que não é versionado. Copie o exemplo e preencha com os seus valores:

```bash
cp Flutter/.env.example Flutter/.env
```

Use apenas a chave `anon` do Supabase no app. A chave `service_role` nunca deve ir para o app nem para o repositório.

