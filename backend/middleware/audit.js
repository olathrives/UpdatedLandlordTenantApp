import AuditLog from '../models/AuditLog.js';

export async function createAudit(req, action, details = {}) {
  try {
    await AuditLog.create({
      user: req.user ? req.user.id : undefined,
      action,
      targetModel: details.targetModel,
      targetId: details.targetId,
      details,
      ip: req.ip,
      userAgent: req.headers['user-agent']
    });
  } catch (err) {
    console.error('Failed to write audit log', err.message);
  }
}

export default createAudit;
