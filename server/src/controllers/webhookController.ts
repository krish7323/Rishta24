import { Request, Response } from 'express';
import { ENV } from '../config/env';
import { User } from '../models/User';
import { Subscription } from '../models/Subscription';
import { Profile } from '../models/Profile';
import { Types } from 'mongoose';
import { logger } from '../utils/logger';

export class WebhookController {
  static async revenueCatWebhook(req: Request, res: Response): Promise<void> {
    const authHeader = req.headers.authorization;
    if (ENV.REVENUECAT_WEBHOOK_SECRET && authHeader !== `Bearer ${ENV.REVENUECAT_WEBHOOK_SECRET}`) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const event = req.body?.event;
    if (!event) {
      res.status(400).json({ error: 'Missing event' });
      return;
    }

    const appUserId = event.app_user_id;
    const eventType = event.type;

    logger.info(`RevenueCat webhook: ${eventType} for user ${appUserId}`);

    try {
      const user = await User.findById(appUserId);
      if (!user) {
        logger.warn(`RevenueCat webhook: user ${appUserId} not found`);
        res.status(200).json({ ok: true });
        return;
      }

      const userId = new Types.ObjectId(appUserId);

      const activateEvents = [
        'INITIAL_PURCHASE',
        'RENEWAL',
        'PRODUCT_CHANGE',
        'UNCANCELLATION',
      ];

      const deactivateEvents = [
        'EXPIRATION',
        'BILLING_ISSUE',
        'SUBSCRIPTION_PAUSED',
      ];

      if (activateEvents.includes(eventType)) {
        const productId = event.product_id || 'PREMIUM_MONTHLY';
        const expiresAt = event.expiration_at_ms
          ? new Date(event.expiration_at_ms)
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

        await Subscription.findOneAndUpdate(
          { user: userId },
          {
            planId: productId,
            status: 'ACTIVE',
            startDate: new Date(),
            endDate: expiresAt,
            features: {
              dailyInterestLimit: 150,
              dailyProfileViews: 500,
              canChat: true,
              canViewContact: true,
              canViewVisitors: true,
              hasIncognito: true,
              hasBoost: true,
            },
          },
          { upsert: true, new: true }
        );

        await Profile.findOneAndUpdate(
          { user: userId },
          {
            isPremium: true,
            premiumPlanId: productId,
            premiumExpiresAt: expiresAt,
          }
        );

        logger.info(`Premium activated for user ${appUserId}, product: ${productId}`);
      } else if (deactivateEvents.includes(eventType)) {
        await Subscription.findOneAndUpdate(
          { user: userId },
          { status: 'EXPIRED' }
        );

        await Profile.findOneAndUpdate(
          { user: userId },
          {
            isPremium: false,
            premiumPlanId: 'FREE',
            premiumExpiresAt: null,
            isBoosted: false,
          }
        );

        logger.info(`Premium deactivated for user ${appUserId}, event: ${eventType}`);
      } else if (eventType === 'CANCELLATION') {
        logger.info(`User ${appUserId} cancelled — stays active until expiry.`);
      }

      res.status(200).json({ ok: true });
    } catch (err: any) {
      logger.error(`RevenueCat webhook error: ${err.message}`, { stack: err.stack });
      res.status(500).json({ error: 'Internal error' });
    }
  }
}
