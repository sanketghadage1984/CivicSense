import { validationResult } from 'express-validator';

/**
 * validate — middleware that checks express-validator results.
 * Returns 400 with structured field errors if validation failed.
 * Place AFTER your validator chain, BEFORE the controller.
 *
 * Usage:
 *   router.post('/path', [...validatorChain], validate, controller)
 */
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
    value: err.value,
  }));

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors,
  });
};

export default validate;
