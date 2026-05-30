import { Router } from 'express';
import Category from '../models/Category.js';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find({ owner: req.user._id }).sort({ sortOrder: 1, name: 1 });
    res.json(categories);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const category = await Category.create({ ...req.body, owner: req.user._id });
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json(category);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const category = await Category.findOneAndDelete({ _id: req.params.id, owner: req.user._id });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await Task.updateMany({ owner: req.user._id, category: category._id }, { $unset: { category: '' } });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
