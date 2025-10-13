import { useState } from 'react';

const REASONS = [
  { id: 'healthy-snack', label: 'Looking for a healthy snack', icon: '🥗' },
  { id: 'browsing', label: 'Simply browsing', icon: '👀' },
  { id: 'for-kids', label: 'For Kids', icon: '🧒' },
  { id: 'for-guests', label: 'For Guests', icon: '🤝' },
  { id: 'doctor-recommended', label: 'Doctor recommended', icon: '👨‍⚕️' }
];

const ReasonSelect = ({ onSubmit }) => {
  const [selected, setSelected] = useState('');

  const handleSelect = (reasonId) => {
    setSelected(reasonId);
  };

  const handleSubmit = () => {
    if (selected) {
      const reason = REASONS.find(r => r.id === selected);
      onSubmit(reason.label);
    }
  };

  return (
    <div className="screen-container" data-testid="reason-select-screen">
      <h2 className="screen-title">What brings you here today?</h2>
      <p className="screen-subtitle">Help us understand your needs better</p>
      
      <div className="card-grid card-grid-2">
        {REASONS.map((reason) => (
          <div
            key={reason.id}
            className={`option-card ${selected === reason.id ? 'selected' : ''}`}
            onClick={() => handleSelect(reason.id)}
            data-testid={`reason-${reason.id}`}
          >
            <div className="option-icon">{reason.icon}</div>
            <div className="option-title">{reason.label}</div>
          </div>
        ))}
      </div>

      <div className="btn-container">
        <button 
          className="btn btn-primary" 
          onClick={handleSubmit}
          disabled={!selected}
          data-testid="reason-submit-btn"
        >
          Next - Wellness Goals
        </button>
      </div>
    </div>
  );
};

export default ReasonSelect;
