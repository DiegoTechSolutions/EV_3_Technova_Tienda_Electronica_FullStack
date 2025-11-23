import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ordenesService } from '../../services/api';
import './UserProfile.css';

const UserProfile = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(user);
  const [ordenes, setOrdenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    } else if (!user) {
      navigate('/login');
      return;
    }
  }, []);

  useEffect(() => {
    if (!currentUser && !user) {
      navigate('/login');
      return;
    }

    const fetchOrdenes = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await ordenesService.listarOrdenes();
        
        if (response.success) {
          setOrdenes(response.data || []);
        } else {
          setError('No se pudieron cargar las órdenes');
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Error al cargar las órdenes');
      } finally {
        setLoading(false);
      }
    };

    fetchOrdenes();
  }, [user, navigate]);

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('user');
    alert('Sesión cerrada correctamente');
    window.location.reload();
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'completada':
        return 'badge-success';
      case 'pendiente':
        return 'badge-warning';
      case 'cancelada':
        return 'badge-danger';
      default:
        return 'badge-info';
    }
  };

  const getStatusLabel = (status) => {
    const labels = {
      completada: 'Completada',
      pendiente: 'Pendiente',
      cancelada: 'Cancelada',
      enviada: 'Enviada'
    };
    return labels[status] || status;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-CL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!user) {
    return null;
  }

  return (
    <div className="profile-page">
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
              {currentUser && (
                <div className="user-info">
                  <span className="welcome-text">Bienvenido, {currentUser.nombre}</span>
                  <button onClick={handleLogout} className="btn btn-outline btn-sm logout-btn">
                    Cerrar Sesión
                  </button>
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
            <span className="current-page">Mi Perfil</span>
          </nav>
        </div>
      </section>

      <section className="profile-section">
        <div className="container">
          <div className="profile-layout">
            {/* Sidebar - Información del Usuario */}
            <aside className="profile-sidebar">
              <div className="user-card">
                <div className="user-avatar">
                  <span>{currentUser.nombre.charAt(0).toUpperCase()}</span>
                </div>
                <h2>{currentUser.nombre}</h2>
                <p className="user-email">{currentUser.email}</p>
                {currentUser.telefono && (
                  <p className="user-phone">📱 {currentUser.telefono}</p>
                )}
                <div className="user-stats">
                  <div className="stat">
                    <span className="stat-number">{ordenes.length}</span>
                    <span className="stat-label">Pedidos</span>
                  </div>
                  <div className="stat">
                    <span className="stat-number">
                      ${ordenes.reduce((sum, order) => sum + (order.total || 0), 0).toLocaleString('es-CL')}
                    </span>
                    <span className="stat-label">Total Gastado</span>
                  </div>
                </div>
              </div>

              <nav className="profile-nav">
                <Link to="/profile/orders" className="profile-nav-item active">
                  📦 Mis Pedidos
                </Link>
                <Link to="/categories" className="profile-nav-item">
                  🛍️ Continuar Comprando
                </Link>
              </nav>
            </aside>

            {/* Main Content - Órdenes */}
            <main className="profile-main">
              <div className="orders-section">
                <h1>Historial de Compras</h1>
                
                {loading ? (
                  <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Cargando órdenes...</p>
                  </div>
                ) : error ? (
                  <div className="error-container">
                    <p className="error-message">⚠️ {error}</p>
                  </div>
                ) : ordenes.length === 0 ? (
                  <div className="empty-orders">
                    <div className="empty-icon">📦</div>
                    <h2>No tienes pedidos aún</h2>
                    <p>¡Comienza a comprar los mejores productos electrónicos!</p>
                    <Link to="/categories" className="btn btn-primary btn-lg">
                      Explorar Productos
                    </Link>
                  </div>
                ) : (
                  <div className="orders-list">
                    {ordenes.map((order) => (
                      <div key={order.id} className="order-card">
                        <div className="order-header">
                          <div className="order-info">
                            <h3>Orden #{order.id}</h3>
                            <p className="order-date">
                              {formatDate(order.fecha_creacion || order.createdAt)}
                            </p>
                          </div>
                          <div className="order-status">
                            <span className={`badge ${getStatusBadgeClass(order.estado)}`}>
                              {getStatusLabel(order.estado)}
                            </span>
                          </div>
                          <div className="order-amount">
                            <p className="total-price">
                              ${order.total?.toLocaleString('es-CL') || '0'}
                            </p>
                          </div>
                          <button
                            className="expand-btn"
                            onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}
                          >
                            {expandedOrder === order.id ? '▼' : '▶'}
                          </button>
                        </div>

                        {expandedOrder === order.id && (
                          <div className="order-details">
                            {/* Detalles del Envío */}
                            <div className="details-section">
                              <h4>Dirección de Envío</h4>
                              <div className="address-info">
                                {order.direccion_envio ? (
                                  <>
                                    <p>
                                      {order.direccion_envio.street}
                                      {order.direccion_envio.apartment && ` ${order.direccion_envio.apartment}`}
                                    </p>
                                    <p>
                                      {order.direccion_envio.city}, {order.direccion_envio.region}
                                    </p>
                                    <p>{order.direccion_envio.zipCode}</p>
                                  </>
                                ) : (
                                  <p>No especificada</p>
                                )}
                              </div>
                            </div>

                            {/* Productos */}
                            {order.items && order.items.length > 0 && (
                              <div className="details-section">
                                <h4>Productos ({order.items.length})</h4>
                                <div className="items-list">
                                  {order.items.map((item, index) => (
                                    <div key={index} className="item-row">
                                      <span className="item-name">
                                        {item.nombre_producto || item.name}
                                      </span>
                                      <span className="item-qty">
                                        x{item.cantidad || item.quantity}
                                      </span>
                                      <span className="item-price">
                                        ${(item.precio_unitario || item.price)?.toLocaleString('es-CL') || '0'}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Resumen */}
                            <div className="details-section">
                              <div className="summary-row">
                                <span>Método de Pago:</span>
                                <span className="capitalize">
                                  {order.metodo_pago?.replace(/_/g, ' ') || 'N/A'}
                                </span>
                              </div>
                              <div className="summary-row total">
                                <span>Total:</span>
                                <span>${order.total?.toLocaleString('es-CL') || '0'}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </main>
          </div>
        </div>
      </section>

      <footer className="main-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h3>Sobre Technova</h3>
              <p>Tu tienda electrónica de confianza con los mejores productos y precios.</p>
            </div>
            <div className="footer-section">
              <h3>Enlaces Rápidos</h3>
              <ul>
                <li><Link to="/">Inicio</Link></li>
                <li><Link to="/categories">Categorías</Link></li>
                <li><Link to="/contact">Contacto</Link></li>
              </ul>
            </div>
            <div className="footer-section">
              <h3>Contacto</h3>
              <p>Email: info@technova.cl</p>
              <p>Teléfono: +56 2 1234 5678</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 Technova. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UserProfile;
