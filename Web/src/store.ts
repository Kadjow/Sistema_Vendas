import { useCallback, useEffect, useState } from "react";

import { products as baseProducts, seedSales, type Sale, type SaleItem } from "./data";

type State = {
  logged: boolean;
  online: boolean;
  cart: Record<number, number>;
  sales: Sale[];
  sold: Record<number, number>; // unidades vendidas por produto, para baixar o estoque
};

const KEY = "spark-demo-v1";
const initial: State = { logged: false, online: true, cart: {}, sales: seedSales, sold: {} };

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initial, ...(JSON.parse(raw) as Partial<State>) };
  } catch {
    /* armazenamento indisponível: segue em memória */
  }
  return initial;
}

export function useSpark() {
  const [state, setState] = useState<State>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignora */
    }
  }, [state]);

  const stock = useCallback((id: number) => {
    const p = baseProducts.find((x) => x.id === id);
    return Math.max(0, (p?.estoque ?? 0) - (state.sold[id] ?? 0) - (state.cart[id] ?? 0));
  }, [state.sold, state.cart]);

  const setQty = (id: number, qty: number) =>
    setState((s) => {
      const cart = { ...s.cart };
      if (qty <= 0) delete cart[id];
      else cart[id] = qty;
      return { ...s, cart };
    });

  const checkout = (clientId: number, desconto: number): Sale => {
    const itens: SaleItem[] = Object.entries(state.cart).map(([id, quantidade]) => {
      const p = baseProducts.find((x) => x.id === Number(id))!;
      return { productId: p.id, nome: p.nome, quantidade, preco: p.preco };
    });
    const sale: Sale = {
      id: Math.max(...state.sales.map((x) => x.id)) + 1,
      clientId,
      sellerId: 1,
      data: new Date().toISOString(),
      itens,
      desconto,
      offline: !state.online,
    };
    setState((s) => {
      const sold = { ...s.sold };
      for (const i of itens) sold[i.productId] = (sold[i.productId] ?? 0) + i.quantidade;
      return { ...s, cart: {}, sold, sales: [sale, ...s.sales] };
    });
    return sale;
  };

  const setOnline = (online: boolean) =>
    setState((s) => ({
      ...s,
      online,
      // ao voltar a conexão, as vendas guardadas no aparelho são enviadas
      sales: online ? s.sales.map((x) => ({ ...x, offline: false })) : s.sales,
    }));

  return {
    ...state,
    stock,
    setQty,
    checkout,
    setOnline,
    login: () => setState((s) => ({ ...s, logged: true })),
    logout: () => setState((s) => ({ ...s, logged: false, cart: {} })),
    reset: () => setState({ ...initial, logged: true }),
  };
}

export type Spark = ReturnType<typeof useSpark>;
