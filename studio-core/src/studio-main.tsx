import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { StudioApp } from './StudioApp';

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <React.StrictMode>
      <StudioApp />
    </React.StrictMode>
  );
}
