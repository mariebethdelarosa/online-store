export default function Cart({ items, onQty, onCheckout, busy }) {
  const total = items.reduce((s, i) => s + Number(i.price) * i.cartQuantity, 0);
  return (
    <aside>
      <h2>Cart</h2>
      {!items.length && <p>Your cart is empty.</p>}
      {items.map((i) => (
        <div className="line" key={i.id}>
          <span>{i.name}</span>
          <button aria-label="Less" onClick={() => onQty(i, -1)}>−</button>
          {i.cartQuantity}
          <button aria-label="More" onClick={() => onQty(i, 1)}>+</button>
        </div>
      ))}
      <p>Total: <strong>${total.toFixed(2)}</strong></p>
      <button onClick={onCheckout} disabled={busy || !items.length}>{busy ? 'Processing…' : 'Checkout'}</button>
    </aside>
  );
}
