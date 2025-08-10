const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Get cart
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user.cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add to cart
router.post('/add', auth, async (req, res) => {
  try {
    const { gameId, gameName, price, image } = req.body;
    
    const user = await User.findById(req.user._id);
    const existingItem = user.cart.find(item => item.gameId === gameId);

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      user.cart.push({ gameId, gameName, price, image, quantity: 1 });
    }

    await user.save();
    res.json({ message: 'Item added to cart', cart: user.cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update cart item quantity
router.put('/update/:gameId', auth, async (req, res) => {
  try {
    const { quantity } = req.body;
    const gameId = parseInt(req.params.gameId);

    const user = await User.findById(req.user._id);
    const item = user.cart.find(item => item.gameId === gameId);

    if (!item) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    if (quantity <= 0) {
      user.cart = user.cart.filter(item => item.gameId !== gameId);
    } else {
      item.quantity = quantity;
    }

    await user.save();
    res.json({ message: 'Cart updated', cart: user.cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Remove from cart
router.delete('/remove/:gameId', auth, async (req, res) => {
  try {
    const gameId = parseInt(req.params.gameId);
    
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter(item => item.gameId !== gameId);

    await user.save();
    res.json({ message: 'Item removed from cart', cart: user.cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Clear cart
router.delete('/clear', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = [];
    await user.save();

    res.json({ message: 'Cart cleared', cart: user.cart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;