import { Router } from 'express';
import { createOrder, getOrders, updateOrderStatus } from '../controllers/order.controller.js';
import { requireAdmin } from '../middleware/auth.middleware.js';

const router = Router();
router.post('/', createOrder);
router.get('/', requireAdmin, getOrders);
router.patch('/:id/status', requireAdmin, updateOrderStatus);

export default router;