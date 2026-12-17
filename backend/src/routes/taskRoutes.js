const express = require('express');
const { body, param } = require('express-validator');
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  getStats,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../models/Task');

const router = express.Router();

router.use(protect);

const taskValidators = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 120 })
    .withMessage('Title must be 1–120 characters.'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters.'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Invalid priority.'),
  body('status').optional().isIn(STATUSES).withMessage('Invalid status.'),
  body('category').optional().isIn(CATEGORIES).withMessage('Invalid category.'),
  body('deadline')
    .optional({ nullable: true })
    .custom((value) => value === null || value === '' || !Number.isNaN(Date.parse(value)))
    .withMessage('Invalid deadline.'),
];

router.get('/stats/summary', getStats);
router.get('/', getTasks);
router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid task id.')],
  validate,
  getTask
);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required.').isLength({ max: 120 }),
    ...taskValidators,
  ],
  validate,
  createTask
);

router.put(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid task id.'), ...taskValidators],
  validate,
  updateTask
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid task id.')],
  validate,
  deleteTask
);

module.exports = router;
