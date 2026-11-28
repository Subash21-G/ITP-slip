const NAV = [
  { key: 'dashboard', label: 'Dashboard', icon: '▣' },
  { key: 'list', label: 'Employees', icon: '👥' },
]

export default function Sidebar({ active, onNavigate }) {
  return (
    <aside className="sidebar no-print">
      <div className="brand">
        <div className="brand-mark">ITP</div>
        <div>
          <div className="brand-name">Indhra Turning Point</div>
          <div className="brand-sub">Payroll Manager</div>
        </div>
      </div>
      <nav className="side-nav">
        {NAV.map((item) => (
          <button
            key={item.key}
            className={'side-nav-item' + (active === item.key ? ' active' : '')}
            onClick={() => onNavigate(item.key)}
          >
            <span className="icon">{item.icon}</span>{item.label}
          </button>
        ))}
      </nav>
    </aside>
  )
}
