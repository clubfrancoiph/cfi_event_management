import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { ConfirmProvider } from './state/ConfirmProvider';
import { DataProvider } from './state/DataProvider';
import { PrefsProvider } from './state/PrefsProvider';
import { TaskEditorProvider } from './state/TaskEditorProvider';
import { ToastProvider } from './state/ToastProvider';
import './styles/base.css';
import './styles/themes.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/views.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <PrefsProvider>
        <ToastProvider>
          <DataProvider>
            <ConfirmProvider>
              <TaskEditorProvider>
                <App />
              </TaskEditorProvider>
            </ConfirmProvider>
          </DataProvider>
        </ToastProvider>
      </PrefsProvider>
    </BrowserRouter>
  </StrictMode>,
);
