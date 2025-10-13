import './Payment.css';

const Payment = ({ orderData, onComplete, onCancel }) => {
  return (
    <div className="screen-container payment-container" data-testid="payment-screen">
      <h2 className="screen-title">Complete Payment</h2>
      <p className="screen-subtitle">Scan the QR code to pay</p>

      {/* Order Info */}
      <div className="payment-info">
        <div className="payment-detail">
          <span className="payment-label">Order ID:</span>
          <span className="payment-value" data-testid="payment-order-id">{orderData.order_id}</span>
        </div>
        <div className="payment-detail">
          <span className="payment-label">Amount to Pay:</span>
          <span className="payment-amount" data-testid="payment-amount">₹{orderData.grand_total.toFixed(2)}</span>
        </div>
      </div>

      {/* Placeholder QR Code */}
      <div className="qr-container">
        <div className="qr-placeholder" data-testid="qr-code">
          <div className="qr-icon">📱</div>
          <div className="qr-text">Scan this UPI QR</div>
          <div className="qr-note">(Demo Mode)</div>
        </div>
      </div>

      <div className="payment-instructions">
        <p>✔️ Open your UPI app (Google Pay, PhonePe, Paytm)</p>
        <p>✔️ Scan the QR code above</p>
        <p>✔️ Complete the payment</p>
        <p>✔️ Click "I Have Paid" below</p>
      </div>

      <div className="btn-container">
        <button 
          className="btn btn-secondary" 
          onClick={onCancel}
          data-testid="payment-cancel-btn"
        >
          Cancel
        </button>
        <button 
          className="btn btn-primary" 
          onClick={onComplete}
          data-testid="payment-complete-btn"
        >
          I Have Paid
        </button>
      </div>
    </div>
  );
};

export default Payment;
