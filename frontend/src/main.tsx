import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { CmsProvider } from './store/CmsContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CmsProvider>
      <App />
    </CmsProvider>
  </StrictMode>,
);
