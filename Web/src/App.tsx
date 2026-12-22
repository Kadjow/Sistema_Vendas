import { useEffect, useMemo, useState, type ReactNode } from "react";

import { brl, clients, products, sellers, subtotal, total, type Sale } from "./data";
import { Icon } from "./icons";
import { useSpark, type Spark } from "./store";

const logo = `${import.meta.env.BASE_URL}spark_logo.jpg`;

type Route =
  | { name: "welcome" }
  | { name: "catalog" }
  | { name: "cart" }
  | { name: "sales" }
  | { name: "sale"; id: number }
  | { name: "dashboard" }
  | { name: "profile" };

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).replace(",", " –");

export default function App() {
  const app = useSpark();
  const [splash, setSplash] = useState(true);
  const [stack, setStack] = useState<Route[]>([{ name: "welcome" }]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setSplash(false), 1100);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const go = (r: Route) => setStack((s) => [...s, r]);
  const back = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const home = () => setStack([{ name: "welcome" }]);
  const route = stack[stack.length - 1];

  let screen: ReactNode;
  if (splash) screen = <Splash />;
  else if (!app.logged) screen = <Login onLogin={app.login} />;
  else {
    const nav = { go, back, home, toast: setToast };
    switch (route.name) {
      case "welcome":
        screen = <Welcome app={app} nav={nav} />;
        break;
      case "catalog":
        screen = <Catalog app={app} nav={nav} />;
        break;
      case "cart":
        screen = <Cart app={app} nav={nav} />;
        break;
      case "sales":
        screen = <Sales app={app} nav={nav} />;
        break;
      case "sale":
        screen = <SaleDetail app={app} nav={nav} id={route.id} />;
        break;
      case "dashboard":
        screen = <Dashboard app={app} nav={nav} />;
        break;
      case "profile":
        screen = <Profile app={app} nav={nav} onLogout={() => { app.logout(); home(); }} />;
        break;
    }
  }

  return (
    <div className="device">
      {screen}
      {toast ? (
        <div className="toast" role="status">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

type Nav = { go: (r: Route) => void; back: () => void; home: () => void; toast: (m: string) => void };
type ScreenProps = { app: Spark; nav: Nav };

function Splash() {
  return (
    <div className="splash">
      <img src={logo} alt="Spark" />
      <span className="spinner" aria-label="Carregando" />
    </div>
  );
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("demo@spark.app");
  const [senha, setSenha] = useState("demonstracao");
  const [show, setShow] = useState(false);
  const [lembrar, setLembrar] = useState(true);
  return (
    <form
      className="login"
      onSubmit={(e) => {
        e.preventDefault();
        onLogin();
      }}
    >
      <img className="login-logo" src={logo} alt="Spark" />
      <p className="demo-pill">Demonstração · os dados ficam só neste aparelho</p>
      <label className="field-label" htmlFor="email">Email</label>
      <div className="field">
        <Icon name="mail" size={20} />
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Digite seu email" />
      </div>
      <label className="field-label" htmlFor="senha">Senha</label>
      <div className="field">
        <Icon name="lock" size={20} />
        <input id="senha" type={show ? "text" : "password"} value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Digite sua senha" />
        <button type="button" className="link" onClick={() => setShow((v) => !v)}>
          {show ? "Ocultar" : "Ver"}
        </button>
      </div>
      <div className="row between">
        <label className="check">
          <input type="checkbox" checked={lembrar} onChange={(e) => setLembrar(e.target.checked)} /> Lembrar de mim
        </label>
        <span className="link">Esqueceu a senha?</span>
      </div>
      <button className="btn primary block" type="submit">Entrar</button>
      <p className="center muted small">Ou com</p>
      <button className="btn outline block" type="button" onClick={onLogin}>
        <span className="g">G</span> Google
      </button>
    </form>
  );
}

function AppBar({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="appbar">
      {onBack ? (
        <button className="icon-btn" onClick={onBack} aria-label="Voltar">
          <Icon name="back" />
        </button>
      ) : null}
      <h1>{title}</h1>
      <div className="appbar-right">{right}</div>
    </header>
  );
}

function CartButton({ app, nav }: ScreenProps) {
  const count = Object.values(app.cart).reduce((a, b) => a + b, 0);
  return (
    <button className="icon-btn" onClick={() => nav.go({ name: "cart" })} aria-label={`Carrinho, ${count} itens`}>
      <Icon name="cart" />
      {count > 0 ? <span className="badge">{count}</span> : null}
    </button>
  );
}

function NetBanner({ app }: { app: Spark }) {
  const pending = app.sales.filter((s) => s.offline).length;
  if (app.online && pending === 0) return null;
  return (
    <div className="net">
      <Icon name="wifiOff" size={16} /> Sem internet. {pending ? `${pending} venda(s) guardada(s) no aparelho.` : "As vendas ficam guardadas no aparelho."}
    </div>
  );
}

function Welcome({ app, nav }: ScreenProps) {
  const [drawer, setDrawer] = useState(false);
  const mine = app.sales.filter((s) => s.sellerId === 1);
  const hoje = mine.filter((s) => new Date(s.data).toDateString() === new Date().toDateString());
  const items: [string, Parameters<typeof Icon>[0]["name"], Route][] = [
    ["Desenvolvimento", "chart", { name: "dashboard" }],
    ["Catálogo", "bag", { name: "catalog" }],
    ["Minhas Vendas", "receipt", { name: "sales" }],
    ["Perfil", "person", { name: "profile" }],
  ];
  return (
    <div className="screen">
      <header className="appbar">
        <button className="icon-btn" onClick={() => setDrawer(true)} aria-label="Abrir menu">
          <Icon name="menu" />
        </button>
        <h1>Bem-vindo!</h1>
        <div className="appbar-right">
          <button className="avatar sm" onClick={() => nav.go({ name: "profile" })} aria-label="Perfil">V</button>
        </div>
      </header>
      <NetBanner app={app} />
      <main className="content">
        <p className="muted">Olá,</p>
        <h2 className="hello">Vendedor demo</h2>
        <div className="stats">
          <div className="stat">
            <span>Vendas hoje</span>
            <strong>{hoje.length}</strong>
          </div>
          <div className="stat">
            <span>Total hoje</span>
            <strong>{brl(hoje.reduce((a, s) => a + total(s), 0))}</strong>
          </div>
        </div>
        <button className="btn primary block big" onClick={() => nav.go({ name: "catalog" })}>
          <Icon name="plus" size={20} /> Nova venda
        </button>
        <div className="grid">
          {items.map(([label, icon, r]) => (
            <button key={label} className="tile" onClick={() => nav.go(r)}>
              <Icon name={icon} />
              {label}
            </button>
          ))}
        </div>
        <button className="hint" onClick={() => setDrawer(true)}>
          <Icon name="back" size={16} /> Arraste para abrir o menu
        </button>
      </main>
      {drawer ? (
        <div className="scrim" onClick={() => setDrawer(false)}>
          <nav className="drawer" onClick={(e) => e.stopPropagation()} aria-label="Menu">
            <div className="drawer-head">
              <span className="avatar">V</span>
              <strong>Vendedor demo</strong>
              <span>demo@spark.app</span>
            </div>
            {items.map(([label, icon, r]) => (
              <button key={label} className="drawer-item" onClick={() => { setDrawer(false); nav.go(r); }}>
                <Icon name={icon} /> {label}
              </button>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}

function Catalog({ app, nav }: ScreenProps) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Todos");
  const cats = ["Todos", ...new Set(products.map((p) => p.categoria))];
  const list = products.filter((p) => (cat === "Todos" || p.categoria === cat) && p.nome.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="screen">
      <AppBar title="Catálogo" onBack={nav.back} right={<CartButton app={app} nav={nav} />} />
      <NetBanner app={app} />
      <div className="toolbar">
        <input className="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar produto" aria-label="Buscar produto" />
        <div className="chips">
          {cats.map((c) => (
            <button key={c} className={c === cat ? "chip on" : "chip"} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <main className="content list">
        {list.length === 0 ? <p className="center muted">Nenhum produto encontrado.</p> : null}
        {list.map((p) => {
          const inCart = app.cart[p.id] ?? 0;
          const left = app.stock(p.id);
          return (
            <div className="card product" key={p.id}>
              <div className="thumb">{p.nome.charAt(0)}</div>
              <div className="grow">
                <strong>{p.nome}</strong>
                <span className="price">{brl(p.preco)}</span>
                <span className="muted small">{left} em estoque</span>
              </div>
              {inCart ? (
                <Stepper value={inCart} max={inCart + left} onChange={(v) => app.setQty(p.id, v)} />
              ) : (
                <button
                  className="icon-btn primary"
                  disabled={left === 0}
                  onClick={() => {
                    app.setQty(p.id, 1);
                    nav.toast(`${p.nome} no carrinho`);
                  }}
                  aria-label={`Adicionar ${p.nome}`}
                >
                  <Icon name="cart" size={20} />
                </button>
              )}
            </div>
          );
        })}
      </main>
    </div>
  );
}

function Stepper({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="stepper">
      <button onClick={() => onChange(value - 1)} aria-label="Menos um">
        <Icon name={value === 1 ? "trash" : "minus"} size={16} />
      </button>
      <span>{value}</span>
      <button onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Mais um">
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}

function Cart({ app, nav }: ScreenProps) {
  const [clientId, setClientId] = useState<number | "">("");
  const [desconto, setDesconto] = useState(0);
  const lines = Object.entries(app.cart).map(([id, q]) => ({ p: products.find((x) => x.id === Number(id))!, q }));
  const sub = lines.reduce((a, l) => a + l.p.preco * l.q, 0);
  const tot = sub * (1 - desconto / 100);
  return (
    <div className="screen">
      <AppBar title="Carrinho" onBack={nav.back} />
      <NetBanner app={app} />
      {lines.length === 0 ? (
        <main className="content empty">
          <Icon name="cart" size={48} />
          <p>Carrinho vazio</p>
          <button className="btn outline" onClick={() => nav.go({ name: "catalog" })}>Ver catálogo</button>
        </main>
      ) : (
        <>
          <main className="content list">
            {lines.map(({ p, q }) => (
              <div className="card product" key={p.id}>
                <div className="grow">
                  <strong>{p.nome}</strong>
                  <span className="muted small">{brl(p.preco)} cada · {brl(p.preco * q)}</span>
                </div>
                <Stepper value={q} max={q + app.stock(p.id)} onChange={(v) => app.setQty(p.id, v)} />
              </div>
            ))}
            <label className="field-label" htmlFor="cliente">Cliente</label>
            <select id="cliente" className="select" value={clientId} onChange={(e) => setClientId(e.target.value ? Number(e.target.value) : "")}>
              <option value="">Selecione um cliente</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} · {c.cidade}
                </option>
              ))}
            </select>
            <label className="field-label" htmlFor="desc">Desconto</label>
            <div className="chips">
              {[0, 5, 10].map((d) => (
                <button key={d} id={d === 0 ? "desc" : undefined} className={d === desconto ? "chip on" : "chip"} onClick={() => setDesconto(d)}>
                  {d}%
                </button>
              ))}
            </div>
          </main>
          <footer className="checkout">
            <div className="row between">
              <span>Total:</span>
              <strong className="total">{brl(tot)}</strong>
            </div>
            <button
              className="btn primary block"
              onClick={() => {
                if (!clientId) {
                  nav.toast("Selecione um cliente.");
                  return;
                }
                const sale = app.checkout(clientId, desconto);
                nav.toast(app.online ? "Venda emitida com sucesso!" : "Sem internet: venda guardada no aparelho.");
                nav.home();
                nav.go({ name: "sale", id: sale.id });
              }}
            >
              Finalizar Venda
            </button>
          </footer>
        </>
      )}
    </div>
  );
}

function Sales({ app, nav }: ScreenProps) {
  const [open, setOpen] = useState(false);
  const [client, setClient] = useState<number | "">("");
  const [min, setMin] = useState("");
  const [recent, setRecent] = useState(false);
  const list = useMemo(() => {
    const limit = Date.now() - 5 * 864e5;
    return app.sales
      .filter((s) => s.sellerId === 1)
      .filter((s) => !client || s.clientId === client)
      .filter((s) => !min || total(s) >= Number(min))
      .filter((s) => !recent || new Date(s.data).getTime() >= limit)
      .sort((a, b) => b.data.localeCompare(a.data));
  }, [app.sales, client, min, recent]);
  return (
    <div className="screen">
      <AppBar
        title="Minhas Vendas"
        onBack={nav.back}
        right={
          <button className="icon-btn" onClick={() => setOpen((v) => !v)} aria-label="Filtrar Vendas" aria-expanded={open}>
            <Icon name="filter" />
          </button>
        }
      />
      <NetBanner app={app} />
      {open ? (
        <div className="filters">
          <select className="select" value={client} onChange={(e) => setClient(e.target.value ? Number(e.target.value) : "")} aria-label="Cliente">
            <option value="">Todos</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
          <input className="search" inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value.replace(/[^\d.]/g, ""))} placeholder="Valor mínimo (R$)" aria-label="Valor mínimo (R$)" />
          <label className="check">
            <input type="checkbox" checked={recent} onChange={(e) => setRecent(e.target.checked)} /> Últimos 5 dias
          </label>
          <button className="link" onClick={() => { setClient(""); setMin(""); setRecent(false); }}>Limpar</button>
        </div>
      ) : null}
      <main className="content list">
        {list.length === 0 ? <p className="center muted">Nenhuma venda com esses filtros.</p> : null}
        {list.map((s) => (
          <button className="card sale" key={s.id} onClick={() => nav.go({ name: "sale", id: s.id })}>
            <div className="grow">
              <strong>Venda #{s.id}</strong>
              <span className="muted small">{clients.find((c) => c.id === s.clientId)?.nome} · {fmtDate(s.data)}</span>
            </div>
            <div className="right">
              <strong>{brl(total(s))}</strong>
              {s.offline ? <span className="tag warn">no aparelho</span> : <span className="tag ok">enviada</span>}
            </div>
          </button>
        ))}
      </main>
    </div>
  );
}

function SaleDetail({ app, nav, id }: ScreenProps & { id: number }) {
  const s = app.sales.find((x) => x.id === id) as Sale | undefined;
  if (!s) return null;
  return (
    <div className="screen">
      <AppBar title="Detalhe da Venda" onBack={nav.back} />
      <NetBanner app={app} />
      <main className="content list">
        <div className="card col">
          <strong className="big-title">Venda #{s.id}</strong>
          <span>Cliente: {clients.find((c) => c.id === s.clientId)?.nome}</span>
          <span>Vendedor: {sellers.find((x) => x.id === s.sellerId)?.nome}</span>
          <span>Data: {fmtDate(s.data)}</span>
          {s.desconto ? <span>Desconto: {s.desconto}%</span> : null}
          <span className={s.offline ? "tag warn self" : "tag ok self"}>
            <Icon name={s.offline ? "wifiOff" : "cloud"} size={14} /> {s.offline ? "Guardada no aparelho, envia quando voltar a internet" : "Enviada para o servidor"}
          </span>
        </div>
        <h3 className="section">Itens da Venda</h3>
        {s.itens.map((it) => (
          <div className="card col" key={it.productId}>
            <strong>{it.nome}</strong>
            <span className="muted small">Quantidade: {it.quantidade}</span>
            <span className="muted small">Subtotal: {brl(it.preco * it.quantidade)}</span>
          </div>
        ))}
        <div className="card row between">
          <span>Total</span>
          <strong className="total">{brl(total(s))}</strong>
        </div>
        {s.desconto ? <p className="muted small center">Sem desconto seria {brl(subtotal(s))}</p> : null}
      </main>
    </div>
  );
}

function Dashboard({ app, nav }: ScreenProps) {
  const [seller, setSeller] = useState<number | "">("");
  const list = app.sales.filter((s) => !seller || s.sellerId === seller);
  const sum = list.reduce((a, s) => a + total(s), 0);
  const byClient = new Map<number, number>();
  for (const s of list) byClient.set(s.clientId, (byClient.get(s.clientId) ?? 0) + total(s));
  const best = [...byClient.entries()].sort((a, b) => b[1] - a[1])[0];
  const all = app.sales.reduce((a, s) => a + total(s), 0) || 1;
  const share = sellers.map((v) => ({ v, value: app.sales.filter((s) => s.sellerId === v.id).reduce((a, s) => a + total(s), 0) }));
  return (
    <div className="screen">
      <AppBar title="Dashboard de Vendas" onBack={nav.back} />
      <main className="content list">
        <select className="select" value={seller} onChange={(e) => setSeller(e.target.value ? Number(e.target.value) : "")} aria-label="Filtrar Vendedor">
          <option value="">Todos os vendedores</option>
          {sellers.map((v) => (
            <option key={v.id} value={v.id}>{v.nome}</option>
          ))}
        </select>
        <div className="stats">
          <div className="stat">
            <span>Total de Vendas</span>
            <strong>{brl(sum)}</strong>
            <em>{list.length} vendas</em>
          </div>
          <div className="stat">
            <span>Melhor Cliente</span>
            <strong className="small-strong">{best ? clients.find((c) => c.id === best[0])?.nome : "—"}</strong>
            <em>{best ? brl(best[1]) : ""}</em>
          </div>
        </div>
        <h3 className="section">Participação por Vendedor</h3>
        <div className="card col">
          {share.map(({ v, value }) => {
            const pct = (value / all) * 100;
            return (
              <div className="bar-row" key={v.id}>
                <div className="row between small">
                  <span>{v.nome}</span>
                  <span>{pct.toFixed(1)}%</span>
                </div>
                <div className="bar">
                  <span style={{ width: `${pct}%` }} className={seller && seller !== v.id ? "dim" : ""} />
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function Profile({ app, nav, onLogout }: ScreenProps & { onLogout: () => void }) {
  return (
    <div className="screen">
      <AppBar title="Perfil" onBack={nav.back} />
      <main className="content list">
        <div className="profile">
          <span className="avatar lg">V</span>
          <strong>Vendedor demo</strong>
          <span className="muted">demo@spark.app</span>
        </div>
        <h3 className="section">Configurações</h3>
        <div className="card row between">
          <span className="row gap">
            <Icon name={app.online ? "wifi" : "wifiOff"} size={20} /> Conectado à internet
          </span>
          <button
            role="switch"
            aria-checked={app.online}
            aria-label="Conectado à internet"
            className={app.online ? "switch on" : "switch"}
            onClick={() => {
              const next = !app.online;
              const pending = app.sales.filter((s) => s.offline).length;
              app.setOnline(next);
              nav.toast(next ? (pending ? `${pending} venda(s) enviada(s) para o servidor.` : "Conectado.") : "Modo sem internet: as vendas ficam no aparelho.");
            }}
          />
        </div>
        <p className="muted small">Desligue para testar a venda sem internet: ela fica guardada e é enviada quando a conexão voltar.</p>
        <button className="card row gap" onClick={() => { app.reset(); nav.toast("Dados de exemplo restaurados."); }}>
          <Icon name="refresh" size={20} /> Restaurar dados de exemplo
        </button>
        <button className="card row gap danger" onClick={onLogout}>
          <Icon name="logout" size={20} /> Sair
        </button>
      </main>
    </div>
  );
}
