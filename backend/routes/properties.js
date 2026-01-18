const express = require('express');
const Property = require('../models/Property');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all approved properties (for buyers)
router.get('/', async (req, res) => {
  try {
    const status = req.query.status || 'approved';
    const query = status === 'all' ? {} : { status };
    
    const properties = await Property.find(query)
      .populate('builder', 'username email')
      .sort({ createdAt: -1 });
    
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single property
router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('builder', 'username email');
    
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }
    
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create property (builder only)
router.post('/', auth, authorize('builder'), async (req, res) => {
  try {
    const { title, type, price, location, description, image } = req.body;

    const property = new Property({
      title,
      type,
      price,
      location,
      description,
      image: image || '',
      builder: req.user._id,
      status: 'pending'
    });

    await property.save();
    await property.populate('builder', 'username email');
    
    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update property (builder - own properties only)
router.put('/:id', auth, authorize('builder'), async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.builder.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { title, type, price, location, description, image } = req.body;
    
    property.title = title || property.title;
    property.type = type || property.type;
    property.price = price || property.price;
    property.location = location || property.location;
    property.description = description !== undefined ? description : property.description;
    property.image = image !== undefined ? image : property.image;
    property.status = 'pending'; // Reset to pending after edit

    await property.save();
    await property.populate('builder', 'username email');
    
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete property (builder - own properties only)
router.delete('/:id', auth, authorize('builder'), async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.builder.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await property.deleteOne();
    res.json({ message: 'Property deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Approve/Reject property (admin only)
router.patch('/:id/status', auth, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const property = await Property.findById(req.params.id);
    
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    property.status = status;
    await property.save();
    await property.populate('builder', 'username email');
    
    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
