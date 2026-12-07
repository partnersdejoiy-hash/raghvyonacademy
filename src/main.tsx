import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';

// The portal (login, student and admin pages) loads only when someone opens /portal.
const Portal = lazy(() => import('./portal/Portal'));
const Legal = lazy(() => import('./legal/Legal'));
// The public site is its own chunk too, so its stylesheet never reaches the portal (they share class names).
const Site = lazy(() => import('./site/Site'));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {location.pathname.startsWith('/portal') ? (
      <Suspense fallback={null}>
        <Portal />
      </Suspense>
    ) : /^\/(privacy|terms)\/?$/.test(location.pathname) ? (
      <Suspense fallback={null}>
        <Legal kind={location.pathname.startsWith('/privacy') ? 'privacy' : 'terms'} />
      </Suspense>
    ) : (
      <Suspense fallback={null}>
        <Site />
      </Suspense>
    )}
  </StrictMode>,
);
