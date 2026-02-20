import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Medicines from './pages/Medicines';
import Sales from './pages/Sales';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '⬡' },
  { to: '/medicines', label: 'Medicines', icon: '⬡' },
  { to: '/sales', label: 'Sales & Billing', icon: '⬡' },
];

function Layout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: '220px',
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '1.5rem 1rem',
        flexShrink: 0,
        position: 'fixed',
        height: '100vh',
        zIndex: 40
      }}>
        {/* Logo */}
        <div style={{ marginBottom: '2.5rem', paddingLeft: '0.5rem' }}>
          <div style={{ 
            fontFamily: 'Syne, sans-serif', 
            fontWeight: 800, 
            fontSize: '1.3rem',
            color: 'var(--accent)',
            letterSpacing: '-0.02em'
          }}>
            Medi<span style={{ color: 'var(--text-primary)' }}>Store</span>
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Inventory Management
          </div>
        </div>

        {/* Nav */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.65rem 0.85rem',
                borderRadius: '8px',
                textDecoration: 'none',
                fontSize: '0.875rem',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                background: isActive ? 'rgba(34, 197, 94, 0.1)' : 'transparent',
                border: isActive ? '1px solid rgba(34, 197, 94, 0.2)' : '1px solid transparent',
                transition: 'all 0.2s ease'
              })}
            >
              <span style={{ fontSize: '0.5rem', opacity: 0.8 }}>●</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ marginTop: 'auto', padding: '0.5rem', fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          <div style={{ 
            background: 'rgba(34, 197, 94, 0.05)', 
            border: '1px solid var(--border)', 
            borderRadius: '8px', 
            padding: '0.75rem',
            fontFamily: 'JetBrains Mono, monospace'
          }}>
            v1.0.0 · Medical Shop
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: '220px', flex: 1, minHeight: '100vh', background: 'var(--bg-primary)' }}>
        {children}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/medicines" element={<Medicines />} />
          <Route path="/sales" element={<Sales />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
