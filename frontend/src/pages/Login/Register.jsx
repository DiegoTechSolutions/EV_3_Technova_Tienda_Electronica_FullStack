// Register.jsx - VERSIÓN PROFESIONAL CON SEGURIDAD
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { validatePassword, getPasswordStrength } from '../../utils/encryptPassword';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    contrasena: '',
    confirmarContrasena: '',
    telefono: '',
    direccion: '',
    aceptarTerminos: false
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(null);
  const navigate = useNavigate();

  // Verificar si ya está logueado y redirigir
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      navigate('/');
    }
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });

    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }

    // Mostrar fortaleza de contraseña
    if (name === 'contrasena') {
      setPasswordStrength(getPasswordStrength(value));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    } else if (formData.nombre.trim().length < 2) {
      newErrors.nombre = 'El nombre debe tener al menos 2 caracteres';
    }

    if (!formData.email) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'El email no es válido';
    }

    if (!formData.contrasena) {
      newErrors.contrasena = 'La contraseña es requerida';
    } else {
      const validation = validatePassword(formData.contrasena);
      if (!validation.isValid) {
        newErrors.contrasena = validation.errors[0];
      }
    }

    if (!formData.confirmarContrasena) {
      newErrors.confirmarContrasena = 'Confirma tu contraseña';
    } else if (formData.contrasena !== formData.confirmarContrasena) {
      newErrors.confirmarContrasena = 'Las contraseñas no coinciden';
    }

    if (!formData.aceptarTerminos) {
      newErrors.aceptarTerminos = 'Debes aceptar los términos y condiciones';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    setSuccessMessage('');
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Enviar contraseña sin encriptar (se protege con HTTPS en producción)
      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/usuarios/registro`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nombre: formData.nombre.trim(),
            email: formData.email,
            contrasena: formData.contrasena,
            telefono: formData.telefono || null,
            direccion: formData.direccion || null
          })
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccessMessage('¡Registro exitoso! Redirigiendo al login...');
        
        // Esperar 2 segundos antes de redirigir
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setGeneralError(data.message || 'Error en el registro');
      }
    } catch (error) {
      setGeneralError('Error al conectar con el servidor');
      console.error('Error en registro:', error);
    } finally {
      setLoading(false);
    }
  };
      
      localStorage.setItem('user', JSON.stringify(userData));
      setLoading(false);
      
      // Mostrar mensaje de éxito
      alert(`¡Bienvenido a Technova, ${formData.name}!`);
      navigate('/');
    }, 2000);
  };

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
                <Link to="/login" className="btn btn-outline btn-sm login-btn">
                  Iniciar Sesión
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm register-btn active">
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
            <span className="current-category">Registrarse</span>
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
                  <div className="logo-icon">👋</div>
                </div>
                <h2>Crear Cuenta</h2>
                <p>Únete a la comunidad Technova</p>
              </div>

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                  <label htmlFor="nombre">Nombre Completo</label>
                  <input
                    type="text"
                    id="nombre"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    placeholder="Tu nombre completo"
                    className={errors.nombre ? 'error' : ''}
                    required
                  />
                  {errors.nombre && <span className="error-message">{errors.nombre}</span>}
                </div>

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
                    required
                  />
                  {errors.contrasena && <span className="error-message">{errors.contrasena}</span>}
                  <div className="password-requirements">
                    La contraseña debe tener al menos 6 caracteres, incluir mayúsculas, minúsculas y números.
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="confirmarContrasena">Confirmar Contraseña</label>
                  <input
                    type="password"
                    id="confirmarContrasena"
                    name="confirmarContrasena"
                    value={formData.confirmarContrasena}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={errors.confirmarContrasena ? 'error' : ''}
                    required
                  />
                  {errors.confirmarContrasena && <span className="error-message">{errors.confirmarContrasena}</span>}
                </div>

                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="aceptarTerminos"
                      checked={formData.aceptarTerminos}
                      onChange={handleChange}
                      className={errors.aceptarTerminos ? 'error' : ''}
                    />
                    <span className="checkmark"></span>
                    Acepto los <Link to="/terms" className="terms-link">términos y condiciones</Link> y la <Link to="/privacy" className="terms-link">política de privacidad</Link>
                  </label>
                  {errors.aceptarTerminos && <span className="error-message">{errors.aceptarTerminos}</span>}
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary btn-block auth-submit-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="loading-spinner-small"></div>
                      Creando Cuenta...
                    </>
                  ) : (
                    'Crear Cuenta'
                  )}
                </button>
              </form>

              <div className="auth-divider">
                <span>¿Ya tienes cuenta?</span>
              </div>

              <Link to="/login" className="btn btn-outline btn-block">
                Iniciar Sesión
              </Link>

              <div className="auth-features">
                <div className="feature-item">
                  <div className="feature-icon">🎁</div>
                  <div className="feature-text">
                    <strong>10% de Descuento</strong>
                    <span>En tu primera compra</span>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">⚡</div>
                  <div className="feature-text">
                    <strong>Compras Express</strong>
                    <span>Proceso de compra acelerado</span>
                  </div>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">📱</div>
                  <div className="feature-text">
                    <strong>Seguimiento en Tiempo Real</strong>
                    <span>De todos tus pedidos</span>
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

export default Register;