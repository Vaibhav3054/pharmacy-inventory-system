import { useState, useEffect } from 'react';
import { getDashboardStats } from '../api';

function StatCard({ label, value, sub, color = 'green', icon }) {
  const colors = {
    green: { bg: 'rgba(34, 197, 94, 0.08)', border: 'rgba(34, 197, 94, 0.2)', text: '#4ade80' },
    red: { bg: 'rgba(239, 68, 68, 0.08)', border: 'rgba(239, 68, 68, 0.2)', text: '#f87171' },
    yellow: { bg: 'rgba(245, 158, 11, 0.08)', border: 'rgba(245, 158, 11, 0.2)', text: '#fbbf24' },
    blue: { bg: 'rgba(59, 130, 246, 0.08)', border: 'rgba(59, 130, 246, 0.2)', text: '#60a5fa' },
  };
  const c = colors[color];
  return (
    <div style={{
      background: c.bg,
      border: `1px solid ${c.border}`,
      borderRadius: '14px',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
      animation: 'fadeIn 0.4s ease'
    }}>
      <div style={{ fontSize: '1.5rem' }}>{icon}</div>
      <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '2.2rem', color: c.text, lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: c.text, opacity: 0.8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </div>
      {sub && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{sub}</div>}
    </div>
  );
}

function AlertList({ title, items, type }) {
  if (!items?.length) return null;
  const color = type === 'danger' ? '#f87171' : '#fbbf24';
  const bg = type === 'danger' ? 'rgba(239,68,68,0.05)' : 'rgba(245,158,11,0.05)';
  const border = type === 'danger' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)';

  return (
    <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: '12px', padding: '1.25rem', marginTop: '1rem' }}>
      <div style={{ fontSize: '0.75rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.75rem' }}>
        ⚠ {title}
      </div>
      {items.map((m, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: i < items.length - 1 ? `1px solid ${border}` : 'none', fontSize: '0.85rem' }}>
          <span>{m.name}</span>
          <span style={{ color, fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem' }}>
            {m.quantity !== undefined ? `${m.quantity} left` : new Date(m.expiryDate).toLocaleDateString()}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await getDashboardStats();
      setStats(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <div style={{ color: 'var(--accent)', fontFamily: 'JetBrains Mono', fontSize: '0.875rem' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '2rem', color: 'var(--text-primary)', margin: 0 }}>
          Dashboard
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard
          label="Total Medicines"
          value={stats?.totalMedicines || 0}
          icon="💊"
          color="green"
          sub="In inventory"
        />
        <StatCard
          label="Low Stock"
          value={stats?.lowStockCount || 0}
          icon="⚠️"
          color="yellow"
          sub="Quantity < 10"
        />
        <StatCard
          label="Expired"
          value={stats?.expiredCount || 0}
          icon="🚫"
          color="red"
          sub="Past expiry date"
        />
        <StatCard
          label="Today's Revenue"
          value={`₹${(stats?.todayRevenue || 0).toFixed(2)}`}
          icon="💰"
          color="blue"
          sub={`${stats?.todaySalesCount || 0} sales today`}
        />
      </div>

      {/* Alerts Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, margin: '0 0 0.5rem', fontSize: '1rem' }}>
            Stock Alerts
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 0.5rem' }}>
            Medicines needing reorder
          </p>
          <AlertList
            title={`${stats?.lowStockCount} Low Stock Items`}
            items={stats?.lowStockMedicines}
            type="danger"
          />
          {!stats?.lowStockMedicines?.length && (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '1rem 0' }}>
              ✓ All medicines are well stocked
            </div>
          )}
        </div>

        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, margin: '0 0 0.5rem', fontSize: '1rem' }}>
            Expiry Alerts
          </h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0 0 0.5rem' }}>
            Expiring within 30 days
          </p>
          <AlertList
            title={`${stats?.expiringCount} Expiring Soon`}
            items={stats?.expiringSoonMedicines}
            type="warning"
          />
          {!stats?.expiringSoonMedicines?.length && (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '1rem 0' }}>
              ✓ No medicines expiring soon
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
