import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from '@/app/store';
import { loadBookmarks } from '@/features/bookmark/bookmarkSlice';
import '@/services/useInstallPrompt';
import { diApk } from '@/native/platform';
import App from './App';
import '@fontsource/amiri/arabic-400.css';
import './index.css';

store.dispatch(loadBookmarks());
if (diApk) document.documentElement.classList.add('apk');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
