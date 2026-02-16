const Joi = require('joi');

const eventSchema = Joi.object({
  userId: Joi.string().required().messages({
    'string.base': 'userId must be a string',
    'any.required': 'userId is required'
  }),
  eventType: Joi.string().valid('LOGIN', 'LOGOUT', 'PRODUCT_VIEW').required().messages({
    'string.base': 'eventType must be a string',
    'any.only': 'eventType must be one of LOGIN, LOGOUT, PRODUCT_VIEW',
    'any.required': 'eventType is required'
  }),
  payload: Joi.object().optional().default({})
});

module.exports = eventSchema;
