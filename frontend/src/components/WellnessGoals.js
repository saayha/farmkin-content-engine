import { useState } from 'react';

const BASE_GOALS = [
  { id: 'gut-health', label: 'Better gut health', icon: '🦠' },
  { id: 'sleep', label: 'Better sleep', icon: '😴' },
  { id: 'mood', label: 'Better mood', icon: '😊' },
  { id: 'immunity', label: 'Immunity boost', icon: '🛡️' },
  { id: 'weight', label: 'Weight management', icon: '⚖️' },
  { id: 'skin-hair', label: 'Skin & hair health', icon: '✨' },
  { id: 'diabetes', label: 'Diabetes friendly option', icon: '🩺' }
];

const FEMALE_GOAL = { id: 'periods', label: 'Better time during periods', icon: '🌸' };

const WellnessGoals = ({ onSubmit, gender }) => {
  const [selected, setSelected] = useState([]);

  const showPeriodGoal = gender === 'Female';
  const allGoals = showPeriodGoal ? [...BASE_GOALS, FEMALE_GOAL] : BASE_GOALS;

  const handleToggle = (goalId) => {
    setSelected(prev => {
      if (prev.includes(goalId)) {
        return prev.filter(id => id !== goalId);
      } else {
        return [...prev, goalId];
      }
    });
  };

  const handleSubmit = () => {
    if (selected.length > 0) {
      const selectedGoals = allGoals
        .filter(g => selected.includes(g.id))
        .map(g => g.label);
      onSubmit(selectedGoals);
    }
  };

  return (
    <div className="screen-container" data-testid="wellness-goals-screen">
      <h2 className="screen-title">What are your wellness goals?</h2>
      <p className="screen-subtitle">Select all that apply - we'll create a personalized mix for you</p>
      
      <div className="card-grid card-grid-3">
        {allGoals.map((goal) => (
          <div
            key={goal.id}
            className={`option-card ${selected.includes(goal.id) ? 'selected' : ''}`}
            onClick={() => handleToggle(goal.id)}
            data-testid={`goal-${goal.id}`}
          >
            <div className="option-icon">{goal.icon}</div>
            <div className="option-title">{goal.label}</div>
          </div>
        ))}
      </div>

      <div className="btn-container">
        <button 
          className="btn btn-primary" 
          onClick={handleSubmit}
          disabled={selected.length === 0}
          data-testid="goals-submit-btn"
        >
          Get Recommendation
        </button>
      </div>
    </div>
  );
};

export default WellnessGoals;
