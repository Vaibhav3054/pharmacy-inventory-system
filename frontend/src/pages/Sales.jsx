import { useState, useEffect } from 'react';
import { getMedicines, createSale } from '../api';

function Invoice({ sale, onClose }) {
  const handlePrint = () => window.print();

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '680px', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontFamily: 'Syne', fontWeight: 700, margin: 0 }}>Invoice Generated</h3>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn-primary" onClick={handlePrint}>🖨 Print Bill</button>
            <button className="btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>

        {/* Invoice */}
        <div id="print-invoice" style={{
          background: 'white',
          color: '#111',
          padding: '2rem',
          borderRadius: '8px',
          fontFamily: 'DM Sans, sans-serif'
        }}>
          {/* Shop Header */}
          <div style={{ textAlign: 'center', borderBottom: '2px solid #22c55e', paddingBottom: '1rem', marginBottom: '1rem' }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.75rem', color: '#16a34a' }}>
              MediStore
            </div>
            <div style={{ fontSize: '0.8rem', color: '#666' }}>Medical Shop & Pharmacy</div>
            <div style={{ fontSize: '0.75rem', color: '#888' }}>123 Health Street, Bhopal, MP • Ph: +91 98765 43210</div>
          </div>

          {/* Bill Info */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem', fontSize: '0.85rem' }}>
            <div>
              <div style={{ color: '#888', marginBottom: '0.2rem', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Bill Number</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: '#16a34a' }}>{sale.billNumber}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#888', marginBottom: '0.2rem', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date & Time</div>
              <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.8rem' }}>
                {new Date(sale.createdAt || Date.now()).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {/* Items Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1rem' }}>
            <thead>
              <tr style={{ background: '#f0fdf4' }}>
                <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', fontSize: '0.75rem', color: '#374151', border: '1px solid #d1fae5', fontWeight: 700 }}>Medicine</th>
                <th style={{ padding: '0.6rem 0.75rem', textAlign: 'center', fontSize: '0.75rem', color: '#374151', border: '1px solid #d1fae5', fontWeight: 700 }}>Qty</th>
                <th style={{ padding: '0.6rem 0.75rem', textAlign: 'right', fontSize: '0.75rem', color: '#374151', border: '1px solid #d1fae5', fontWeight: 700 }}>Unit Price</th>
                <th style={{ padding: '0.6rem 0.75rem', textAlign: 'right', fontSize: '0.75rem', color: '#374151', border: '1px solid #d1fae5', fontWeight: 700 }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((item, i) => (
                <tr key={i} style={{ background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                  <td style={{ padding: '0.6rem 0.75rem', border: '1px solid #e5e7eb', fontSize: '0.85rem' }}>{item.medicineName}</td>
                  <td style={{ padding: '0.6rem 0.75rem', border: '1px solid #e5e7eb', textAlign: 'center', fontSize: '0.85rem' }}>{item.quantity}</td>
                  <td style={{ padding: '0.6rem 0.75rem', border: '1px solid #e5e7eb', textAlign: 'right', fontSize: '0.85rem' }}>₹{item.price.toFixed(2)}</td>
                  <td style={{ padding: '0.6rem 0.75rem', border: '1px solid #e5e7eb', textAlign: 'right', fontWeight: 600, fontSize: '0.85rem' }}>₹{item.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Total */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ minWidth: '220px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: '#16a34a', color: 'white', borderRadius: '6px', fontWeight: 700, fontSize: '1rem' }}>
                <span>TOTAL</span>
                <span>₹{sale.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{ textAlign: 'center', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px dashed #d1fae5', fontSize: '0.75rem', color: '#9ca3af' }}>
            Thank you for shopping at MediStore • Get well soon!
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Sales() {
  const [medicines, setMedicines] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMeds();
  }, []);

  const fetchMeds = async (q = '') => {
    try {
      const params = q ? { search: q } : {};
      const res = await getMedicines(params);
      setMedicines(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => fetchMeds(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const addToCart = (med) => {
    setCart(prev => {
      const existing = prev.find(i => i.medicineId === med._id);
      if (existing) {
        return prev.map(i => i.medicineId === med._id
          ? { ...i, quantity: Math.min(i.quantity + 1, med.quantity) }
          : i
        );
      }
      if (med.quantity === 0) {
        setError(`${med.name} is out of stock`);
        return prev;
      }
      return [...prev, {
        medicineId: med._id,
        medicineName: med.name,
        price: med.price,
        maxQty: med.quantity,
        quantity: 1
      }];
    });
    setError('');
  };

  const updateQty = (id, qty) => {
    setCart(prev => prev.map(i => {
      if (i.medicineId === id) {
        const newQty = Math.max(1, Math.min(qty, i.maxQty));
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.medicineId !== id));

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      setError('Add at least one medicine to cart');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await createSale({ items: cart.map(i => ({ medicineId: i.medicineId, quantity: i.quantity })) });
      setInvoice(res.data.data);
      setCart([]);
      fetchMeds(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Error processing sale');
    } finally {
      setLoading(false);
    }
  };

  const isLowStock = (qty) => qty < 10;
  const isExpired = (date) => new Date(date) < new Date();

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '2rem', margin: 0 }}>Sales & Billing</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Create new sale and generate invoice</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.5rem', alignItems: 'start' }}>
        {/* Medicine List */}
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <input
              className="input-field"
              placeholder="Search medicines to add..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ overflowX: 'auto', maxHeight: '60vh', overflowY: 'auto' }}>
              <table>
                <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                  <tr>
                    <th>Medicine</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Price</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map(m => {
                    const expired = isExpired(m.expiryDate);
                    const lowStock = isLowStock(m.quantity);
                    return (
                      <tr key={m._id} className={expired || lowStock ? 'row-danger' : ''}>
                        <td>
                          <div style={{ fontWeight: 500 }}>{m.name}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono' }}>{m.batchNumber}</div>
                        </td>
                        <td><span className="badge badge-green">{m.category}</span></td>
                        <td>
                          <span className={`badge ${m.quantity === 0 ? 'badge-red' : lowStock ? 'badge-yellow' : 'badge-green'}`}>
                            {m.quantity}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'JetBrains Mono', color: '#4ade80' }}>₹{m.price.toFixed(2)}</td>
                        <td>
                          <button
                            className="btn-primary"
                            style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem', opacity: (m.quantity === 0 || expired) ? 0.4 : 1 }}
                            onClick={() => !expired && addToCart(m)}
                            disabled={m.quantity === 0 || expired}
                          >
                            + Add
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Cart */}
        <div style={{ position: 'sticky', top: '1rem' }}>
          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontFamily: 'Syne', fontWeight: 700, margin: '0 0 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              Cart
              <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)', fontFamily: 'DM Sans' }}>{cart.length} items</span>
            </h3>

            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🛒</div>
                Add medicines to cart
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '350px', overflowY: 'auto' }}>
                {cart.map(item => (
                  <div key={item.medicineId} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: '0.85rem' }}>{item.medicineName}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>₹{item.price.toFixed(2)} each</div>
                      </div>
                      <button onClick={() => removeFromCart(item.medicineId)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '1rem', lineHeight: 1 }}>×</button>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                          onClick={() => updateQty(item.medicineId, item.quantity - 1)}
                          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >-</button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={e => updateQty(item.medicineId, parseInt(e.target.value) || 1)}
                          style={{ width: '50px', textAlign: 'center', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', borderRadius: '6px', padding: '0.2rem', fontFamily: 'JetBrains Mono', fontSize: '0.85rem', outline: 'none' }}
                        />
                        <button
                          onClick={() => updateQty(item.medicineId, item.quantity + 1)}
                          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >+</button>
                      </div>
                      <div style={{ fontFamily: 'JetBrains Mono', color: '#4ade80', fontWeight: 600, fontSize: '0.875rem' }}>
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Total & Checkout */}
            <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Total Amount</span>
                <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: '#4ade80' }}>₹{total.toFixed(2)}</span>
              </div>

              {error && (
                <div style={{ marginBottom: '0.75rem', padding: '0.6rem 0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', color: '#f87171', fontSize: '0.8rem' }}>
                  {error}
                </div>
              )}

              <button
                className="btn-primary"
                style={{ width: '100%', padding: '0.75rem', fontSize: '0.9rem', opacity: cart.length === 0 || loading ? 0.5 : 1 }}
                onClick={handleCheckout}
                disabled={cart.length === 0 || loading}
              >
                {loading ? 'Processing...' : '🧾 Generate Bill'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Modal */}
      {invoice && <Invoice sale={invoice} onClose={() => setInvoice(null)} />}
    </div>
  );
}
