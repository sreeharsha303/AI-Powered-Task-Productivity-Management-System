const express = require('express');
const { body } = require('express-validator');
const {
  generateDescription,
  breakDownTask,
  getSuggestions,
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { CATEGORIES, PRIORITIES } = require('../models/Task');

const router = express.Router();

router.use(protect);

router.post(
  '/describe',
  [
    body('title').trim().notEmpty().withMessage('Title is required for AI description.'),
    body('category').optional().isIn(CATEGORIES),
    body('priority').optional().isIn(PRIORITIES),
  ],
  validate,
  generateDescription
);

router.post(
  '/breakdown',
  [
    body('title').trim().notEmpty().withMessage('Title is required for AI breakdown.'),
    body('description').optional().isString(),
    body('category').optional().isIn(CATEGORIES),
    body('taskId').optional().isMongoId().withMessage('Invalid task id.'),
    body('apply').optional().isBoolean(),
  ],
  validate,
  breakDownTask
);

router.get('/suggestions', getSuggestions);

module.exports = router;
