# Spark · demonstração web

Versão web do app de vendas do Spark, recriada a partir do código em Flutter (`../Flutter`) para rodar no navegador, sem backend.

- Mesmas telas e fluxos: entrar, catálogo, carrinho, escolha do cliente, emissão da venda, minhas vendas com filtros, detalhe, dashboard e perfil.
- Dados de exemplo; nada fala com o Supabase. Tudo fica no `localStorage` de quem testa.
- Modo sem internet simulado no Perfil: a venda fica no aparelho e é "enviada" quando a conexão volta.

Publicada em [devdag.com.br/projetos/spark](https://devdag.com.br/projetos/spark).

```bash
npm ci
npm run dev                              # desenvolvimento
npx vite build --base=/demos/spark/      # build usado no site
```
