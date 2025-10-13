import { useState } from 'react';
import { jsPDF } from 'jspdf';
import './Confirmation.css';

const Confirmation = ({ orderData, onStartNew }) => {
  const [downloading, setDownloading] = useState(false);

  const generateKOT = () => {
    setDownloading(true);
    
    try {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('Farmkin Shop-in-Shop', 105, 20, { align: 'center' });
      
      doc.setFontSize(16);
      doc.text('Kitchen Order Ticket (KOT)', 105, 30, { align: 'center' });
      
      // Order ID and Timestamp
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Order ID: ${orderData.order_id}`, 20, 45);
      
      const date = new Date(orderData.timestamp);
      doc.text(`Date: ${date.toLocaleString()}`, 20, 52);
      
      // Divider
      doc.line(20, 57, 190, 57);
      
      // Customer Details
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Customer Details', 20, 67);
      
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text(`Name: ${orderData.customer.name}`, 20, 75);
      doc.text(`Phone: ${orderData.customer.phone}`, 20, 82);
      if (orderData.customer.email) {
        doc.text(`Email: ${orderData.customer.email}`, 20, 89);
      }
      
      // Items Section
      let yPos = orderData.customer.email ? 100 : 93;
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('Order Items', 20, yPos);
      
      yPos += 10;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Item Code', 20, yPos);
      doc.text('Product Name', 50, yPos);
      doc.text('Quantity', 125, yPos);
      doc.text('Price', 155, yPos);
      
      yPos += 7;
      doc.setFont('helvetica', 'normal');
      
      orderData.items.forEach((item) => {
        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }
        
        doc.text(item.code, 20, yPos);
        
        // Wrap long product names
        const name = item.name.length > 30 ? item.name.substring(0, 27) + '...' : item.name;
        doc.text(name, 50, yPos);
        
        doc.text(`${item.quantity_grams}g`, 125, yPos);
        doc.text(`Rs ${item.line_total.toFixed(2)}`, 155, yPos);
        yPos += 7;
      });
      
      // Duration
      yPos += 5;
      doc.setFont('helvetica', 'bold');
      doc.text(`Duration: ${orderData.duration_weeks} Week(s)`, 20, yPos);
      
      // Grand Total
      yPos += 10;
      doc.line(20, yPos, 190, yPos);
      yPos += 8;
      doc.setFontSize(14);
      doc.text(`Grand Total: Rs ${orderData.grand_total.toFixed(2)}`, 20, yPos);
      
      // Footer
      yPos += 15;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'italic');
      doc.text('Thank you for choosing Farmkin!', 105, yPos, { align: 'center' });
      doc.text('Please collect your order at the counter.', 105, yPos + 7, { align: 'center' });
      
      // Save PDF
      doc.save(`Farmkin_KOT_${orderData.order_id}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const exportToCSV = () => {
    try {
      const headers = ['Order ID', 'Customer Name', 'Phone', 'Item Code', 'Item Name', 'Quantity (g)', 'Duration (weeks)', 'Line Total', 'Grand Total', 'Timestamp'];
      
      const rows = orderData.items.map(item => [
        orderData.order_id,
        orderData.customer.name,
        orderData.customer.phone,
        item.code,
        item.name,
        item.quantity_grams,
        orderData.duration_weeks,
        item.line_total.toFixed(2),
        orderData.grand_total.toFixed(2),
        new Date(orderData.timestamp).toLocaleString()
      ]);
      
      let csvContent = headers.join(',') + '\n';
      rows.forEach(row => {
        csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
      });
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Farmkin_Order_${orderData.order_id}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting CSV:', error);
      alert('Failed to export CSV. Please try again.');
    }
  };

  return (
    <div className="screen-container confirmation-container" data-testid="confirmation-screen">
      <div className="success-icon">✅</div>
      <h2 className="screen-title">Payment Received!</h2>
      <p className="screen-subtitle">Your order has been confirmed</p>

      {/* Order Summary */}
      <div className="confirmation-summary">
        <div className="confirmation-detail">
          <span className="confirmation-label">Order ID:</span>
          <span className="confirmation-value" data-testid="confirmation-order-id">{orderData.order_id}</span>
        </div>
        <div className="confirmation-detail">
          <span className="confirmation-label">Customer:</span>
          <span className="confirmation-value">{orderData.customer.name}</span>
        </div>
        <div className="confirmation-detail">
          <span className="confirmation-label">Phone:</span>
          <span className="confirmation-value">{orderData.customer.phone}</span>
        </div>
        <div className="confirmation-detail">
          <span className="confirmation-label">Total Amount:</span>
          <span className="confirmation-amount">₹{orderData.grand_total.toFixed(2)}</span>
        </div>
      </div>

      {/* Collection Notice */}
      <div className="collection-notice">
        🌿 Please collect your order at the counter
      </div>

      {/* Action Buttons */}
      <div className="btn-container">
        <button 
          className="btn btn-primary" 
          onClick={generateKOT}
          disabled={downloading}
          data-testid="download-kot-btn"
        >
          {downloading ? 'Generating...' : '💾 Download KOT (PDF)'}
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={exportToCSV}
          data-testid="export-csv-btn"
        >
          📄 Export Order (CSV)
        </button>
      </div>

      <div className="btn-container" style={{ marginTop: '1rem' }}>
        <button 
          className="btn btn-primary" 
          onClick={onStartNew}
          data-testid="start-new-btn"
        >
          Start New Order
        </button>
      </div>
    </div>
  );
};

export default Confirmation;
