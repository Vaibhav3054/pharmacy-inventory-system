import { useState, useEffect, useCallback } from 'react';
import { getMedicines, createMedicine, updateMedicine, deleteMedicine } from '../api';

const CATEGORIES = ['All', 'Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Powder', 'Other'];
const EMPTY_FORM = {
  name: '', category: 'Tablet', batchNumber: '',
  expiryDate: '', quantity: '', price: '', supplierName: ''
};

function MedicineModal({ medicine, onClose, onSave }) {
  const [form, setForm] = useState(medicine || EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (medicine?._id) {
        await updateMedicine(medicine._id, form);
      } else {
        await createMedicine(form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Error saving medicine');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, margin: '0 0 1.5rem', fontSize: '1.3rem' }}>
          {medicine?._id ? 'Edit Medicine' : 'Add New Medicine'}
        </h2>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label>Medicine Name *</label>
              <input className="input-field" name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Paracetamol 500mg" />
            </div>

            <div>
              <label>Category *</label>
              <select className="input-field" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.filter(c => c !== 'All').map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label>Batch Number *</label>
              <input className="input-field" name="batchNumber" value={form.batchNumber} onChange={handleChange} required placeholder="e.g. BT-2024-001" />
            </div>

            <div>
              <label>Expiry Date *</label>
              <input className="input-field" type="date" name="expiryDate" value={form.expiryDate ? new Date(form.expiryDate).toISOString().split('T')[0] : ''} onChange={handleChange} required />
            </div>

            <div>
              <label>Quantity *</label>
              <input className="input-field" type="number" name="quantity" value={form.quantity} onChange={handleChange} required min="0" placeholder="0" />
            </div>

            <div>
              <label>Price (₹) *</label>
              <input className="input-field" type="number" name="price" value={form.price} onChange={handleChange} required min="0" step="0.01" placeholder="0.00" />
            </div>

            <div style={{ gridColumn: '1 / -1' }}>
              <label>Supplier Name *</label>
              <input className="input-field" name="supplierName" value={form.supplierName} onChange={handleChange} required placeholder="e.g. MedLine Pharma" />
            </div>
          </div>

          {error && (
            <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', color: '#f87171', fontSize: '0.85rem' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (medicine?._id ? 'Update Medicine' : 'Add Medicine')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [modal, setModal] = useState(null); // null | 'add' | medicine object
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      const res = await getMedicines(params);
      setMedicines(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const timer = setTimeout(fetchMedicines, 300);
    return () => clearTimeout(timer);
  }, [fetchMedicines]);

  const handleDelete = async (id) => {
    try {
      await deleteMedicine(id);
      setDeleteConfirm(null);
      fetchMedicines();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting medicine');
    }
  };

  const isLowStock = (qty) => qty < 10;
  const isExpired = (date) => new Date(date) < new Date();
  const isExpiringSoon = (date) => {
    const d = new Date(date);
    const now = new Date();
    const thirty = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return d >= now && d <= thirty;
  };

  return (
    <div style={{ padding: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '2rem', margin: 0 }}>Medicines</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            {medicines.length} records found
          </p>
        </div>
        <button className="btn-primary" onClick={() => setModal('add')}>+ Add Medicine</button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <input
          className="input-field"
          style={{ maxWidth: '280px' }}
          placeholder="Search medicines..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="input-field" style={{ maxWidth: '160px' }} value={category} onChange={e => setCategory(e.target.value)}>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Alert legend */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.7rem', color: '#fbbf24' }}>🟡 Expiring soon (≤30 days)</span>
        <span style={{ fontSize: '0.7rem', color: '#f87171' }}>🔴 Expired or low stock (&lt;10)</span>
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th>Medicine Name</th>
                <th>Category</th>
                <th>Batch No.</th>
                <th>Expiry</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Supplier</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>Loading...</td></tr>
              ) : medicines.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No medicines found</td></tr>
              ) : medicines.map(m => {
                const lowStock = isLowStock(m.quantity);
                const expired = isExpired(m.expiryDate);
                const expiringSoon = isExpiringSoon(m.expiryDate);
                return (
                  <tr key={m._id} className={expired || lowStock ? 'row-danger' : expiringSoon ? 'row-warning' : ''}>
                    <td style={{ fontWeight: 500 }}>{m.name}</td>
                    <td>
                      <span className="badge badge-green">{m.category}</span>
                    </td>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.batchNumber}</td>
                    <td>
                      <span className={expired ? 'badge badge-red' : expiringSoon ? 'badge badge-yellow' : 'badge badge-green'}>
                        {new Date(m.expiryDate).toLocaleDateString('en-IN')}
                      </span>
                    </td>
                    <td>
                      <span className={lowStock ? 'badge badge-red' : 'badge badge-green'}>
                        {m.quantity}
                      </span>
                    </td>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace', color: '#4ade80' }}>₹{m.price.toFixed(2)}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{m.supplierName}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn-secondary" style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem' }} onClick={() => setModal(m)}>Edit</button>
                        <button className="btn-danger" style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem' }} onClick={() => setDeleteConfirm(m)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Medicine Modal */}
      {modal && (
        <MedicineModal
          medicine={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={() => { setModal(null); fetchMedicines(); }}
        />
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', margin: '0 0 0.75rem' }}>Confirm Delete</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>{deleteConfirm.name}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => handleDelete(deleteConfirm._id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
