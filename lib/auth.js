const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'sajilo_events_secret';

function verifyToken(req) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return null;
  try { return jwt.verify(token, JWT_SECRET); }
  catch { return null; }
}

function requireAuth(req, res) {
  const user = verifyToken(req);
  if (!user) { res.status(401).json({ error: 'Unauthorized' }); return null; }
  return user;
}

function requireAdmin(req, res) {
  const user = verifyToken(req);
  if (!user || user.role !== 'admin') { res.status(403).json({ error: 'Admin only' }); return null; }
  return user;
}

function requireOrganizer(req, res) {
  const user = verifyToken(req);
  if (!user || !['admin','organizer'].includes(user.role)) { res.status(403).json({ error: 'Organizer access required' }); return null; }
  return user;
}

function signToken(user) {
  return jwt.sign({ id: user._id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
}

module.exports = { verifyToken, requireAuth, requireAdmin, requireOrganizer, signToken };
