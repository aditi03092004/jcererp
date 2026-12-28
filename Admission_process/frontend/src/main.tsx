import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AppErrorBoundary from './components/common/AppErrorBoundary';
import './styles/tailwind.css';
import './styles/globals.css';

// Recover once if a deployment updates chunk hashes while a user has an older tab open
const CHUNK_RELOAD_KEY = 'jcer_chunk_reload';
window.addEventListener('vite:preloadError', (event) => {
  try {
    if (!sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
      sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
      event.preventDefault();
      if (typeof caches !== 'undefined') {
        caches.keys()
          .then((names) => Promise.all(names.map((name) => caches.delete(name))))
          .catch(() => undefined)
          .finally(() => window.location.reload());
      } else {
        window.location.reload();
      }
    }
  } catch {
    // Allow default error handling if storage is unavailable
  }
});

// Clear the one-shot reload guard once the app boots cleanly
window.addEventListener('load', () => {
  try {
    sessionStorage.removeItem(CHUNK_RELOAD_KEY);
  } catch {
    // ignore
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);
