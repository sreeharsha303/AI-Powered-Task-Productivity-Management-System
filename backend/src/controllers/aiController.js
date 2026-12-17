const Task = require('../models/Task');
const aiService = require('../services/aiService');

const generateDescription = async (req, res, next) => {
  try {
    const { title, category, priority } = req.body;
    const result = await aiService.generateDescription({ title, category, priority });
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const breakDownTask = async (req, res, next) => {
  try {
    const { title, description, category, taskId, apply } = req.body;
    const result = await aiService.breakDownTask({ title, description, category });

    if (apply && taskId) {
      const task = await Task.findOneAndUpdate(
        { _id: taskId, user: req.user._id },
        { subtasks: result.subtasks, aiGenerated: true },
        { new: true, runValidators: true }
      );

      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found.' });
      }

      return res.json({
        success: true,
        message: 'Subtasks generated and applied.',
        data: { ...result, task },
      });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getSuggestions = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ updatedAt: -1 }).limit(50);
    const result = await aiService.generateSuggestions(tasks);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = { generateDescription, breakDownTask, getSuggestions };
