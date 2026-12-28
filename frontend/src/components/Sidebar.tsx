import { Icon } from '../Icons'
import { navigation, type View } from './workspace'

export function Sidebar({ view, navigate }: { view: View; navigate: (view: View) => void }) {
  return <aside className="sidebar">
    <div className="identity"><span className="brand-mark"><Icon name="layers" /></span><span>FocusFlow<small>Personal workspace</small></span></div>
    <div className="nav-caption">WORKSPACE</div>
    <nav className="side-nav" aria-label="Workspace">
      {navigation.map(item => <button key={item.id} className={view === item.id ? 'nav-item active' : 'nav-item'} aria-current={view === item.id ? 'page' : undefined} onClick={() => navigate(item.id)}>
        <Icon name={item.icon} />{item.label}
      </button>)}
    </nav>
    <div className="sidebar-foot"><span className="status-dot" /> Personal workspace</div>
  </aside>
}
