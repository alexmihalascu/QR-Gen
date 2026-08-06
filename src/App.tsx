import type { JSX } from 'react';
import { CacheProvider } from '@emotion/react';
import createCache from '@emotion/cache';
import Layout from './components/Layout/Layout';
import QRGenerator from './components/QRGenerator';

const emotionCache = createCache({
  key: 'css',
  prepend: true,
});

function App(): JSX.Element {
  return (
    <CacheProvider value={emotionCache}>
      <Layout>
        <QRGenerator />
      </Layout>
    </CacheProvider>
  );
}

export default App;
