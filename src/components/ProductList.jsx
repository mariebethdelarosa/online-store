export default function ProductList({ products, onAdd, onRestock, onDelete }) {
  if (!products.length) return <p>No products to show yet.</p>;
  return (
    <ul className="products">
      {products.map((p) => (
        <li key={p.id}>
          <div><h2>{p.name}</h2><p>{p.category}</p></div>
          <strong>${Number(p.price).toFixed(2)}</strong>
          <span>Stock: {p.quantity}</span>
          <button onClick={() => onAdd(p)} disabled={p.quantity < 1}>Add to cart</button>
          {onRestock && <button className="quiet" onClick={() => onRestock(p)}>Restock</button>}
          {onDelete && <button className="quiet" onClick={() => onDelete(p)}>Delete</button>}
        </li>
      ))}
    </ul>
  );
}
