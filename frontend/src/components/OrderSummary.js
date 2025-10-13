import { useState } from 'react';
import axios from 'axios';
import './OrderSummary.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const OrderSummary = ({ customer, reason, goals, items, onConfirm, onBackToGoals, onBackToRecommendation }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Assuming all items have the same duration (from recommendation screen)
  const durationWeeks = items[0]?.duration_weeks || 2;

  const calculateLineTotal = (item) => {
    const quantityKg = item.quantity_grams / 1000;
    const pricePerDuration = quantityKg * item.mrp * (durationWeeks / 2);
    return pricePerDuration;
  };

  const grandTotal = items.reduce((sum, item) => sum + calculateLineTotal(item), 0);

  const handleConfirmOrder = async () => {
    setLoading(true);
    setError('');
    
    try {
      const orderItems = items.map(item => ({
        code: item.code,
        name: item.name,
        category: item.category,
        quantity_grams: item.quantity_grams,
        mrp_per_kg: item.mrp,
        line_total: calculateLineTotal(item)
      }));

      const response = await axios.post(`${API}/orders`, {
        customer,
        reason,
        goals,
        items: orderItems,
        duration_weeks: durationWeeks,
        grand_total: grandTotal
      });

      onConfirm(response.data);
    } catch (err) {
      console.error('Error creating order:', err);
      setError('Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="screen-container" data-testid="order-summary-screen">
      <h2 className="screen-title">Order Summary</h2>
      <p className="screen-subtitle">Review your personalized wellness package</p>

      {error && <div className="error-box">{error}</div>}

      {/* Customer Details */}
      <div className="summary-section">
        <h3 className="summary-section-title">Customer Details</h3>
        <div className="summary-details">
          <div className="detail-row">
            <span className="detail-label">Name:</span>
            <span className="detail-value">{customer.name}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Phone:</span>
            <span className="detail-value">{customer.phone}</span>
          </div>
          {customer.email && (
            <div className="detail-row">
              <span className="detail-label">Email:</span>
              <span className="detail-value">{customer.email}</span>
            </div>
          )}
          <div className="detail-row">
            <span className="detail-label">Gender:</span>
            <span className="detail-value">{customer.gender}</span>
          </div>
        </div>
      </div>

      {/* Purchase Reason */}
      <div className="summary-section">
        <h3 className="summary-section-title">Reason for Purchase</h3>
        <div className="reason-badge">{reason}</div>
      </div>

      {/* Wellness Goals */}
      <div className="summary-section">
        <h3 className="summary-section-title">Selected Wellness Goals</h3>
        <div className="goals-list">
          {goals.map((goal, idx) => (
            <span key={idx} className="goal-badge">{goal}</span>
          ))}
        </div>
        <button className="btn-link" onClick={onBackToGoals} data-testid="edit-goals-btn">
          Edit Goals
        </button>
      </div>

      {/* Order Items */}
      <div className="summary-section">
        <h3 className="summary-section-title">Your Personalized Mix</h3>
        <div className="order-items">
          {items.map((item) => (
            <div key={item.code} className="order-item" data-testid={`order-item-${item.code}`}>
              <div className="item-info">
                <div className="item-name">{item.name}</div>
                <div className="item-code">Code: {item.code}</div>
              </div>
              <div className="item-details">
                <div className="item-quantity">{item.quantity_grams}g</div>
                <div className="item-price">₹{item.mrp}/kg</div>
                <div className="item-line-total">₹{calculateLineTotal(item).toFixed(2)}</div>
              </div>
            </div>
          ))}
        </div>
        <button className="btn-link" onClick={onBackToRecommendation} data-testid="edit-items-btn">
          Edit Items
        </button>
      </div>

      {/* Duration */}
      <div className="summary-section">
        <div className="detail-row">
          <span className="detail-label">Duration:</span>
          <span className="detail-value-highlight">{durationWeeks} Week{durationWeeks > 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Pricing Breakdown */}
      <div className="summary-section pricing-section">
        <h3 className="summary-section-title">Pricing Breakdown</h3>
        <div className="pricing-note">
          Formula: (Quantity in kg) × MRP/kg × (Duration / 2 weeks)
        </div>
        <div className="grand-total">
          <span className="total-label">Grand Total:</span>
          <span className="total-value" data-testid="grand-total">₹{grandTotal.toFixed(2)}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="btn-container">
        <button 
          className="btn btn-primary" 
          onClick={handleConfirmOrder}
          disabled={loading}
          data-testid="pay-btn"
        >
          {loading ? 'Processing...' : 'Pay (Scan QR)'}
        </button>
      </div>
    </div>
  );
};

export default OrderSummary;
