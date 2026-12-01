// Theme payments.
// If RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set, real (test or live) UPI/card payments are used.
// If they are not set, the app runs in "demo" mode: a pretend checkout that still records the purchase,
// which is handy for a college demo without any payment account.
import crypto from 'crypto';

export const paymentsEnabled = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

const authHeader = () =>
  'Basic ' + Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');

export async function createOrder({ amountInr, themeId, userId }) {
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: authHeader() },
    body: JSON.stringify({
      amount: amountInr * 100, // paise
      currency: 'INR',
      receipt: `theme_${themeId}_${userId}_${Date.now()}`.slice(0, 40),
      notes: { theme_id: themeId, user_id: String(userId) },
    }),
  });
  if (!res.ok) throw new Error('Could not start the payment. Check your payment keys.');
  return res.json();
}

export async function fetchOrder(orderId) {
  const res = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
    headers: { Authorization: authHeader() },
  });
  if (!res.ok) throw new Error('Could not confirm the payment.');
  return res.json();
}

export function verifySignature(orderId, paymentId, signature) {
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
