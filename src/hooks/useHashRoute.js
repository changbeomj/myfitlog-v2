import { useState, useEffect, useCallback } from 'react';

function parseHash(hashStr) {
  const cleaned = (hashStr || '').replace(/^#/, '');
  if (!cleaned || cleaned === '/') {
    return { route: 'home', param: null, query: {} };
  }

  const [pathPart, queryPart] = cleaned.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const route = segments[0] || 'home';

  let param = null;
  if (segments[1]) {
    try {
      param = decodeURIComponent(segments[1]);
    } catch {
      // 잘못된 퍼센트 인코딩(#/exercise/%E0%A4%A 등) 입력 시 크래시 방지
      return { route: 'explore', param: null, query: {} };
    }
  }

  const query = {};
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    params.forEach((value, key) => {
      query[key] = value;
    });
  }

  const validRoutes = ['home', 'explore', 'exercise', 'added', 'routine', 'nutrition', 'settings'];
  if (!validRoutes.includes(route)) {
    return { route: 'home', param: null, query: {} };
  }

  return { route, param, query };
}

export function useHashRoute() {
  const [locationState, setLocationState] = useState(() =>
    parseHash(window.location.hash)
  );

  useEffect(() => {
    const handleHashChange = () => {
      setLocationState(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((path) => {
    const normalized = path.startsWith('#') ? path : `#${path.startsWith('/') ? '' : '/'}${path}`;
    if (window.location.hash === normalized) {
      setLocationState(parseHash(normalized));
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    window.location.hash = normalized;
  }, []);

  return {
    ...locationState,
    navigate,
  };
}
