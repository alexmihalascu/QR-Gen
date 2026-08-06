/// <reference types="vite/client" />
import React from 'react';
import ReactDOM from 'react-dom/client';
import CssBaseline from '@mui/material/CssBaseline';
import '@fontsource-variable/space-grotesk';
import App from './App';
import { ThemeProvider } from './contexts/ThemeContext';
import './index.css';

if (import.meta.env.DEV && 'PerformanceObserver' in window) {
  const observer = new PerformanceObserver(list => {
    list.getEntries().forEach(entry => {
      if (entry.entryType === 'largest-contentful-paint') {
        const lcpEntry = entry as PerformanceEntry & { element?: Element };
        console.log('LCP:', lcpEntry.startTime, lcpEntry.element);
      }
    });
  });
  observer.observe({ entryTypes: ['largest-contentful-paint'] });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
