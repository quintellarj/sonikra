// Defesa e compatibilidade de ambiente de fetch (movido do head para não bloquear parser HTML)
try {
  let _rawFetch = window.fetch;
  if (_rawFetch) {
    Object.defineProperty(window, 'fetch', {
      get: () => _rawFetch,
      set: (fn) => { _rawFetch = fn; },
      configurable: true,
      enumerable: true,
    });
  }
} catch {
  try {
    const proto = Object.getPrototypeOf(window);
    if (proto && window.fetch) {
      let _protoFetch = window.fetch;
      Object.defineProperty(proto, 'fetch', {
        get: () => _protoFetch,
        set: (fn) => { _protoFetch = fn; },
        configurable: true,
        enumerable: true,
      });
    }
  } catch {
    // Modo restrito de ambiente
  }
}

import {createRoot} from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

