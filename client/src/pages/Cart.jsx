import React from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';

const Cart = () => {
  const { cartItems, updateCartItem, removeFromCart, clearCart, getCartTotal, loading } = useCart();
  const navigate = useNavigate();
  const [checkoutLoading, setCheckoutLoading] = React.useState(false);

  const handleQuantityChange = async (gameId, newQuantity) => {
    if (newQuantity < 1) return;
    await updateCartItem(gameId, newQuantity);
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    
    setCheckoutLoading(true);
    try {
      const response = await ordersAPI.createOrder();
      if (response.data) {
        alert('Order placed successfully!');
        navigate('/orders');
      }
    } catch (error) {
      alert('Failed to place order. Please try again.');
      console.error('Checkout error:', error);
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0074e4]"></div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="text-center py-16">
        <ShoppingBag className="h-24 w-24 text-[#666666] mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-[#cccccc] mb-4">Your cart is empty</h2>
        <p className="text-[#666666] mb-6">Start shopping to add items to your cart</p>
        <button
          onClick={() => navigate('/')}
          className="epic-button"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Shopping Cart</h1>
        <button
          onClick={clearCart}
          className="text-[#ff6b35] hover:text-[#ff8c5a] font-medium transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => (
            <div key={item.gameId} className="bg-[#1a1a1a] p-6 rounded-lg border border-[#333333] shadow-lg">
              <div className="flex items-center space-x-4">
                <img
                  src={item.image || '/api/placeholder/120/120'}
                  alt={item.gameName}
                  className="w-20 h-20 object-cover rounded"
                  onError={(e) => {
                    e.target.src = '/api/placeholder/120/120';
                  }}
                />
                
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2 text-white">{item.gameName}</h3>
                  <p className="text-[#0074e4] font-semibold">${item.price.toFixed(2)}</p>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handleQuantityChange(item.gameId, item.quantity - 1)}
                    className="w-8 h-8 flex items-center justify-center bg-[#333333] hover:bg-[#0074e4] text-white rounded transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  
                  <span className="font-semibold w-8 text-center text-white">{item.quantity}</span>
                  
                  <button
                    onClick={() => handleQuantityChange(item.gameId, item.quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center bg-[#333333] hover:bg-[#0074e4] text-white rounded transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="font-semibold text-lg text-white">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                  <button
                    onClick={() => removeFromCart(item.gameId)}
                    className="text-[#ff6b35] hover:text-[#ff8c5a] mt-2 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="bg-[#1a1a1a] p-6 rounded-lg border border-[#333333] shadow-lg h-fit">
          <h2 className="text-xl font-semibold mb-4 text-white">Order Summary</h2>
          
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-[#cccccc]">
              <span>Subtotal:</span>
              <span>${getCartTotal().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#cccccc]">
              <span>Tax:</span>
              <span>${(getCartTotal() * 0.1).toFixed(2)}</span>
            </div>
            <hr className="my-2 border-[#333333]" />
            <div className="flex justify-between font-semibold text-lg text-white">
              <span>Total:</span>
              <span className="text-[#0074e4]">${(getCartTotal() * 1.1).toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={checkoutLoading}
            className="w-full epic-button disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {checkoutLoading ? 'Processing...' : 'Proceed to Checkout'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;