const Category = require('../models/Category');

const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ user: req.user._id }).sort({ type: 1, name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load categories' });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, type, color } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: 'Category name and type are required' });
    }

    const category = await Category.create({
      user: req.user._id,
      name: name.trim(),
      type,
      color: color || '#0f766e',
    });

    res.status(201).json(category);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'This category already exists' });
    }
    res.status(500).json({ message: 'Could not create category' });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete category' });
  }
};

module.exports = { getCategories, createCategory, deleteCategory };
