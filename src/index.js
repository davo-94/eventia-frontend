import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootswatch/dist/lux/bootstrap.min.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// Importamos el Proveedor de Autenticación
import { AuthProvider } from './context/AuthContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    {/* Envolvemos toda la App para que el Token sea accesible desde cualquier lugar */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);

reportWebVitals();