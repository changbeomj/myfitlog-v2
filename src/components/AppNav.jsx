import { NAV_ITEMS } from '../utils/constants';

function NavIcon({ id }) {
  switch (id) {
    case 'home':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20h14V9.5" />
        </svg>
      );
    case 'explore':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <line x1="20" y1="20" x2="16.2" y2="16.2" />
        </svg>
      );
    case 'routine':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <line x1="8" y1="9" x2="16" y2="9" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="12" y2="17" />
        </svg>
      );
    case 'nutrition':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3c4 0 7 3.2 7 7.5 0 4.5-3.2 10.5-7 10.5S5 15 5 10.5C5 6.2 8 3 12 3z" />
          <path d="M12 3v3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1-1.9 1.9-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21h-2.8v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1-1.9-1.9.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3v-2.8h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1 1.9-1.9.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3h2.8v.2a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1 1.9 1.9-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21v2.8h-.2a1.6 1.6 0 0 0-1.4 1z" />
        </svg>
      );
  }
}

function AppNav({ activeRoute, splitLabel, onNavigate }) {
  const isExploreGroup =
    activeRoute === 'explore' || activeRoute === 'exercise' || activeRoute === 'added';

  return (
    <>
      <header className="top-nav">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onNavigate('#/home')}
          aria-label="MyFitLog 홈으로 이동"
        >
          <span className="brand-logo" aria-hidden="true">M</span>
          <span className="brand-text">
            <strong>MyFitLog</strong>
            <span className="brand-version">v2</span>
          </span>
        </button>

        <nav className="desktop-nav-links" aria-label="주 메뉴">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.id === 'explore' ? isExploreGroup : activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`desktop-nav-btn ${isActive ? 'active' : ''}`}
                onClick={() => onNavigate(item.path)}
              >
                <NavIcon id={item.id} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          className="split-status-pill"
          onClick={() => onNavigate('#/routine')}
          title="내 루틴에서 분할 모드 변경"
        >
          {splitLabel} 모드
        </button>
      </header>

      <nav className="bottom-nav" aria-label="모바일 하단 메뉴">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.id === 'explore' ? isExploreGroup : activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`bottom-nav-btn ${isActive ? 'active' : ''}`}
              onClick={() => onNavigate(item.path)}
            >
              <NavIcon id={item.id} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}

export default AppNav;
