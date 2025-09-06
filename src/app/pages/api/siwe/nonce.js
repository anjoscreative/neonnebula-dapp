import { generateNonce } from 'siwe';

export default async function handler(req, res) {
  const nonce = generateNonce();

  // Set nonce in cookie (short lifetime, 10 minutes)
  res.setHeader(
    'Set-Cookie',
    `siwe_nonce=${nonce}; HttpOnly; Path=/; Max-Age=600; SameSite=Strict${
      process.env.NODE_ENV === 'production' ? '; Secure' : ''
    }`
  );

  res.status(200).json({ nonce });
}
