import { Router } from 'express';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

function taskQuery(userId, query) {
  const filter = { owner: userId };

  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.priority && query.priority !== 'all') filter.priority = query.priority;
  if (query.category && query.category !== 'all') filter.category = query.category;
  if (query.archived !== undefined) filter.isArchived = query.archived === 'true';
  if (query.favorite === 'true') filter.isFavorite = true;
  if (query.pinned === 'true') filter.isPinned = true;
  if (query.tag) filter.tags = query.tag.toLowerCase();
  if (query.due === 'overdue') filter.dueDate = { $lt: new Date() };
  if (query.due === 'today') {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    filter.dueDate = { $gte: start, $lt: end };
  }
  if (query.search) filter.$text = { $search: query.search };

  return filter;
}

router.get('/', async (req, res, next) => {
  try {
    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      due: { dueDate: 1 },
      priority: { priority: -1, dueDate: 1 },
      progress: { progress: -1 }
    };
    const limit = Math.min(Number(req.query.limit) || 100, 200);
    const page = Math.max(Number(req.query.page) || 1, 1);
    const filter = taskQuery(req.user._id, req.query);
    const sort = { isPinned: -1, ...(sortMap[req.query.sort] || sortMap.newest) };

    const [tasks, total] = await Promise.all([
      Task.find(filter).populate('category').sort(sort).skip((page - 1) * limit).limit(limit),
      Task.countDocuments(filter)
    ]);

    res.json({ tasks, total, page, pages: Math.ceil(total / limit) || 1 });
  } catch (error) {
    next(error);
  }
});

router.get('/stats', async (req, res, next) => {
  try {
    const [byStatus, byPriority, overdue, total] = await Promise.all([
      Task.aggregate([{ $match: { owner: req.user._id, isArchived: false } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Task.aggregate([{ $match: { owner: req.user._id, isArchived: false } }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
      Task.countDocuments({ owner: req.user._id, isArchived: false, status: { $ne: 'done' }, dueDate: { $lt: new Date() } }),
      Task.countDocuments({ owner: req.user._id, isArchived: false })
    ]);

    res.json({ byStatus, byPriority, overdue, total });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const task = await Task.create({ ...req.body, owner: req.user._id });
    await task.populate('category');
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id }).populate('category');
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    Object.assign(task, req.body);
    await task.save();
    await task.populate('category');
    res.json(task);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.post('/:id/comments', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.comments.push({ body: req.body.body, authorName: req.user.name, createdBy: req.user._id });
    await task.save();
    res.status(201).json(task.comments.at(-1));
  } catch (error) {
    next(error);
  }
});

router.post('/:id/subtasks', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.subtasks.push(req.body);
    await task.save();
    res.status(201).json(task.subtasks.at(-1));
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/subtasks/:subtaskId', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const subtask = task.subtasks.id(req.params.subtaskId);
    if (!subtask) return res.status(404).json({ message: 'Subtask not found' });

    Object.assign(subtask, req.body);
    await task.save();
    res.json(subtask);
  } catch (error) {
    next(error);
  }
});

export default router;
