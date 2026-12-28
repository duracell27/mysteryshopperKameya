import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { Notification, HrFormType } from '../models/Notification';
import { SystemLog } from '../models/SystemLog';
import { User } from '../models/User';

const router = Router();
router.use(authMiddleware);

function requireAdmin(req: AuthRequest, res: Response): boolean {
  if (!req.user?.isAdmin) {
    res.status(403).json({ message: 'Доступ заборонено' });
    return false;
  }
  return true;
}

// HR form open log — any authenticated user
router.post('/hr-form', async (req: AuthRequest, res: Response) => {
  const { formType } = req.body as { formType?: HrFormType };
  if (!formType || !['scanner', 'sick_leave'].includes(formType)) {
    return res.status(400).json({ message: 'Невірний тип форми' });
  }
  if (!req.user) return res.status(401).json({ message: 'Не авторизовано' });
  try {
    const user = await User.findById(req.user.userId).lean();
    const userName = (user as any)?.name || 'Невідомий';
    await Notification.create({
      type: 'hr_form_opened',
      userId: req.user.userId,
      userName,
      formType,
      reportFileName: '',
      isOnTime: null,
    });
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.error('hr-form notification error:', error);
    return res.status(500).json({ message: 'Помилка сервера' });
  }
});

// Specific routes before wildcard routes to avoid Express matching collisions

router.get('/unread-count', async (req: AuthRequest, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const count = await Notification.countDocuments({ isRead: false });
    return res.json({ count });
  } catch (error) {
    console.error('notifications unread-count error:', error);
    return res.status(500).json({ message: 'Помилка сервера' });
  }
});

router.get('/system/unread-count', async (req: AuthRequest, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const count = await SystemLog.countDocuments({ isRead: false });
    return res.json({ count });
  } catch (error) {
    console.error('system unread-count error:', error);
    return res.status(500).json({ message: 'Помилка сервера' });
  }
});

router.get('/system', async (req: AuthRequest, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const skip  = Math.max(0, parseInt(req.query.skip  as string) || 0);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const search = ((req.query.search as string) || '').trim();

    const filter: Record<string, unknown> = {};
    if (search) {
      const re = new RegExp(search, 'i');
      filter.$or = [{ userName: re }, { phone: re }];
    }

    const [logs, total] = await Promise.all([
      SystemLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      SystemLog.countDocuments(filter),
    ]);

    return res.json({ logs, hasMore: skip + limit < total, total });
  } catch (error) {
    console.error('system logs error:', error);
    return res.status(500).json({ message: 'Помилка сервера' });
  }
});

router.patch('/system/read-all', async (req: AuthRequest, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const result = await SystemLog.updateMany({ isRead: false }, { isRead: true });
    return res.json({ updated: result.modifiedCount });
  } catch (error) {
    console.error('system read-all error:', error);
    return res.status(500).json({ message: 'Помилка сервера' });
  }
});

router.patch('/system/:id/read', async (req: AuthRequest, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const log = await SystemLog.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
    if (!log) return res.status(404).json({ message: 'Лог не знайдено' });
    return res.json(log);
  } catch (error) {
    console.error('mark system read error:', error);
    return res.status(500).json({ message: 'Помилка сервера' });
  }
});

router.get('/', async (req: AuthRequest, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const skip  = Math.max(0, parseInt(req.query.skip  as string) || 0);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 30));
    const search = ((req.query.search as string) || '').trim();

    const typeFilter = (req.query.typeFilter as string) || 'all';

    const filter: Record<string, unknown> = {};
    if (search) {
      filter.userName = new RegExp(search, 'i');
    }
    if (typeFilter === 'reflection') {
      filter.type = { $ne: 'hr_form_opened' };
    } else if (typeFilter === 'hr') {
      filter.type = 'hr_form_opened';
    }

    const [notifications, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Notification.countDocuments(filter),
    ]);

    return res.json({ notifications, hasMore: skip + limit < total, total });
  } catch (error) {
    console.error('notifications list error:', error);
    return res.status(500).json({ message: 'Помилка сервера' });
  }
});

router.patch('/read-all', async (req: AuthRequest, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const result = await Notification.updateMany({ isRead: false }, { isRead: true });
    return res.json({ updated: result.modifiedCount });
  } catch (error) {
    console.error('notifications read-all error:', error);
    return res.status(500).json({ message: 'Помилка сервера' });
  }
});

router.patch('/:id/read', async (req: AuthRequest, res: Response) => {
  if (!requireAdmin(req, res)) return;
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ message: 'Сповіщення не знайдено' });
    return res.json(notification);
  } catch (error) {
    console.error('mark read error:', error);
    return res.status(500).json({ message: 'Помилка сервера' });
  }
});

export default router;
