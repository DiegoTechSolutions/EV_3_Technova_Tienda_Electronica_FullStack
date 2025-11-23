/**
 * Página de Login - Conectada al Backend
 * Usa el contexto de autenticación y los servicios de API
 */
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import './Login.css';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const { login, isAuthenticated, loading: authLoading } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    contrasena: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar errores del campo cuando se escriba
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!formData.contrasena) {
      newErrors.contrasena = 'La contraseña es requerida';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');

    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setLoading(true);

    try {
      // Enviar contraseña sin encriptar (se protege con HTTPS en producción)
      const result = await login(formData.email, formData.contrasena);

      if (result.success) {
        const usuario = result.user;
        if (onLogin && usuario) {
          onLogin(usuario);
        }
        if (usuario?.rol === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      } else {
        setGeneralError(result.error || 'Error en el login');
      }
    } catch (error) {
      console.error('Error en login:', error);
      
      // Mensajes de error más específicos
      if (error.name === 'CONNECTION_ERROR' || error.message.includes('Failed to fetch')) {
        setGeneralError('No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:5000');
      } else if (error.message.includes('Credenciales inválidas')) {
        setGeneralError('Email o contraseña incorrectos');
      } else if (error.message) {
        setGeneralError(error.message);
      } else {
        setGeneralError('Error al conectar con el servidor. Por favor, intenta nuevamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return <div className="text-center mt-5">Cargando...</div>;
  }

  return (
    <div className="auth-page">
      {/* Header Mejorado */}
      <header className="main-header">
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <Link to="/">
                <h1>Technova</h1>
              </Link>
            </div>
            <nav className="main-nav">
              <Link to="/" className="nav-link">Inicio</Link>
              <Link to="/categories" className="nav-link">Categorías</Link>
              <Link to="/offers" className="nav-link">Ofertas</Link>
              <Link to="/about" className="nav-link">Nosotros</Link>
              <Link to="/blog" className="nav-link">Blog</Link>
              <Link to="/contact" className="nav-link">Contacto</Link>
            </nav>
            <div className="header-actions">
              <div className="auth-buttons">
                <Link to="/login" className="btn btn-primary btn-sm login-btn active">
                  Iniciar Sesión
                </Link>
                <Link to="/register" className="btn btn-outline btn-sm register-btn">
                  Registrarse
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <section className="breadcrumb-section">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">Inicio</Link>
            <span>/</span>
            <span className="current-category">Iniciar Sesión</span>
          </nav>
        </div>
      </section>

      {/* Main Auth Section */}
      <section className="auth-section">
        <div className="container">
          <div className="auth-container">
            <div className="auth-card">
              <div className="auth-header">
                <div className="auth-logo">
                  <div className="logo-icon">🔐</div>
                </div>
                <h2>Iniciar Sesión</h2>
                <p>Accede a tu cuenta de Technova</p>
              </div>

              {generalError && (
                <div className="alert alert-danger" role="alert">
                  {generalError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                  <label htmlFor="email">Correo Electrónico</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="tu@email.com"
                    className={errors.email ? 'error' : ''}
                    disabled={loading}
                    required
                  />
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="contrasena">Contraseña</label>
                  <input
                    type="password"
                    id="contrasena"
                    name="contrasena"
                    value={formData.contrasena}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={errors.contrasena ? 'error' : ''}
                    disabled={loading}
                    required
                  />
                  {errors.contrasena && <span className="error-message">{errors.contrasena}</span>}
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary btn-block auth-submit-btn"
                  disabled={loading}
                >
                  {loading ? 'Iniciando Sesión...' : 'Iniciar Sesión'}
                </button>
              </form>

              {/* Demo Credentials */}
              <div className="demo-credentials">
                <h4>🧪 Credenciales de Prueba:</h4>
                <div className="credential-item">
                  <strong>Admin:</strong> admin@technova.com / admin123
                </div>
                <div className="credential-item">
                  <strong>Cliente:</strong> cliente@example.com / cliente123
                </div>
                <div className="credential-item">
                  <strong>Transbank:</strong> test@transbank.cl / Test123!
                </div>
              </div>

              <div className="auth-divider">
                <span>¿No tienes cuenta?</span>
              </div>

              <Link to="/register" className="btn btn-outline btn-block">
                Crear Cuenta Nueva
              </Link>

              <div className="auth-features">
                <div className="feature-item">
                  <div className="feature-icon">🚀</div>
                  <div className="feature-text">
                    <strong>Acceso Rápido</strong>
                    <span>Gestión intuitiva y eficiente</span>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">🛡️</div>
                  <div className="feature-text">
                    <strong>Seguridad Garantizada</strong>
                    <span>Tus datos protegidos</span>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">💎</div>
                  <div className="feature-text">
                    <strong>Experiencia Premium</strong>
                    <span>Acceso a funciones exclusivas</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;