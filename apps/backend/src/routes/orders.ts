// CRUD endpoints for the Order model
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

router.post('/', authenticateToken, async (req, res) => {
  const { listingId, priceAtOrder, quantity, status } = req.body;
  const userId = req.user!.userId;
  
  if (!listingId || typeof priceAtOrder !== 'number') {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    const order = await prisma.order.create({
      data: {
        userId,
        listingId,
        priceAtOrder,
        quantity: quantity || 1,
        status: status || 'PENDING',
      },
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create order' });
  }
});

export default router; 