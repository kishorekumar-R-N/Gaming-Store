const express = require('express');
const axios = require('axios');

const router = express.Router();
const RAWG_API_KEY = process.env.RAWG_API_KEY || 'bfe1782c41554382a362fba1fdd5a0e9'; // Default key for development
const RAWG_BASE_URL = 'https://api.rawg.io/api';

// Existing routes...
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

// NEW: Get system requirements for a game
router.get('/:id/requirements', async (req, res) => {
  try {
    const gameId = req.params.id;
    
    // Fetch game details to get platforms
    const gameResponse = await axios.get(`${RAWG_BASE_URL}/games/${gameId}`, {
      params: { key: RAWG_API_KEY }
    });
    
    const game = gameResponse.data;
    const requirements = {};
    
    // Get requirements for each platform
    if (game.platforms && game.platforms.length > 0) {
      for (const platformData of game.platforms) {
        const platformId = platformData.platform.id;
        const platformName = platformData.platform.name;
        
        try {
          const reqResponse = await axios.get(`${RAWG_BASE_URL}/games/${gameId}`, {
            params: { 
              key: RAWG_API_KEY,
              platforms: platformId
            }
          });
          
          // RAWG stores requirements in platform_requirements field
          if (reqResponse.data.platforms) {
            const platformReq = reqResponse.data.platforms.find(p => p.platform.id === platformId);
            if (platformReq && platformReq.requirements) {
              requirements[platformName] = platformReq.requirements;
            }
          }
        } catch (error) {
          console.log(`No requirements found for platform ${platformName}`);
        }
      }
    }
    
    res.json({
      gameId: parseInt(gameId),
      gameName: game.name,
      requirements: requirements,
      platforms: game.platforms?.map(p => ({
        id: p.platform.id,
        name: p.platform.name
      })) || []
    });
  } catch (error) {
    console.error('Error fetching game requirements:', error);
    res.status(500).json({ message: 'Failed to fetch game requirements' });
  }
});

module.exports = router;