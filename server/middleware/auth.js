import { createRemoteJWKSet, jwtVerify } from 'jose';
import User from '../models/User.js';

const SUPABASE_URL = process.env.SUPABASE_URL
  ? new URL(process.env.SUPABASE_URL).origin
  : '';
const JWKS_URL = `${SUPABASE_URL}/auth/v1/.well-known/jwks.json`;
const ISSUER = `${SUPABASE_URL}/auth/v1`;
const AUDIENCE = 'authenticated';

// Cache the JWKS set so we don't re-fetch on every request
const JWKS = createRemoteJWKSet(new URL(JWKS_URL));

/**
 * Extract and validate the Bearer token from the Authorization header.
 * Returns the verified payload or throws.
 */
async function verifyToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw Object.assign(new Error('No authorization token provided'), { statusCode: 401 });
  }

  const token = authHeader.split(' ')[1];

  try {
    const { payload } = await jwtVerify(token, JWKS, {
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    return payload;
  } catch (err) {
    throw Object.assign(
      new Error(`Invalid or expired token: ${err.message}`),
      { statusCode: 401 }
    );
  }
}

/**
 * verifySupabaseOnly — Validates Supabase JWT via JWKS and attaches req.supabasePayload.
 * Used for /api/auth/sync so first-time users can be created in MongoDB.
 */
export const verifySupabaseOnly = async (req, res, next) => {
  try {
    const payload = await verifyToken(req);
    if (!payload.sub) {
      return res.status(401).json({ success: false, message: 'Token missing subject (sub)' });
    }
    req.supabasePayload = payload;
    next();
  } catch (err) {
    const status = err.statusCode || 401;
    return res.status(status).json({ success: false, message: err.message });
  }
};

/**
 * protect — Validates Supabase JWT and attaches the MongoDB User to req.user.
 * Responds 401 if token is missing or invalid.
 */
export const protect = async (req, res, next) => {
  try {
    const payload = await verifyToken(req);

    const supabaseUserId = payload.sub;
    if (!supabaseUserId) {
      return res.status(401).json({ success: false, message: 'Token missing subject (sub)' });
    }

    // Find user in MongoDB
    const user = await User.findOne({ supabaseUserId });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found. Please sync your account first.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Account is deactivated' });
    }

    req.user = user;
    req.supabasePayload = payload;
    next();
  } catch (err) {
    const status = err.statusCode || 401;
    return res.status(status).json({ success: false, message: err.message });
  }
};

/**
 * optionalAuth — Validates JWT if present and attaches req.user.
 * Does NOT throw if token is absent or invalid — just skips attaching the user.
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const payload = await verifyToken(req);
    const supabaseUserId = payload.sub;
    if (supabaseUserId) {
      const user = await User.findOne({ supabaseUserId });
      if (user && user.isActive) {
        req.user = user;
        req.supabasePayload = payload;
      }
    }
  } catch (_) {
    // silently ignore — optional auth
  }
  next();
};
