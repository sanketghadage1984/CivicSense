/**
 * adminOnly — Must follow `protect` middleware.
 * Allows the request only if the authenticated user has role === 'admin'.
 */
export const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Admin access required',
    });
  }

  next();
};
