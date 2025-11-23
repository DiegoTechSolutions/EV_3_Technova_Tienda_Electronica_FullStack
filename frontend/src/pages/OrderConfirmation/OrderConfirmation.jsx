import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './OrderConfirmation.css';

const OrderConfirmation = ({ orderData }) => {
  const navigate = useNavigate();
  const [showCheckmark, setShowCheckmark] = useState(false);

  useEffect(() => {
    // Mostrar animación del checkmark después de un pequeño delay
    const timer = setTimeout(() => {
      setShowCheckmark(true);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  const handleContinue = () => {
    navigate('/');
  };

  const handleViewOrders = () => {
    navigate('/profile/orders');
  };

  return (
    <div className="order-confirmation-overlay">
      <div className="confirmation-modal">
        <div className={`checkmark-container ${showCheckmark ? 'show' : ''}`}>
          <svg className="checkmark" viewBox="0 0 52 52">
            <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none" />
            <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
          </svg>
        </div>

        <div className="confirmation-content">
          <h1>¡Compra Completada!</h1>
          <p className="success-message">Tu pedido ha sido procesado exitosamente.</p>
          
          {orderData && (
            <div className="order-details">
              <div className="detail-item">
                <span className="detail-label">Número de Orden:</span>
                <span className="detail-value">{orderData.orderId || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Total:</span>
                <span className="detail-value">
                  ${orderData.total?.toLocaleString('es-CL') || '0'}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Fecha:</span>
                <span className="detail-value">
                  {new Date().toLocaleDateString('es-CL')}
                </span>
              </div>
            </div>
          )}

          <p className="info-text">
            Hemos enviado la confirmación a tu correo electrónico. 
            Puedes ver todos tus pedidos en tu perfil.
          </p>

          <div className="confirmation-actions">
            <button className="btn btn-primary btn-lg" onClick={handleViewOrders}>
              Ver Mis Pedidos
            </button>
            <button className="btn btn-outline btn-lg" onClick={handleContinue}>
              Continuar Comprando
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
