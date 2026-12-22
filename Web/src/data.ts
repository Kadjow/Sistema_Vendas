// Dados de exemplo da demonstração. No app real eles vêm do Supabase pela API em Python.

export type Product = { id: number; nome: string; preco: number; estoque: number; categoria: string };
export type Client = { id: number; nome: string; cidade: string };
export type Seller = { id: number; nome: string; email: string };
export type SaleItem = { productId: number; nome: string; quantidade: number; preco: number };
export type Sale = {
  id: number;
  clientId: number;
  sellerId: number;
  data: string;
  itens: SaleItem[];
  desconto: number;
  offline?: boolean;
};

export const products: Product[] = [
  { id: 1, nome: "Café especial 500 g", preco: 42.9, estoque: 38, categoria: "Mercearia" },
  { id: 2, nome: "Filtro de papel 103", preco: 8.5, estoque: 120, categoria: "Acessórios" },
  { id: 3, nome: "Garrafa térmica 1 L", preco: 89.9, estoque: 14, categoria: "Utilidades" },
  { id: 4, nome: "Caneca de cerâmica", preco: 34.0, estoque: 52, categoria: "Utilidades" },
  { id: 5, nome: "Moedor manual", preco: 159.0, estoque: 7, categoria: "Acessórios" },
  { id: 6, nome: "Chocolate 70% 100 g", preco: 15.9, estoque: 64, categoria: "Mercearia" },
  { id: 7, nome: "Prensa francesa 600 ml", preco: 119.0, estoque: 11, categoria: "Acessórios" },
  { id: 8, nome: "Açúcar demerara 1 kg", preco: 9.8, estoque: 90, categoria: "Mercearia" },
];

export const clients: Client[] = [
  { id: 1, nome: "Mercado Bom Preço", cidade: "Cascavel" },
  { id: 2, nome: "Padaria Pão Quente", cidade: "Toledo" },
  { id: 3, nome: "Empório da Esquina", cidade: "Cascavel" },
  { id: 4, nome: "Cafeteria Grão Fino", cidade: "Foz do Iguaçu" },
  { id: 5, nome: "Loja Casa & Cia", cidade: "Marechal C. Rondon" },
];

export const sellers: Seller[] = [
  { id: 1, nome: "Você (demo)", email: "demo@spark.app" },
  { id: 2, nome: "Ana Souza", email: "ana@spark.app" },
  { id: 3, nome: "Bruno Lima", email: "bruno@spark.app" },
];

const daysAgo = (d: number, h = 10) => {
  const date = new Date();
  date.setDate(date.getDate() - d);
  date.setHours(h, 15, 0, 0);
  return date.toISOString();
};

const item = (id: number, quantidade: number): SaleItem => {
  const p = products.find((x) => x.id === id)!;
  return { productId: id, nome: p.nome, quantidade, preco: p.preco };
};

export const seedSales: Sale[] = [
  { id: 1001, clientId: 1, sellerId: 1, data: daysAgo(9), itens: [item(1, 6), item(2, 10)], desconto: 0 },
  { id: 1002, clientId: 4, sellerId: 2, data: daysAgo(7, 14), itens: [item(5, 2), item(7, 2)], desconto: 5 },
  { id: 1003, clientId: 2, sellerId: 1, data: daysAgo(4, 9), itens: [item(8, 12), item(6, 8)], desconto: 0 },
  { id: 1004, clientId: 3, sellerId: 3, data: daysAgo(3, 16), itens: [item(4, 6), item(3, 2)], desconto: 0 },
  { id: 1005, clientId: 4, sellerId: 1, data: daysAgo(1, 11), itens: [item(1, 10), item(4, 4)], desconto: 10 },
  { id: 1006, clientId: 5, sellerId: 2, data: daysAgo(0, 8), itens: [item(3, 3), item(2, 6)], desconto: 0 },
];

export const subtotal = (s: Sale) => s.itens.reduce((acc, i) => acc + i.preco * i.quantidade, 0);
export const total = (s: Sale) => subtotal(s) * (1 - s.desconto / 100);
export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
