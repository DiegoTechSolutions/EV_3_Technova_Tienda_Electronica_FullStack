import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ordenesService } from '../../services/api';
import './PaymentResult.css';

export default function PaymentResult() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [paymentStatus, setPaymentStatus] = useState('loading');
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const confirmPayment = async () => {
      try {
        console.log('🔍 PaymentResult iniciado');
        console.log('📍 URL params:', Object.fromEntries(searchParams));

        // Obtener el token de la URL (Transbank envía como token_ws)
        const token = searchParams.get('token_ws');
        const orderId = searchParams.get('orderId');

        console.log('🔐 Token de Transbank:', token);
        console.log('📦 ID de Orden:', orderId);

        if (!token && !orderId) {
          console.error('❌ No hay token ni orderId en URL');
          setError('No se encontró información de transacción');
          setPaymentStatus('error');
          return;
        }

        // Confirmar el pago con el backend
        console.log('📡 Enviando confirmación de pago...');
        const response = await ordenesService.confirmarPagoTransbank(token);

        console.log('✅ Respuesta del servidor:', response);

        if (response.success) {
          setPaymentDetails(response.data);
          
          // Determinar si el pago fue exitoso basado en el estado de la orden
          const estado = response.data.estado?.toLowerCase();
          if (estado === 'pagado' || estado === 'aprobado') {
            console.log('✅ Pago exitoso');
            setPaymentStatus('success');
          } else {
            console.log('❌ Pago fallido o pendiente:', estado);
            setPaymentStatus('failed');
            setError(`El pago está en estado: ${response.data.estado}`);
          }
        } else {
          console.error('❌ Error en respuesta:', response);
          setPaymentStatus('error');
          setError(response.message || 'Error al confirmar el pago');
        }
      } catch (err) {
        console.error('❌ Error confirmando pago:', err);
        setPaymentStatus('error');
        setError(err.message || 'Error al procesar el pago');
      }
    };

    confirmPayment();
  }, [searchParams]);

  return (
    <div className="payment-result-container">
      {paymentStatus === 'loading' && (
        <div className="loading">
          <div className="spinner"></div>
          <h2>Procesando tu pago...</h2>
          <p>Por favor espera mientras confirmamos tu transacción</p>
        </div>
      )}

      {paymentStatus === 'success' && (
        <div className="success">
          <div className="success-icon">✓</div>
          <h2>¡Pago Exitoso!</h2>
          <p>Tu pago ha sido procesado correctamente</p>
          
          {paymentDetails && (
            <div className="payment-details">
              <div className="detail-row">
                <span className="label">Número de Orden:</span>
                <span className="value">{paymentDetails.ordenId}</span>
              </div>
              <div className="detail-row">
                <span className="label">Monto Total:</span>
                <span className="value">${(paymentDetails.total ?? paymentDetails.montoTotal)?.toLocaleString('es-CL')}</span>
              </div>
              <div className="detail-row">
                <span className="label">Método de Pago:</span>
                <span className="value">{(paymentDetails.metodo_pago ?? paymentDetails.metodoPago) === 'transbank' ? 'Transbank Webpay Plus' : (paymentDetails.metodo_pago ?? paymentDetails.metodoPago)}</span>
              </div>
              <div className="detail-row">
                <span className="label">Estado:</span>
                <span className="value status-success">{paymentDetails.estado}</span>
              </div>
            </div>
          )}

          <div className="actions">
            <button className="btn-primary" onClick={() => navigate('/orders')}>
              Ver mis Órdenes
            </button>
            <button className="btn-secondary" onClick={() => navigate('/home')}>
              Volver a Inicio
            </button>
          </div>
        </div>
      )}

      {paymentStatus === 'failed' && (
        <div className="failed">
          <div className="failed-icon">✕</div>
          <h2>Pago Rechazado</h2>
          <p>{error}</p>
          
          {paymentDetails && (
            <div className="payment-details">
              <div className="detail-row">
                <span className="label">Número de Orden:</span>
                <span className="value">{paymentDetails.ordenId}</span>
              </div>
              <div className="detail-row">
                <span className="label">Monto:</span>
                <span className="value">${paymentDetails.total?.toLocaleString('es-CL')}</span>
              </div>
              <div className="detail-row">
                <span className="label">Estado:</span>
                <span className="value status-failed">{paymentDetails.estado}</span>
              </div>
            </div>
          )}

          <div className="actions">
            <button className="btn-primary" onClick={() => navigate('/checkout')}>
              Intentar de Nuevo
            </button>
            <button className="btn-secondary" onClick={() => navigate('/cart')}>
              Volver al Carrito
            </button>
          </div>
        </div>
      )}

      {paymentStatus === 'error' && (
        <div className="error">
          <div className="error-icon">⚠</div>
          <h2>Error en la Transacción</h2>
          <p>{error}</p>

          <div className="actions">
            <button className="btn-primary" onClick={() => navigate('/checkout')}>
              Volver a Checkout
            </button>
            <button className="btn-secondary" onClick={() => navigate('/home')}>
              Ir a Inicio
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
