import { body, param, query, validationResult } from 'express-validator';

// Validation middleware to check for errors
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array(),
    });
  }
  next();
};

// User registration validation
export const validateRegistration = [
  body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('username')
    .isLength({ min: 3, max: 50 })
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username must be 3-50 characters, alphanumeric and underscores only'),
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Invalid date of birth'),
  body('displayName')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Display name too long'),
  validate,
];

// Login validation
export const validateLogin = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validate,
];

// Update profile validation
export const validateProfileUpdate = [
  body('displayName')
    .optional()
    .isLength({ max: 100 }),
  body('bio')
    .optional()
    .isLength({ max: 500 }),
  body('locationSharingEnabled')
    .optional()
    .isBoolean(),
  body('showAge')
    .optional()
    .isBoolean(),
  body('allowMessagesFrom')
    .optional()
    .isIn(['checked_in', 'everyone', 'none']),
  validate,
];

// Location update validation
export const validateLocation = [
  body('latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude'),
  body('longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude'),
  body('accuracy')
    .optional()
    .isFloat({ min: 0 }),
  validate,
];

// Event search validation
export const validateEventSearch = [
  query('latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude'),
  query('longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude'),
  query('radius')
    .optional()
    .isFloat({ min: 1, max: 100 })
    .withMessage('Radius must be between 1 and 100 miles'),
  query('startDate')
    .optional()
    .isISO8601(),
  validate,
];

// Check-in validation
export const validateCheckIn = [
  param('eventId').notEmpty().withMessage('Event ID required'),
  body('latitude')
    .isFloat({ min: -90, max: 90 }),
  body('longitude')
    .isFloat({ min: -180, max: 180 }),
  validate,
];

// Message validation
export const validateMessage = [
  body('receiverId')
    .isUUID()
    .withMessage('Invalid receiver ID'),
  body('content')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message must be 1-1000 characters'),
  validate,
];

// UUID param validation
export const validateUUIDParam = (paramName) => [
  param(paramName).isUUID().withMessage(`Invalid ${paramName}`),
  validate,
];

// Pagination validation
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  validate,
];

export default {
  validate,
  validateRegistration,
  validateLogin,
  validateProfileUpdate,
  validateLocation,
  validateEventSearch,
  validateCheckIn,
  validateMessage,
  validateUUIDParam,
  validatePagination,
};
