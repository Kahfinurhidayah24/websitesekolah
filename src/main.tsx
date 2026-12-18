import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {ContentProvider} from './lib/content';
import {initRipple} from './lib/ripple';

initRipple();

createRoot(document.getElementById('root')!).render(
  <ContentProvider>
    <App />
  </ContentProvider>,
);
