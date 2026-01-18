const express = require('express');
const Bookmark = require('../models/Bookmark');
const Property = require('../models/Property');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get user's bookmarks
router.get('/', auth, authorize('buyer'), async (req, res) => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user._id })
      .populate('property')
      .sort({ createdAt: -1 });
    
    res.json(bookmarks.map(b => b.property));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add bookmark
router.post('/:propertyId', auth, authorize('buyer'), async (req, res) => {
  try {
    const property = await Property.findById(req.params.propertyId);
    
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check if already bookmarked
    const existing = await Bookmark.findOne({
      user: req.user._id,
      property: req.params.propertyId
    });

    if (existing) {
      return res.status(400).json({ message: 'Already bookmarked' });
    }

    const bookmark = new Bookmark({
      user: req.user._id,
      property: req.params.propertyId
    });

    await bookmark.save();
    await bookmark.populate('property');
    
    res.status(201).json({ message: 'Bookmarked successfully', property: bookmark.property });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Already bookmarked' });
    }
    res.status(500).json({ message: error.message });
  }
});

// Remove bookmark
router.delete('/:propertyId', auth, authorize('buyer'), async (req, res) => {
  try {
    const bookmark = await Bookmark.findOneAndDelete({
      user: req.user._id,
      property: req.params.propertyId
    });

    if (!bookmark) {
      return res.status(404).json({ message: 'Bookmark not found' });
    }

    res.json({ message: 'Bookmark removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check if property is bookmarked
router.get('/check/:propertyId', auth, authorize('buyer'), async (req, res) => {
  try {
    const bookmark = await Bookmark.findOne({
      user: req.user._id,
      property: req.params.propertyId
    });

    res.json({ bookmarked: !!bookmark });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
