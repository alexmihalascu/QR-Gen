import React from 'react';
import ReactDOM from 'react-dom/client';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App';
import { ThemeProvider } from './contexts/ThemeContext';
import './index.css';

if (import.meta.env.DEV && 'PerformanceObserver' in window) {
  const observer = new PerformanceObserver(list => {
    list.getEntries().forEach(entry => {
      if (entry.entryType === 'largest-contentful-paint') {
        console.log('LCP:', entry.startTime, entry.element);
      }
    });
  });
  observer.observe({ entryTypes: ['largest-contentful-paint'] });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
