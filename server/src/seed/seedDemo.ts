import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/database';
import { User } from '../models/User';
import { Profile } from '../models/Profile';
import { Subscription } from '../models/Subscription';
import { SEED_PROFILES } from './seedData';
import { USER_ROLES, ACCOUNT_STATUS, VERIFICATION_STATUS, SUBSCRIPTION_PLANS } from '../config/constants';
import { ENV } from '../config/env';
import { logger } from '../utils/logger';

/**
 * Safe production seed: creates demo + admin accounts and seed profiles
 * WITHOUT deleting any existing data. Skips if accounts already exist.
 */
export async function seedDemo() {
  try {
    await connectDatabase();
    logger.info('Starting RISHTA24 Demo Account Seeding (safe mode)...');

    const adminPwd = ENV.ADMIN_PASSWORD;
    if (!adminPwd) {
      throw new Error('ADMIN_PASSWORD environment variable is required for seeding.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Password123!', salt);
    const adminPasswordHash = await bcrypt.hash(adminPwd, salt);

    // 1. Create Super Admin (skip if exists)
    let adminUser = await User.findOne({ email: 'admin@rishta24.test' });
    if (!adminUser) {
      adminUser = await User.create({
        email: 'admin@rishta24.test',
        phone: '+919999900000',
        passwordHash: adminPasswordHash,
        role: USER_ROLES.SUPER_ADMIN,
        status: ACCOUNT_STATUS.ACTIVE,
        isEmailVerified: true,
        isPhoneVerified: true,
        referralCode: 'R24-ADMIN',
      });
      logger.info('Super Admin created: admin@rishta24.test');
    } else {
      adminUser.passwordHash = adminPasswordHash;
      await adminUser.save();
      logger.info('Super Admin already exists - password updated.');
    }

    // 2. Create Demo User (skip if exists)
    let demoUser = await User.findOne({ email: 'demo@rishta24.test' });
    if (!demoUser) {
      demoUser = await User.create({
        email: 'demo@rishta24.test',
        phone: '+919876543210',
        passwordHash,
        role: USER_ROLES.USER,
        status: ACCOUNT_STATUS.ACTIVE,
        isEmailVerified: true,
        isPhoneVerified: true,
        referralCode: 'R24-DEMO01',
      });

      await Profile.create({
        user: demoUser._id,
        firstName: 'Kabir',
        lastName: 'Kapoor',
        gender: 'MALE',
        dateOfBirth: new Date('1997-05-14'),
        age: 28,
        height: 179,
        motherTongue: 'Hindi',
        maritalStatus: 'NEVER_MARRIED',
        religion: 'Hindu',
        community: 'Punjabi',
        caste: 'Khatri',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        educationLevel: 'Masters',
        degree: 'M.S. in Computer Science',
        occupation: 'Tech Lead / Software Architect',
        employer: 'Global Fintech Unicorn',
        annualIncome: 36,
        incomeRange: '₹35 - 50 Lakhs',
        diet: 'VEGETARIAN',
        smoking: 'NO',
        drinking: 'OCCASIONALLY',
        about: 'Passionate software architect who loves traveling the Himalayas, coffee roasting, and indie cinema.',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
        photos: [
          { url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80', isPrimary: true, privacy: 'PUBLIC', isApproved: true, uploadedAt: new Date() },
          { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80', isPrimary: false, privacy: 'PUBLIC', isApproved: true, uploadedAt: new Date() },
        ],
        familyType: 'NUCLEAR',
        fatherOccupation: 'Executive Director, PSU (Retd.)',
        motherOccupation: 'Educator & High School Principal',
        familyValues: 'MODERATE',
        hobbies: ['Photography', 'Guitar', 'Trail Running', 'Specialty Coffee'],
        interests: ['Artificial Intelligence', 'Philosophy', 'Travel', 'Art'],
        partnerPreferences: {
          minAge: 23, maxAge: 29, minHeight: 155, maxHeight: 178,
          maritalStatus: ['NEVER_MARRIED'], religions: ['Hindu'],
          communities: [], motherTongues: ['Hindi', 'Punjabi', 'Marathi', 'English'],
          educations: ['Bachelors', 'Masters', 'Doctorate'], occupations: [],
          minIncome: 15, diets: ['VEGETARIAN', 'EGGETARIAN'],
          states: ['Maharashtra', 'Delhi', 'Karnataka'], countries: ['India'],
        },
        verificationStatus: VERIFICATION_STATUS.VERIFIED,
        verificationBadge: true,
        isPremium: true,
        premiumPlanId: 'PREMIUM_QUARTERLY',
        premiumExpiresAt: new Date(Date.now() + 80 * 24 * 60 * 60 * 1000),
      });

      await Subscription.create({
        user: demoUser._id,
        planId: 'PREMIUM_QUARTERLY',
        status: 'ACTIVE',
        startDate: new Date(),
        endDate: new Date(Date.now() + 80 * 24 * 60 * 60 * 1000),
        features: SUBSCRIPTION_PLANS.PREMIUM_QUARTERLY,
      });

      logger.info('Demo User created: demo@rishta24.test / Password123!');
    } else {
      demoUser.passwordHash = passwordHash;
      await demoUser.save();
      logger.info('Demo User already exists - password reset to Password123!');
    }

    // 3. Create seed profiles (skip existing)
    let created = 0;
    for (const seedData of SEED_PROFILES) {
      const existing = await User.findOne({ email: seedData.email });
      if (existing) continue;

      const user = await User.create({
        email: seedData.email,
        phone: seedData.phone,
        passwordHash,
        role: USER_ROLES.USER,
        status: ACCOUNT_STATUS.ACTIVE,
        isEmailVerified: true,
        isPhoneVerified: true,
        referralCode: `R24-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      });

      await Profile.create({
        user: user._id,
        firstName: seedData.firstName,
        lastName: seedData.lastName,
        gender: seedData.gender,
        dateOfBirth: new Date(seedData.dob),
        age: seedData.age,
        height: seedData.height,
        motherTongue: seedData.motherTongue,
        maritalStatus: 'NEVER_MARRIED',
        religion: seedData.religion,
        community: seedData.community,
        caste: seedData.caste,
        city: seedData.city,
        state: seedData.state,
        country: 'India',
        educationLevel: seedData.educationLevel,
        degree: seedData.degree,
        occupation: seedData.occupation,
        annualIncome: seedData.annualIncome,
        incomeRange: seedData.incomeRange,
        diet: seedData.diet,
        about: seedData.about,
        avatar: seedData.avatar,
        photos: seedData.photos.map((url, idx) => ({
          url, isPrimary: idx === 0, privacy: 'PUBLIC', isApproved: true, uploadedAt: new Date(),
        })),
        familyType: seedData.familyType,
        fatherOccupation: seedData.fatherOccupation,
        motherOccupation: seedData.motherOccupation,
        hobbies: seedData.hobbies,
        interests: seedData.interests,
        verificationStatus: seedData.isVerified ? VERIFICATION_STATUS.VERIFIED : VERIFICATION_STATUS.PENDING,
        verificationBadge: seedData.isVerified,
        isPremium: seedData.isPremium,
      });

      await Subscription.create({
        user: user._id,
        planId: seedData.isPremium ? 'PREMIUM_MONTHLY' : 'FREE',
        status: 'ACTIVE',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        features: seedData.isPremium ? SUBSCRIPTION_PLANS.PREMIUM_MONTHLY : SUBSCRIPTION_PLANS.FREE,
      });

      created++;
    }

    logger.info(`Created ${created} new seed profiles (${SEED_PROFILES.length - created} already existed).`);
    logger.info('=== Demo seeding complete ===');
    logger.info('Demo:  demo@rishta24.test / Password123!');
    logger.info('Admin: admin@rishta24.test (see internal docs for password)');

    process.exit(0);
  } catch (err: any) {
    logger.error(`Demo seeding failed: ${err.message}`, { stack: err.stack });
    process.exit(1);
  }
}

if (require.main === module) {
  seedDemo();
}
