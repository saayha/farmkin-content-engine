import { useState, useEffect } from 'react';
import axios from 'axios';
import './Recommendation.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Recommendation = ({ goals, gender, onConfirm }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantities, setQuantities] = useState({});
  const [duration, setDuration] = useState(2);
  const [showAlternatives, setShowAlternatives] = useState(null);
  const [alternatives, setAlternatives] = useState({});

  const DURATION_OPTIONS = [1, 2, 3, 4, 8];

  useEffect(() => {
    fetchRecommendation();
  }, []);

  // Update quantities when duration changes
  useEffect(() => {
    if (items.length > 0) {
      updateQuantitiesForDuration(duration);
    }
  }, [duration]);

  const updateQuantitiesForDuration = (weeks) => {
    // Base quantity is 200g for 2 weeks
    // Scale proportionally: quantity = (weeks / 2) * 200
    const baseQuantity = 200;
    const baseWeeks = 2;
    const scaledQuantity = Math.round((weeks / baseWeeks) * baseQuantity);
    
    const newQuantities = {};
    items.forEach(item => {
      newQuantities[item.code] = scaledQuantity;
    });
    setQuantities(newQuantities);
  };

  const fetchRecommendation = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(`${API}/recommendations`, {
        goals,
        gender
      });
      
      const recommendedItems = response.data.items;
      setItems(recommendedItems);
      
      // Set default quantities based on current duration (200g for 2 weeks as base)
      const baseQuantity = 200;
      const baseWeeks = 2;
      const scaledQuantity = Math.round((duration / baseWeeks) * baseQuantity);
      
      const defaultQuantities = {};
      recommendedItems.forEach(item => {
        defaultQuantities[item.code] = scaledQuantity;
      });
      setQuantities(defaultQuantities);
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      setError('Failed to load recommendations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadAlternatives = async (category, currentCode) => {
    try {
      const response = await axios.get(`${API}/alternatives/${category}?exclude=${currentCode}`);
      setAlternatives(prev => ({
        ...prev,
        [category]: response.data.alternatives
      }));
    } catch (err) {
      console.error('Error loading alternatives:', err);
    }
  };

  const handleQuantityChange = (code, delta) => {
    setQuantities(prev => {
      const current = prev[code] || 200;
      const newValue = current + delta;
      if (newValue < 50) return prev;
      if (newValue > 1000) return prev;
      return { ...prev, [code]: newValue };
    });
  };

  const handleSwapItem = (oldItem, newItem) => {
    setItems(prev => prev.map(item => 
      item.code === oldItem.code ? { ...newItem, category: oldItem.category, rationale: oldItem.rationale } : item
    ));
    setShowAlternatives(null);
  };

  const handleProceed = () => {
    const itemsWithQuantity = items.map(item => ({
      ...item,
      quantity_grams: quantities[item.code] || 200
    }));
    onConfirm(itemsWithQuantity.map(item => ({
      ...item,
      duration_weeks: duration
    })));
  };

  if (loading) {
    return (
      <div className="screen-container">
        <div className="loading-spinner">Loading your personalized mix...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="screen-container">
        <div className="error-box">{error}</div>
        <div className="btn-container">
          <button className="btn btn-primary" onClick={fetchRecommendation}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-container" data-testid="recommendation-screen">
      <h2 className="screen-title">Your Personalized Mix</h2>
      <p className="screen-subtitle">Handpicked for your wellness goals</p>
      
      {/* Duration Selector */}
      <div className="duration-selector">
        <label className="duration-label">Select Duration:</label>
        <div className="duration-options">
          {DURATION_OPTIONS.map(weeks => (
            <button
              key={weeks}
              className={`duration-btn ${duration === weeks ? 'active' : ''}`}
              onClick={() => setDuration(weeks)}
              data-testid={`duration-${weeks}`}
            >
              {weeks} Week{weeks > 1 ? 's' : ''}
            </button>
          ))}
        </div>
        <div style={{ 
          marginTop: '1rem', 
          fontSize: '0.95rem', 
          color: 'var(--text-light)',
          fontStyle: 'italic' 
        }}>
          💡 Quantities adjust automatically based on duration
        </div>
      </div>

      {/* Product Cards */}
      <div className="product-grid">
        {items.map((item) => (
          <div key={item.code} className="product-card" data-testid={`product-${item.code}`}>
            <div className="product-header">
              <div className="product-category-badge">
                {item.category === 'dates' ? '🌴 Date' : 
                 item.category === 'dryFruits' ? '🍇 Dry Fruit' : 
                 item.category === 'nuts' ? '🥜 Nut' : '🌱 Seed'}
              </div>
            </div>
            
            <div className="product-name">{item.name}</div>
            <div className="product-code">Code: {item.code}</div>
            <div className="product-price">₹{item.mrp}/kg</div>
            <div className="product-rationale">{item.rationale}</div>
            
            {/* Quantity Control */}
            <div className="quantity-control">
              <button 
                className="quantity-btn"
                onClick={() => handleQuantityChange(item.code, -50)}
                disabled={quantities[item.code] <= 50}
                data-testid={`decrease-${item.code}`}
              >
                -
              </button>
              <div className="quantity-display" data-testid={`quantity-${item.code}`}>
                {quantities[item.code] || 200}g
              </div>
              <button 
                className="quantity-btn"
                onClick={() => handleQuantityChange(item.code, 50)}
                disabled={quantities[item.code] >= 1000}
                data-testid={`increase-${item.code}`}
              >
                +
              </button>
            </div>

            {/* Price for selected quantity and duration */}
            <div className="item-total-price">
              Total: ₹{((quantities[item.code] / 1000) * item.mrp * (duration / 2)).toFixed(2)}
            </div>

            {/* Suggest Alternatives Button */}
            <button 
              className="btn-alternatives"
              onClick={() => {
                if (showAlternatives === item.code) {
                  setShowAlternatives(null);
                } else {
                  setShowAlternatives(item.code);
                  if (!alternatives[item.category]) {
                    loadAlternatives(item.category, item.code);
                  }
                }
              }}
              data-testid={`alternatives-${item.code}`}
            >
              {showAlternatives === item.code ? 'Hide Alternatives' : 'Suggest Alternatives'}
            </button>

            {/* Alternatives List */}
            {showAlternatives === item.code && alternatives[item.category] && (
              <div className="alternatives-list">
                {alternatives[item.category].slice(0, 5).map(alt => (
                  <div 
                    key={alt.code} 
                    className="alternative-item"
                    onClick={() => handleSwapItem(item, alt)}
                    data-testid={`alt-${alt.code}`}
                  >
                    <div className="alt-name">{alt.name}</div>
                    <div className="alt-price">₹{alt.mrp}/kg</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="btn-container">
        <button 
          className="btn btn-secondary" 
          onClick={fetchRecommendation}
          data-testid="suggest-another-btn"
        >
          Suggest Another Mix
        </button>
        <button 
          className="btn btn-primary" 
          onClick={handleProceed}
          data-testid="proceed-to-order-btn"
        >
          Proceed to Order
        </button>
      </div>
    </div>
  );
};

export default Recommendation;
