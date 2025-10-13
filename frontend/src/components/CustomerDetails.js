import { useState } from 'react';

const CustomerDetails = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    gender: ''
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Please enter a valid 10-digit phone number';
    }
    
    if (!formData.gender) {
      newErrors.gender = 'Please select gender';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(formData);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="screen-container" data-testid="customer-details-screen">
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <img 
          src="/farmkin-logo.png" 
          alt="Farmkin Logo" 
          style={{ 
            height: '100px', 
            width: 'auto', 
            marginBottom: '1.5rem',
            objectFit: 'contain',
            display: 'block',
            margin: '0 auto 1.5rem auto'
          }} 
        />
      </div>
      <h2 className="screen-title">Welcome to Farmkin</h2>
      <p className="screen-subtitle">Let's start with your details</p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Name *</label>
          <input
            type="text"
            className="form-input"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            data-testid="customer-name-input"
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Phone Number *</label>
          <input
            type="tel"
            className="form-input"
            placeholder="Enter 10-digit mobile number"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            maxLength={10}
            data-testid="customer-phone-input"
          />
          {errors.phone && <span className="error-message">{errors.phone}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Email (Optional)</label>
          <input
            type="email"
            className="form-input"
            placeholder="Enter your email"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            data-testid="customer-email-input"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Gender *</label>
          <div className="radio-group">
            <div className="radio-option">
              <input
                type="radio"
                id="gender-male"
                name="gender"
                value="Male"
                className="radio-input"
                checked={formData.gender === 'Male'}
                onChange={(e) => handleChange('gender', e.target.value)}
                data-testid="gender-male"
              />
              <label htmlFor="gender-male" className="radio-label">Male</label>
            </div>
            <div className="radio-option">
              <input
                type="radio"
                id="gender-female"
                name="gender"
                value="Female"
                className="radio-input"
                checked={formData.gender === 'Female'}
                onChange={(e) => handleChange('gender', e.target.value)}
                data-testid="gender-female"
              />
              <label htmlFor="gender-female" className="radio-label">Female</label>
            </div>
            <div className="radio-option">
              <input
                type="radio"
                id="gender-other"
                name="gender"
                value="Other"
                className="radio-input"
                checked={formData.gender === 'Other'}
                onChange={(e) => handleChange('gender', e.target.value)}
                data-testid="gender-other"
              />
              <label htmlFor="gender-other" className="radio-label">Other</label>
            </div>
          </div>
          {errors.gender && <span className="error-message">{errors.gender}</span>}
        </div>

        <div className="btn-container">
          <button type="submit" className="btn btn-primary" data-testid="customer-submit-btn">
            Next - Choose Purpose
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomerDetails;
