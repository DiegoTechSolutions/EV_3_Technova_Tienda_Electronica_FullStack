import React, { createContext, useContext, useState, useEffect } from 'react';
import { usuariosService } from '../services/api';

/**
 * Contexto de Autenticación
 * Maneja el estado del usuario autenticado y las funciones de login/logout
 */
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar usuario y token desde localStorage al iniciar
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }

    setLoading(false);
  }, []);

  /**
   * Función para hacer login
   */
  const login = async (email, contrasena) => {
    try {
      setLoading(true);
      setError(null);

      const response = await usuariosService.login(email, contrasena);

      if (response.success) {
        const { token: newToken, usuario } = response.data;

        setToken(newToken);
        setUser(usuario);

        // Guardar en localStorage
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(usuario));

        return { success: true, user: usuario };
      }
    } catch (err) {
      const errorMessage = err.message || 'Error en el login';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Función para registrarse
   */
  const registro = async (nombre, email, contrasena, telefono = '', direccion = '') => {
    try {
      setLoading(true);
      setError(null);

      const response = await usuariosService.registro(nombre, email, contrasena, telefono, direccion);

      if (response.success) {
        return { success: true, data: response.data };
      }
    } catch (err) {
      const errorMessage = err.message || 'Error en el registro';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Función para obtener perfil del usuario autenticado
   */
  const obtenerPerfil = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await usuariosService.obtenerPerfil();

      if (response.success) {
        setUser(response.data);
        localStorage.setItem('user', JSON.stringify(response.data));
        return { success: true, user: response.data };
      }
    } catch (err) {
      const errorMessage = err.message || 'Error al obtener perfil';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Función para hacer logout
   */
  const logout = () => {
    setUser(null);
    setToken(null);
    setError(null);

    // Limpiar localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  /**
   * Verificar si el usuario está autenticado
   */
  const isAuthenticated = !!token && !!user;

  /**
   * Verificar si el usuario es admin
   */
  const isAdmin = user?.rol === 'admin';

  const value = {
    user,
    token,
    loading,
    error,
    login,
    registro,
    logout,
    obtenerPerfil,
    isAuthenticated,
    isAdmin,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook para usar el contexto de autenticación
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
};

export default AuthContext;
