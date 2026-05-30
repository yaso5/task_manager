import { Router } from 'express';
import User from '../models/User.js';
import Category from '../models/Category.js';
import { requireAuth } from '../middleware/auth.js';
import { signToken } from '../utils/token.js';

const router = Router();

const defaultCategories = [
  { name: 'Work', color: '#1864ab', icon: 'briefcase', description: 'Projects, meetings, and professional follow-up', sortOrder: 1 },
  { name: 'Personal', color: '#7c3aed', icon: 'user', description: 'Private plans and personal commitments', sortOrder: 2 },
  { name: 'Study', color: '#0f766e', icon: 'book-open', description: 'Courses, reading, and learning goals', sortOrder: 3 },
  { name: 'Health', color: '#16a34a', icon: 'heart-pulse', description: 'Fitness, appointments, and wellness routines', sortOrder: 4 },
  { name: 'Finance', color: '#ca8a04', icon: 'wallet', description: 'Bills, budgets, invoices, and payments', sortOrder: 5 },
  { name: 'Home', color: '#ea580c', icon: 'home', description: 'Maintenance, chores, and household tasks', sortOrder: 6 },
  { name: 'Shopping', color: '#db2777', icon: 'shopping-cart', description: 'Purchases, wishlists, and errands', sortOrder: 7 },
  { name: 'Ideas', color: '#0891b2', icon: 'lightbulb', description: 'Brainstorms, experiments, and future options', sortOrder: 8 },
  { name: 'Travel', color: '#2563eb', icon: 'plane', description: 'Trips, bookings, and packing lists', sortOrder: 9 },
  { name: 'Urgent', color: '#dc2626', icon: 'alarm-clock', description: 'Time-sensitive tasks that need attention now', sortOrder: 10 }
];

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role,
    preferences: user.preferences
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ message: 'Name, valid email, and password of at least 6 characters are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const user = await User.createWithPassword({ name, email, password });
    await Category.insertMany(defaultCategories.map((category) => ({ ...category, owner: user._id })));
    res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({ token: signToken(user._id), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
