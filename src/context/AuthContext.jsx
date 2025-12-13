import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  // AL CARGAR LA PÁGINA: Recuperar sesión si existe (Persistencia)
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user'); // Guardamos datos básicos del usuario
    const storedRole = localStorage.getItem('role');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      setRole(storedRole);
    }
  }, []);

  // FUNCIÓN LOGIN: Guardar datos que vienen del Backend
  const login = (userData, newToken, newRole) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(userData)); // Convertimos objeto a texto
    localStorage.setItem('role', newRole);

    setToken(newToken);
    setUser(userData);
    setRole(newRole);
  };

  // FUNCIÓN LOGOUT: Borrar todo
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    
    setToken(null);
    setUser(null);
    setRole(null);
    
    // Opcional: Redirigir al home o recargar
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};