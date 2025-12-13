import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);

  // AL CARGAR LA PÁGINA: Revisar si hay un token guardado (Persistencia)
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    const storedRole = localStorage.getItem('role');

    // Validación CRÍTICA: Nos aseguramos que exista y que NO sea la cadena "undefined"
    if (storedToken && storedUser && storedUser !== "undefined") {
      try {
        setToken(storedToken);
        // Intentamos parsear SÓLO si es un JSON válido
        setUser(JSON.parse(storedUser)); 
        setRole(storedRole);
      } catch (e) {
        // Si falla el parseo (JSON corrupto), borramos los datos
        console.error("Error al parsear el usuario del localStorage. Limpiando datos.", e);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('role');
      }
    }
  }, []);

  // FUNCIÓN LOGIN: Guardar datos que vienen del Backend
  const login = (userData, newToken, newRole) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(userData)); // Guardamos el OBJETO como texto
    localStorage.setItem('role', newRole);

    setToken(newToken);
    setUser(userData);
    setRole(newRole);
  };

  // FUNCIÓN LOGOUT: Limpiar todo
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    
    setToken(null);
    setUser(null);
    setRole(null);
    
    // Opcional: Redirigir al home
    window.location.href = '/';
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};