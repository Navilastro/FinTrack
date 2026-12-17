import { getInitials } from '../utils/formatters.js';

const NAV_TABS = [
  { id: 'overview', label: 'Overview', icon: 'bi-grid' },
  { id: 'portfolio', label: 'My Portfolio', icon: 'bi-wallet2' },
  { id: 'markets', label: 'Markets', icon: 'bi-globe2' },
  { id: 'news', label: 'News', icon: 'bi-newspaper' },
];

export default function Navbar({ activeTab, onTabChange, user, isAuthenticated, onOpenAuth, onLogout }) {
  const displayName = isAuthenticated ? user.full_name : 'Demo Visitor';
  const accountSubtitle = isAuthenticated ? user.email : 'Demo mode';
  const initials = isAuthenticated ? getInitials(user.full_name) : 'DV';

  return (
    <header className="ft-navbar sticky-top bg-white border-bottom">
      <div className="container-xl d-flex flex-wrap align-items-center justify-content-between py-2 gap-3">
        <div className="d-flex align-items-center gap-4 flex-wrap">
          <button
            type="button"
            className="btn btn-link text-decoration-none p-0 d-flex align-items-center gap-2 ft-brand"
            onClick={() => onTabChange('overview')}
          >
            <span className="ft-brand-icon d-inline-flex align-items-center justify-content-center">
              <i className="bi bi-graph-up-arrow"></i>
            </span>
            <span className="fw-bold fs-5 text-dark">
              FinTrack<span className="text-primary">.</span>
            </span>
          </button>

          <nav className="d-flex align-items-center gap-1 flex-wrap" aria-label="Primary navigation">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`btn ft-nav-tab ${isActive ? 'active' : ''}`}
                  onClick={() => onTabChange(tab.id)}
                >
                  <i className={`bi ${tab.icon} me-2`}></i>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="d-flex align-items-center gap-3">
          <div className="d-flex align-items-center gap-2">
            <span className="ft-avatar">{initials}</span>
            <div className="d-none d-md-block lh-sm">
              <div className="fw-semibold small text-dark">{displayName}</div>
              <div className="text-muted ft-xs">{accountSubtitle}</div>
            </div>
          </div>

          {isAuthenticated ? (
            <button type="button" className="btn btn-outline-secondary btn-sm px-3" onClick={onLogout}>
              <i className="bi bi-box-arrow-right me-1"></i>
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm px-3 ft-primary-btn"
              onClick={() => onOpenAuth('login')}
            >
              <i className="bi bi-person-check me-1"></i>
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
