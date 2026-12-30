import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const APP_REDIRECT_ORIGIN = 'https://app.razeth.com';
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const SESSION_SECRET =
  process.env.RAZETH_SESSION_SECRET && process.env.RAZETH_SESSION_SECRET.length >= 16
    ? process.env.RAZETH_SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

interface ClaimedOwnerCredential {
  email: string;
  saltHex: string;
  hashHex: string;
}

interface SessionRecord {
  email: string;
  expiresAt: number;
}

// Server-side in-memory store for first-run owner claim (when env credentials are not set)
// and active Bearer sessions. Configured process.env credentials always override claimed fallback.
let claimedOwner: ClaimedOwnerCredential | null = null;
const activeSessions = new Map<string, SessionRecord>();
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (trimmed.length < 5 || trimmed.length > 254 || !EMAIL_REGEX.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function validatePasswordInput(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  if (raw.length < 8 || raw.length > 128) return null;
  return raw;
}

function hashPasswordScrypt(password: string, saltHex: string): Promise<string> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, saltHex, 64, { N: 16384, r: 8, p: 1 }, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(derivedKey.toString('hex'));
    });
  });
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function safeEqualHex(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, 'hex');
  const bBuf = Buffer.from(bHex, 'hex');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

/**
 * Strictly constrains post-login redirect URLs to https://app.razeth.com (same origin only)
 * to block open redirects and javascript:/data: schemes.
 */
function resolveSafeAppRedirect(nextCandidate: unknown): string {
  if (typeof nextCandidate !== 'string' || !nextCandidate.trim()) {
    return APP_REDIRECT_ORIGIN;
  }
  const trimmed = nextCandidate.trim();
  // Reject protocol-relative URLs or control characters
  if (trimmed.startsWith('//') || /[\r\n\0]/.test(trimmed)) {
    return APP_REDIRECT_ORIGIN;
  }
  try {
    const parsed = new URL(trimmed, APP_REDIRECT_ORIGIN);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'app.razeth.com') {
      return APP_REDIRECT_ORIGIN;
    }
    return parsed.toString();
  } catch {
    return APP_REDIRECT_ORIGIN;
  }
}

/**
 * Validates optional server-configured upstream auth URL to block SSRF against private networks.
 */
function parseSafeUpstreamAuthUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('127.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe80:') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.endsWith('.local')
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function issueSessionToken(email: string): string {
  const sessionId = crypto.randomBytes(32).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(sessionId)
    .digest('base64url');
  const token = `${sessionId}.${sig}`;
  activeSessions.set(token, {
    email,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

function verifyBearerToken(authHeader: string | undefined): SessionRecord | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [sessionId, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(sessionId)
    .digest('base64url');
  if (!safeEqualStrings(sig, expectedSig)) return null;
  const record = activeSessions.get(token);
  if (!record) return null;
  if (Date.now() > record.expiresAt) {
    activeSessions.delete(token);
    return null;
  }
  return record;
}

function checkRateLimit(req: Request, bucketName: string, maxRequests: number, windowMs: number): boolean {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const key = `${bucketName}:${ip}`;
  const now = Date.now();
  const existing = rateLimitBuckets.get(key);
  if (!existing || now > existing.resetAt) {
    rateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

function getAuthMode(): 'upstream' | 'env' | 'claimed' | 'setup_required' {
  if (parseSafeUpstreamAuthUrl(process.env.RAZETH_AUTH_API_URL)) {
    return 'upstream';
  }
  if (process.env.RAZETH_ADMIN_PASSWORD && process.env.RAZETH_ADMIN_PASSWORD.trim().length > 0) {
    return 'env';
  }
  if (claimedOwner) {
    return 'claimed';
  }
  return 'setup_required';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const mode = getAuthMode();
    res.json({
      configured: mode !== 'setup_required',
      mode,
      redirectUrl: APP_REDIRECT_ORIGIN,
    });
  });

  app.post('/api/auth/bootstrap', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, 'bootstrap', 8, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }

    const mode = getAuthMode();
    if (mode !== 'setup_required') {
      res.status(409).json({ error: 'Workspace credentials are already configured.' });
      return;
    }

    const email = normalizeEmail(req.body?.email);
    const password = validatePasswordInput(req.body?.password);
    if (!email) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!password) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    try {
      const saltHex = crypto.randomBytes(16).toString('hex');
      const hashHex = await hashPasswordScrypt(password, saltHex);
      claimedOwner = { email, saltHex, hashHex };
      const token = issueSessionToken(email);
      const redirectUrl = resolveSafeAppRedirect(req.body?.next);
      res.status(201).json({
        ok: true,
        user: { email },
        token,
        redirectUrl,
      });
    } catch {
      res.status(500).json({ error: 'Unable to initialize credentials right now.' });
    }
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    if (!checkRateLimit(req, 'login', 15, 60_000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a minute and try again.' });
      return;
    }

    const email = normalizeEmail(req.body?.email);
    const password = validatePasswordInput(req.body?.password);
    if (!email || !password) {
      res.status(400).json({ error: 'Please enter a valid email and password (8+ characters).' });
      return;
    }

    const mode = getAuthMode();
    const redirectUrl = resolveSafeAppRedirect(req.body?.next);

    if (mode === 'setup_required') {
      res.status(409).json({
        error: 'Initial workspace access has not been claimed yet.',
        setupRequired: true,
      });
      return;
    }

    if (mode === 'upstream') {
      const upstreamUrl = parseSafeUpstreamAuthUrl(process.env.RAZETH_AUTH_API_URL);
      if (!upstreamUrl) {
        res.status(500).json({ error: 'Authentication service configuration is invalid.' });
        return;
      }
      try {
        const upstreamRes = await fetch(upstreamUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ email, password }),
        });
        if (!upstreamRes.ok) {
          res.status(401).json({ error: 'Invalid email or password.' });
          return;
        }
        const token = issueSessionToken(email);
        res.json({ ok: true, user: { email }, token, redirectUrl });
        return;
      } catch {
        res.status(502).json({ error: 'Unable to reach the Razeth authentication service.' });
        return;
      }
    }

    if (mode === 'env') {
      const expectedPassword = process.env.RAZETH_ADMIN_PASSWORD || '';
      const expectedEmail = process.env.RAZETH_ADMIN_EMAIL
        ? process.env.RAZETH_ADMIN_EMAIL.trim().toLowerCase()
        : null;

      const emailOk = expectedEmail ? safeEqualStrings(email, expectedEmail) : true;
      const passwordOk = safeEqualStrings(password, expectedPassword);
      if (!emailOk || !passwordOk) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      const token = issueSessionToken(email);
      res.json({ ok: true, user: { email }, token, redirectUrl });
      return;
    }

    // mode === 'claimed'
    if (!claimedOwner) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    try {
      const derivedHex = await hashPasswordScrypt(password, claimedOwner.saltHex);
      const emailOk = safeEqualStrings(email, claimedOwner.email);
      const passwordOk = safeEqualHex(derivedHex, claimedOwner.hashHex);
      if (!emailOk || !passwordOk) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      const token = issueSessionToken(claimedOwner.email);
      res.json({ ok: true, user: { email: claimedOwner.email }, token, redirectUrl });
    } catch {
      res.status(500).json({ error: 'Authentication failed. Please try again.' });
    }
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const session = verifyBearerToken(req.headers.authorization);
    if (!session) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      user: { email: session.email },
      redirectUrl: APP_REDIRECT_ORIGIN,
    });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      activeSessions.delete(authHeader.slice(7).trim());
    }
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Razeth server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
