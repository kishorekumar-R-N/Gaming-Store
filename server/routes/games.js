const express = require('express');
const axios = require('axios');

const router = express.Router();
const RAWG_API_KEY = '30bc4f20820448db95a46264b1f4239c';
const RAWG_BASE_URL = 'https://api.rawg.io/api';

// Get games with pagination and search
router.get('/', async (req, res) => {
  try {
    const { page = 1, page_size = 20, search = '', ordering = '' } = req.query;
    
    const response = await axios.get(`${RAWG_BASE_URL}/games`, {
      params: {
        key: RAWG_API_KEY,
        page,
        page_size,
        search,
        ordering
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error fetching games:', error);
    res.status(500).json({ message: 'Failed to fetch games' });
  }
});

// Get single game details
router.get('/:id', async (req, res) => {
  try {
    const response = await axios.get(`${RAWG_BASE_URL}/games/${req.params.id}`, {
      params: { key: RAWG_API_KEY }
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error fetching game details:', error);
    res.status(500).json({ message: 'Failed to fetch game details' });
  }
});

// Get game screenshots
router.get('/:id/screenshots', async (req, res) => {
  try {
    const response = await axios.get(`${RAWG_BASE_URL}/games/${req.params.id}/screenshots`, {
      params: { key: RAWG_API_KEY }
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error fetching screenshots:', error);
    res.status(500).json({ message: 'Failed to fetch screenshots' });
  }
});

module.exports = router;