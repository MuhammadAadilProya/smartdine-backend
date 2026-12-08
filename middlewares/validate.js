import { validationResult } from 'express-validator';

/**
 * Validator rules ke baad chalta hai. Koi masla ho to request yahin ruk
 * jati hai aur controller tak nahi pohonchti.
 *
 * Jawab mein `message` bhi bhejte hain (pehli ghalti) aur poori `errors`
 * list bhi — frontend ka purana code `message` dhoondta hai, naya `errors`
 * padh sakta hai.
 */
export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array();
  res.status(400).json({
    message: errors[0]?.msg ?? 'Invalid request',
    errors,
  });
};

export default validate;
