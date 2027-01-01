import { useCallback, useEffect, useState } from 'react';
import ProductList from './components/ProductList.jsx';
import Cart from './components/Cart.jsx';
import { IS_POS, TITLE, CHECKOUT_PATH } from './config.js';

const API = import.meta.env.VITE_API_URL;
const POLL = Number(import.meta.env.VITE_POLL_MS) || 2000;

async function request(path, method = 'GET', body) {
  const r = await fetch(API + path, { method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [isOnline, setIsOnline] = useState(true);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setProducts(await request('/api/products'));
      setIsOnline(IS_POS ? (await request('/api/status')).cloudOnline : true);
    } catch { setIsOnline(false); }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, POLL);
    return () => clearInterval(id);
  }, [load]);

  const changeQty = (p, step) => setCart((c) => {
    const have = c.find((i) => i.id === p.id)?.cartQuantity || 0;
    const stock = products.find((x) => x.id === p.id)?.quantity || 0;
    const next = step > 0 ? Math.min(have + step, stock) : have + step;
    if (next <= 0) return c.filter((i) => i.id !== p.id);
    return have ? c.map((i) => (i.id === p.id ? { ...i, cartQuantity: next } : i)) : [...c, { ...p, cartQuantity: next }];
  });

  const act = async (work, done) => {
    setBusy(true);
    try { await work(); setMessage(done); await load(); } catch (e) { setMessage(e.message); }
    setBusy(false);
  };
  const checkout = () => act(async () => { await request(CHECKOUT_PATH, 'POST', { cart }); setCart([]); }, 'Order placed.');
  const restock = (p) => {
    const amount = Number(window.prompt(`How many ${p.name} to add?`));
    if (amount) act(() => request('/api/restock', 'POST', { product_id: p.id, amount }), 'Stock added.');
  };
  const remove = (p) => window.confirm(`Delete ${p.name}?`) && act(() => request(`/api/products/${p.id}`, 'DELETE'), 'Product deleted.');

  return (
    <main>
      <h1>{TITLE}</h1>
      {!isOnline && <p className="warning" role="alert">{IS_POS ? '⚠️ WARNING: Cloud connection lost. Working in Offline Mode.' : 'Cannot reach the store. Retrying…'}</p>}
      <p role="status">{message}</p>
      <div className="layout">
        <ProductList products={products} onAdd={(p) => changeQty(p, 1)} onRestock={IS_POS ? null : restock} onDelete={IS_POS ? null : remove} />
        <Cart items={cart} onQty={changeQty} onCheckout={checkout} busy={busy} />
      </div>
    </main>
  );
}
