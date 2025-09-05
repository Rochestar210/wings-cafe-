// src/components/Sales.jsx
import React, { useState, useEffect } from 'react';
import { getProducts, updateProduct } from '../services/api';

const Sales = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [salesHistory, setSalesHistory] = useState([]);

  // Load products
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error("Failed to load products:", error);
      }
    };
    loadProducts();
  }, []);

  // Handle sale
  const handleSell = async () => {
    if (!selectedProduct) {
      alert("Please select a product");
      return;
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      alert("Please enter a valid quantity");
      return;
    }

    if (qty > selectedProduct.quantity) {
      alert(`Insufficient stock! Only ${selectedProduct.quantity} available.`);
      return;
    }

    // Deduct stock
    const updatedProduct = {
      ...selectedProduct,
      quantity: selectedProduct.quantity - qty
    };

    try {
      await updateProduct(selectedProduct.id, updatedProduct);

      // Add to sales history
      const saleRecord = {
        id: Date.now(), // simple unique ID
        productName: selectedProduct.name,
        quantity: qty,
        price: selectedProduct.price,
        total: (selectedProduct.price * qty).toFixed(2),
        date: new Date().toLocaleString()
      };

      setSalesHistory(prev => [saleRecord, ...prev]);

      // Refresh product list
      const updatedProducts = await getProducts();
      setProducts(updatedProducts);

      // Reset form
      setSelectedProduct(null);
      setQuantity(1);

      alert(`✅ Sale recorded! ${qty} x ${selectedProduct.name} sold for $${saleRecord.total}`);
    } catch (error) {
      alert("Error recording sale: " + error.message);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>💰 Sales Module</h2>
      <div style={{
        background: '#f8f9fa',
        padding: '20px',
        borderRadius: '8px',
        marginBottom: '30px'
      }}>
        <h3>🛒 Record a Sale</h3>
        <div style={{ marginBottom: '15px' }}>
          <label>Select Product:</label><br />
          <select
            value={selectedProduct?.id || ''}
            onChange={(e) => {
              const productId = e.target.value;
              const product = products.find(p => p.id === productId);
              setSelectedProduct(product || null);
            }}
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          >
            <option value="">-- Select a product --</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} - ${p.price} (Stock: {p.quantity})
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Quantity:</label><br />
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>

        <button
          onClick={handleSell}
          disabled={!selectedProduct}
          style={{
            background: selectedProduct ? '#007bff' : '#6c757d',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            cursor: selectedProduct ? 'pointer' : 'not-allowed',
            borderRadius: '5px'
          }}
        >
          💰 Complete Sale
        </button>
      </div>

      {/* Sales History */}
      <div>
        <h3>📜 Recent Sales</h3>
        {salesHistory.length === 0 ? (
          <p>No sales recorded yet.</p>
        ) : (
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            marginTop: '10px'
          }}>
            <thead>
              <tr style={{ background: '#007bff', color: 'white' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>Product</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Qty</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Price</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Total</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {salesHistory.map(sale => (
                <tr key={sale.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px' }}>{sale.productName}</td>
                  <td style={{ padding: '10px' }}>{sale.quantity}</td>
                  <td style={{ padding: '10px' }}>${sale.price}</td>
                  <td style={{ padding: '10px' }}>${sale.total}</td>
                  <td style={{ padding: '10px' }}>{sale.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Sales;