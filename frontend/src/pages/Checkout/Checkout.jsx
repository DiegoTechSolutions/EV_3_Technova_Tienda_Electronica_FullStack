import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { ordenesService } from '../../services/api';
import OrderConfirmation from '../OrderConfirmation/OrderConfirmation';
import './Checkout.css';

const Checkout = ({ user, onLogout }) => {
  const { cart, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const { user: authUser, token, isAuthenticated, logout } = useAuth();
  const [currentUser, setCurrentUser] = useState(user);
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [orderData, setOrderData] = useState(null);

  useEffect(() => {
    // Usar el usuario del contexto como primera opción
    if (authUser) {
      setCurrentUser(authUser);
      console.log('✅ Usuario del contexto:', authUser);
    } else {
      // Fallback a localStorage
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
        console.log('✅ Usuario de localStorage:', JSON.parse(savedUser));
      } else {
        console.error('❌ No hay usuario disponible');
      }
    }

    // Si no está autenticado, redirigir al login
    if (!isAuthenticated) {
      console.warn('⚠️ Usuario no autenticado, redirigiendo a login...');
      // Permitir que termine de cargar la página primero
      const timeout = setTimeout(() => {
        navigate('/login');
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [authUser, isAuthenticated, navigate]);

  const handleLogout = () => {
    if (logout) logout();
    setCurrentUser(null);
    navigate('/login');
  };

  const [formData, setFormData] = useState({
    firstName: currentUser?.nombre?.split(' ')[0] || '',
    lastName: currentUser?.nombre?.split(' ').slice(1).join(' ') || '',
    email: currentUser?.email || '',
    phone: currentUser?.telefono || '',
    address: {
      street: '',
      apartment: '',
      region: '',
      city: '',
      zipCode: ''
    },
    paymentMethod: 'credit_card',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardName: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validar que hay items en el carrito
      if (!cart || cart.length === 0) {
        alert('El carrito está vacío');
        setLoading(false);
        return;
      }

      // Validar datos de usuario
      if (!currentUser || !currentUser.id) {
        alert('Error: Usuario no autenticado');
        setLoading(false);
        return;
      }

      // Verificar autenticación y token disponible
      if (!isAuthenticated || !token) {
        console.error('❌ NO AUTENTICADO:', { isAuthenticated, token: !!token });
        alert('Error: Sesión expirada. Por favor inicia sesión nuevamente.');
        setLoading(false);
        navigate('/login');
        return;
      }
      console.log('✅ Token presente:', token.substring(0, 20) + '...');
      console.log('✅ Usuario autenticado:', { id: currentUser.id, email: currentUser.email });

      // Validar dirección de envío
      if (!formData.address.street || !formData.address.city || !formData.address.region) {
        alert('Por favor completa los datos de envío');
        setLoading(false);
        return;
      }

      // Preparar datos de la orden
      const newOrder = {
        usuario_id: currentUser.id,
        items: cart.map(item => ({
          producto_id: item.id,
          cantidad: item.quantity,
          precio_unitario: item.price
        })),
        total: getCartTotal(),
        estado: formData.paymentMethod === 'transbank' ? 'pendiente_pago' : 'pendiente',
        direccion_envio: `${formData.address.street}, ${formData.address.apartment || ''} ${formData.address.city}, ${formData.address.region}`,
        metodo_pago: formData.paymentMethod
      };

      console.log('📦 Creando orden:', newOrder);
      console.log('🔐 Enviando con token:', token.substring(0, 20) + '...');

      // Llamar al backend para crear la orden
      const response = await ordenesService.crearOrden(newOrder);

      console.log('✅ Respuesta al crear orden:', response);

      if (response.success && response.data) {
        // Guardar datos de la orden
        setOrderData({
          orderId: response.data.id,
          total: getCartTotal(),
          paymentMethod: formData.paymentMethod
        });

        // Si se elige Transbank, redirigir al pago
        if (formData.paymentMethod === 'transbank') {
          console.log('💳 Iniciando pago Transbank para orden:', response.data.id);
          
          try {
            // Crear transacción en Transbank
            const paymentResponse = await ordenesService.crearPagoTransbank(
              response.data.id,
              getCartTotal(),
              'transbank'
            );

            console.log('🔄 Respuesta de Transbank:', paymentResponse);
            console.log('📦 Datos recibidos:', {
              success: paymentResponse.success,
              hasData: !!paymentResponse.data,
              hasUrl: !!(paymentResponse.data && paymentResponse.data.url),
              url: paymentResponse.data?.url
            });

            if (paymentResponse.success && paymentResponse.data && paymentResponse.data.url) {
              // Limpiar carrito
              clearCart();
              
              // Redirigir a Transbank (la URL ya incluye el token)
              const redirectUrl = paymentResponse.data.url;
              console.log('🔗 URL de redirección completa:', redirectUrl);
              console.log('🔗 Longitud de URL:', redirectUrl.length);
              
              // Validar que la URL sea válida
              if (!redirectUrl || redirectUrl.trim() === '' || !redirectUrl.startsWith('http')) {
                console.error('❌ URL de Transbank inválida:', redirectUrl);
                alert('Error: URL de Transbank no válida. Por favor, intenta nuevamente.');
                setLoading(false);
                return;
              }
              
              console.log('✅ Redirigiendo a Transbank...');
              window.location.href = redirectUrl;
            } else {
              setLoading(false);
              const errorMsg = paymentResponse.message || 'Error desconocido en Transbank';
              console.error('❌ Error en Transbank:', errorMsg);
              alert('Error al crear la transacción de pago: ' + errorMsg);
            }
          } catch (transbankError) {
            setLoading(false);
            console.error('❌ Error en pago Transbank:', transbankError);
            alert('Error al procesar pago Transbank: ' + transbankError.message);
          }
        } else {
          // Mostrar confirmación para otros métodos
          clearCart();
          setShowConfirmation(true);
        }
      } else {
        setLoading(false);
        const errorMsg = response.message || 'Error desconocido';
        console.error('❌ Error al crear orden:', errorMsg);
        alert('Error al crear la orden: ' + errorMsg);
      }
    } catch (error) {
      setLoading(false);
      console.error('❌ Error en handleSubmit:', error);
      console.error('Stack trace:', error.stack);
      alert('Error al procesar la orden: ' + (error.message || 'Error desconocido'));
    }
  };

  const regions = [
    'Región Metropolitana de Santiago',
    'Región de Valparaíso',
    'Región del Biobío',
    'Región de La Araucanía',
    'Región de Los Lagos',
    'Región de Antofagasta',
    'Región de Atacama',
    'Región de Coquimbo',
    'Región del Maule',
    'Región de Los Ríos',
    'Región de Arica y Parinacota',
    'Región de Tarapacá',
    'Región de Magallanes'
  ];

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  if (showConfirmation) {
    return <OrderConfirmation orderData={orderData} />;
  }

  return (
    <div className="checkout-page">
      <header className="main-header">
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <h1>Technova</h1>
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
              {currentUser ? (
                <div className="user-info">
                  <span className="welcome-text">Bienvenido, {currentUser.nombre}</span>
                  <Link to="/profile/orders" className="btn btn-info btn-sm profile-btn">
                    👤 Mi Perfil
                  </Link>
                  <button onClick={handleLogout} className="btn btn-outline btn-sm logout-btn">
                    Cerrar Sesión
                  </button>
                </div>
              ) : (
                <div className="auth-buttons">
                  <Link to="/login" className="btn btn-outline btn-sm login-btn">
                    Iniciar Sesión
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-sm register-btn">
                    Registrarse
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <section className="breadcrumb-section">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">Inicio</Link>
            <span>/</span>
            <Link to="/cart">Carrito</Link>
            <span>/</span>
            <span className="current-category">Checkout</span>
          </nav>
        </div>
      </section>

      <section className="checkout-section">
        <div className="container">
          <div className="checkout-layout">
            <div className="checkout-main">
              <h1>Finalizar Compra</h1>
              
              <form onSubmit={handleSubmit} className="checkout-form">
                {/* Información Personal */}
                <div className="form-section">
                  <h3>Información Personal</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Nombre *</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Apellido *</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Teléfono *</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Dirección de Envío */}
                <div className="form-section">
                  <h3>Dirección de Envío</h3>
                  <div className="form-group">
                    <label>Calle y Número *</label>
                    <input
                      type="text"
                      name="address.street"
                      value={formData.address.street}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Departamento (opcional)</label>
                    <input
                      type="text"
                      name="address.apartment"
                      value={formData.address.apartment}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Región *</label>
                      <select
                        name="address.region"
                        value={formData.address.region}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Seleccionar Región</option>
                        {regions.map(region => (
                          <option key={region} value={region}>{region}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Ciudad *</label>
                      <input
                        type="text"
                        name="address.city"
                        value={formData.address.city}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Código Postal *</label>
                    <input
                      type="text"
                      name="address.zipCode"
                      value={formData.address.zipCode}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                {/* Método de Pago */}
                <div className="form-section">
                  <h3>Método de Pago</h3>
                  <div className="payment-methods">
                    <label className="payment-method">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="transbank"
                        checked={formData.paymentMethod === 'transbank'}
                        onChange={handleInputChange}
                      />
                      <span className="checkmark"></span>
                      Transbank Webpay Plus
                    </label>
                    <label className="payment-method">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="credit_card"
                        checked={formData.paymentMethod === 'credit_card'}
                        onChange={handleInputChange}
                      />
                      <span className="checkmark"></span>
                      Tarjeta de Crédito
                    </label>
                    <label className="payment-method">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="debit_card"
                        checked={formData.paymentMethod === 'debit_card'}
                        onChange={handleInputChange}
                      />
                      <span className="checkmark"></span>
                      Tarjeta de Débito
                    </label>
                    <label className="payment-method">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="transfer"
                        checked={formData.paymentMethod === 'transfer'}
                        onChange={handleInputChange}
                      />
                      <span className="checkmark"></span>
                      Transferencia Bancaria
                    </label>
                  </div>

                  {formData.paymentMethod === 'transbank' && (
                    <div className="transbank-info">
                      <p><strong>💳 Transbank Webpay Plus</strong></p>
                      <p>Serás redirigido al portal seguro de Transbank para completar tu pago. Se aceptan todas las tarjetas de crédito y débito.</p>
                    </div>
                  )}

                  {formData.paymentMethod.includes('card') && (
                    <div className="card-details">
                      <div className="form-group">
                        <label>Número de Tarjeta *</label>
                        <input
                          type="text"
                          name="cardNumber"
                          value={formData.cardNumber}
                          onChange={handleInputChange}
                          placeholder="1234 5678 9012 3456"
                          required
                        />
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label>Fecha de Expiración *</label>
                          <input
                            type="text"
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleInputChange}
                            placeholder="MM/AA"
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label>CVV *</label>
                          <input
                            type="text"
                            name="cvv"
                            value={formData.cvv}
                            onChange={handleInputChange}
                            placeholder="123"
                            required
                          />
                        </div>
                      </div>
                      <div className="form-group">
                        <label>Nombre en la Tarjeta *</label>
                        <input
                          type="text"
                          name="cardName"
                          value={formData.cardName}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn btn-primary btn-block submit-order-btn"
                >
                  {loading ? 'Procesando Pago...' : `Pagar $${getCartTotal().toLocaleString()}`}
                </button>
              </form>
            </div>

            <div className="checkout-summary">
              <div className="summary-card">
                <h3>Resumen del Pedido</h3>
                <div className="order-items">
                  {cart.map(item => (
                    <div key={item.id} className="order-item">
                      <div className="item-info">
                        <span className="item-name">{item.name}</span>
                        <span className="item-quantity">x{item.quantity}</span>
                      </div>
                      <span className="item-total">${(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className="order-totals">
                  <div className="total-row">
                    <span>Subtotal:</span>
                    <span>${getCartTotal().toLocaleString()}</span>
                  </div>
                  <div className="total-row">
                    <span>Envío:</span>
                    <span className="free">Gratis</span>
                  </div>
                  <div className="total-row">
                    <span>Impuestos:</span>
                    <span>$0</span>
                  </div>
                  <div className="total-row grand-total">
                    <span>Total:</span>
                    <span>${getCartTotal().toLocaleString()}</span>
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

export default Checkout;