const Task = require('../models/Task');

const buildFilter = (userId, query) => {
  const filter = { user: userId };

  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.category) filter.category = query.category;

  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
    ];
  }

  if (query.deadlineFrom || query.deadlineTo) {
    filter.deadline = {};
    if (query.deadlineFrom) filter.deadline.$gte = new Date(query.deadlineFrom);
    if (query.deadlineTo) filter.deadline.$lte = new Date(query.deadlineTo);
  }

  return filter;
};

const getSort = (sortBy = 'createdAt', order = 'desc') => {
  const allowed = ['createdAt', 'deadline', 'priority', 'title', 'status', 'updatedAt'];
  const field = allowed.includes(sortBy) ? sortBy : 'createdAt';
  const direction = order === 'asc' ? 1 : -1;

  if (field === 'priority') {
    // Custom priority order via aggregation would be ideal; for find(), map after or use weight.
    return { priority: direction, createdAt: -1 };
  }

  return { [field]: direction };
};

const getTasks = async (req, res, next) => {
  try {
    const filter = buildFilter(req.user._id, req.query);
    const sort = getSort(req.query.sortBy, req.query.order);
    const tasks = await Task.find(filter).sort(sort);

    // Improve priority sorting when requested
    if (req.query.sortBy === 'priority') {
      const weight = { high: 3, medium: 2, low: 1 };
      const dir = req.query.order === 'asc' ? 1 : -1;
      tasks.sort((a, b) => (weight[a.priority] - weight[b.priority]) * dir);
    }

    res.json({ success: true, count: tasks.length, data: { tasks } });
  } catch (error) {
    next(error);
  }
};

const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    res.json({ success: true, data: { task } });
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const task = await Task.create({
      ...req.body,
      user: req.user._id,
    });
    res.status(201).json({ success: true, message: 'Task created.', data: { task } });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    res.json({ success: true, message: 'Task updated.', data: { task } });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }
    res.json({ success: true, message: 'Task deleted.' });
  } catch (error) {
    next(error);
  }
};

const getStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const tasks = await Task.find({ user: userId });

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfWeek = new Date(startOfToday);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    const stats = {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === 'todo').length,
      inProgress: tasks.filter((t) => t.status === 'in-progress').length,
      completed: tasks.filter((t) => t.status === 'completed').length,
      highPriority: tasks.filter((t) => t.priority === 'high' && t.status !== 'completed').length,
      overdue: tasks.filter(
        (t) => t.deadline && t.status !== 'completed' && new Date(t.deadline) < startOfToday
      ).length,
      dueThisWeek: tasks.filter(
        (t) =>
          t.deadline &&
          t.status !== 'completed' &&
          new Date(t.deadline) >= startOfToday &&
          new Date(t.deadline) < endOfWeek
      ).length,
      completionRate: tasks.length
        ? Math.round((tasks.filter((t) => t.status === 'completed').length / tasks.length) * 100)
        : 0,
      byCategory: {},
      byPriority: { low: 0, medium: 0, high: 0 },
    };

    tasks.forEach((t) => {
      stats.byCategory[t.category] = (stats.byCategory[t.category] || 0) + 1;
      stats.byPriority[t.priority] += 1;
    });

    res.json({ success: true, data: { stats } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getStats,
};
