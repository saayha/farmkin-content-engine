import { useState } from 'react';
import '@/App.css';
import CustomerDetails from './components/CustomerDetails';
import ReasonSelect from './components/ReasonSelect';
import WellnessGoals from './components/WellnessGoals';
import Recommendation from './components/Recommendation';
import OrderSummary from './components/OrderSummary';
import Payment from './components/Payment';
import Confirmation from './components/Confirmation';

function App() {
  const [step, setStep] = useState(1);
  const [customerData, setCustomerData] = useState(null);
  const [reason, setReason] = useState('');
  const [goals, setGoals] = useState([]);
  const [recommendedItems, setRecommendedItems] = useState([]);
  const [orderData, setOrderData] = useState(null);

  const totalSteps = 5;

  const handleCustomerSubmit = (data) => {
    setCustomerData(data);
    setStep(2);
  };

  const handleReasonSubmit = (selectedReason) => {
    setReason(selectedReason);
    setStep(3);
  };

  const handleGoalsSubmit = (selectedGoals) => {
    setGoals(selectedGoals);
    setStep(4);
  };

  const handleRecommendationConfirm = (items) => {
    setRecommendedItems(items);
    setStep(5);
  };

  const handleOrderConfirm = (order) => {
    setOrderData(order);
    setStep(6); // Payment screen
  };

  const handlePaymentComplete = () => {
    setStep(7); // Confirmation screen
  };

  const handleBackToGoals = () => {
    setStep(3);
  };

  const handleBackToRecommendation = () => {
    setStep(4);
  };

  const handleStartNew = () => {
    setStep(1);
    setCustomerData(null);
    setReason('');
    setGoals([]);
    setRecommendedItems([]);
    setOrderData(null);
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo-section">
            <div className="logo-icon">🌿</div>
            <h1 className="logo-text">Farmkin</h1>
          </div>
          {step <= 5 && (
            <div className="step-indicator">
              <span className="step-text">Step {step} of {totalSteps}</span>
              <div className="step-progress">
                <div 
                  className="step-progress-bar" 
                  style={{ width: `${(step / totalSteps) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {step === 1 && (
          <CustomerDetails onSubmit={handleCustomerSubmit} />
        )}
        {step === 2 && (
          <ReasonSelect onSubmit={handleReasonSubmit} />
        )}
        {step === 3 && (
          <WellnessGoals 
            onSubmit={handleGoalsSubmit} 
            gender={customerData?.gender}
          />
        )}
        {step === 4 && (
          <Recommendation 
            goals={goals}
            gender={customerData?.gender}
            onConfirm={handleRecommendationConfirm}
          />
        )}
        {step === 5 && (
          <OrderSummary 
            customer={customerData}
            reason={reason}
            goals={goals}
            items={recommendedItems}
            onConfirm={handleOrderConfirm}
            onBackToGoals={handleBackToGoals}
            onBackToRecommendation={handleBackToRecommendation}
          />
        )}
        {step === 6 && (
          <Payment 
            orderData={orderData}
            onComplete={handlePaymentComplete}
            onCancel={() => setStep(5)}
          />
        )}
        {step === 7 && (
          <Confirmation 
            orderData={orderData}
            onStartNew={handleStartNew}
          />
        )}
      </main>
    </div>
  );
}

export default App;
