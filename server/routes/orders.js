const express = require('express');
const Order = require('../models/Order');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Create order (purchase)
router.post('/create', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (user.cart.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const totalAmount = user.cart.reduce((total, item) => 
      total + (item.price * item.quantity), 0
    );

    const order = new Order({
      user: req.user._id,
      items: user.cart,
      totalAmount,
      status: 'completed' // Simplified - in real app, integrate with payment gateway
    });

    await order.save();
    
    // Clear cart after successful order
    user.cart = [];
    await user.save();

    res.status(201).json({
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get user orders
router.get('/', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single order
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;