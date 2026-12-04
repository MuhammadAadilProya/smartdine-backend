import { validationResult } from 'express-validator';

// Yeh middleware validation rules ke baad chalta hai.
// Agar koi rule fail hua to 400 bhej deta hai, warna aage badh jata hai.
export const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }

  next();
};