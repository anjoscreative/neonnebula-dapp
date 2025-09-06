import { SiweMessage } from 'siwe';

export default async function handler(req, res) {
  try {
    const { message, signature } = req.body;
    if (!message || !signature) return res.status(400).json({ ok: false });

    const siweMsg = new SiweMessage(message);
    const verification = await siweMsg.verify({ signature });
    const cookieNonce = req.cookies?.siwe_nonce;

    if (!cookieNonce || siweMsg.nonce !== cookieNonce) {
      return res.status(400).json({ ok: false, error: 'Invalid nonce' });
    }

    if (verification.success) {
      // Auth cookie valid for 1 hour
      res.setHeader(
        'Set-Cookie',
        `siwe_auth=1; HttpOnly; Path=/; Max-Age=3600${
          process.env.NODE_ENV === 'production' ? '; Secure' : ''
        }`
      );
      return res.status(200).json({ ok: true });
    } else {
      return res.status(400).json({ ok: false });
    }
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message });
  }
}
