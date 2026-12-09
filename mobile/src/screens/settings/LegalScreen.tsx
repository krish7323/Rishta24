import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { radius, spacing } from '../../theme/spacing';

const PRIVACY_POLICY = `
Last Updated: December 9, 2026

Rishta24 ("we", "our", "us") operates the Rishta24 mobile application. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our app.

1. INFORMATION WE COLLECT

Personal Information: When you register, we collect your name, email address, phone number, date of birth, gender, religion, community, city, state, education, occupation, and photographs you upload.

Profile Information: Information you provide for your matrimonial profile including partner preferences, family details, lifestyle information, and bio.

Usage Data: We automatically collect device information, IP address, app usage patterns, and interaction data to improve our services.

Chat Data: Messages exchanged between matched users are stored to provide the chat feature.

Payment Information: When you subscribe to premium plans, payment details are processed securely through authorized payment gateways (Apple App Store, Google Play Store, or Razorpay). We do not store your credit/debit card numbers.

Verification Documents: If you opt for ID verification, we collect government-issued identification documents and selfie photographs, which are reviewed by our moderation team and stored securely.

2. HOW WE USE YOUR INFORMATION

- To create and manage your matrimonial profile
- To match you with compatible profiles based on your preferences
- To enable communication between matched members
- To verify identity and prevent fake profiles
- To process premium subscription payments
- To send notifications about matches, interests, and messages
- To improve our app, services, and user experience
- To ensure safety and enforce our community guidelines
- To respond to customer support inquiries
- To comply with legal obligations

3. INFORMATION SHARING

We do not sell your personal information. We may share information with:
- Other registered members (your public profile information only)
- Service providers who assist our operations (hosting, analytics, payment processing)
- Law enforcement when required by law or to protect safety
- In connection with a business transfer (merger, acquisition)

4. DATA RETENTION

We retain your personal data as long as your account is active. When you delete your account, we permanently remove your profile, photos, matches, and messages within 30 days. Some anonymized data may be retained for analytics.

5. DATA SECURITY

We implement industry-standard security measures including encryption in transit (HTTPS/TLS), secure password hashing (bcrypt), JWT token authentication, and rate limiting to protect your data.

6. YOUR RIGHTS

You have the right to:
- Access your personal data through your profile
- Correct inaccurate information by editing your profile
- Delete your account and all associated data at any time
- Control profile visibility and privacy settings
- Block other users from contacting you
- Report inappropriate content or behavior
- Opt-out of non-essential communications

7. CHILDREN'S PRIVACY

Rishta24 is strictly for users aged 18 and above. We do not knowingly collect information from anyone under 18. If we discover an underage user, their account will be immediately terminated.

8. COOKIES AND TRACKING

Our mobile app does not use browser cookies. We may use anonymous analytics to understand app usage patterns. We do not engage in cross-app tracking for advertising purposes.

9. THIRD-PARTY LINKS

Our app may contain links to third-party websites. We are not responsible for their privacy practices.

10. CHANGES TO THIS POLICY

We may update this Privacy Policy from time to time. We will notify you of significant changes through the app or via email.

11. CONTACT US

For privacy-related questions or to exercise your data rights:
Email: support@rishta24.com
In-App: Settings > Help Desk & Support Tickets
`;

const TERMS_OF_SERVICE = `
Last Updated: December 9, 2026

Welcome to Rishta24. By using our app, you agree to these Terms of Service. Please read them carefully.

1. ACCEPTANCE OF TERMS

By creating an account on Rishta24, you agree to be bound by these Terms of Service, our Privacy Policy, and our Community Guidelines. If you do not agree, please do not use our app.

2. ELIGIBILITY

You must be at least 18 years of age to use Rishta24. By registering, you confirm that you are 18 or older and legally capable of entering into a binding agreement. Only individuals seeking matrimonial alliances for themselves or their family members may use this service.

3. ACCOUNT REGISTRATION

- You must provide accurate and truthful information during registration
- You are responsible for maintaining the security of your account credentials
- You may not create multiple accounts or impersonate another person
- You must promptly update your information if it changes

4. USER CONDUCT

You agree NOT to:
- Provide false, misleading, or fraudulent information
- Use the app for any purpose other than genuine matrimonial matchmaking
- Harass, threaten, abuse, or intimidate other users
- Send spam, promotional, or commercial messages
- Share obscene, offensive, or illegal content
- Attempt to collect personal information of other users for unauthorized purposes
- Use automated scripts or bots to access the app
- Circumvent any security measures or access restrictions
- Solicit money or financial assistance from other users

5. CONTENT AND PHOTOS

- You retain ownership of content you post, but grant us a license to display it within the app
- Photos must be of yourself (or the person the profile is for) and must be appropriate
- We reserve the right to remove content that violates our guidelines
- You must not upload copyrighted content that you do not own

6. PREMIUM SUBSCRIPTIONS

- Premium features are offered through subscription plans via the Apple App Store and Google Play Store
- Subscription payments are processed by the respective app store
- Auto-renewal may be turned off in your device's subscription settings
- Refund requests are handled according to the respective app store's refund policies
- Premium features do not guarantee matches or responses from other members

7. VERIFICATION

- Rishta24 offers optional identity verification through government-issued ID documents
- Verification status indicates document review only and does not guarantee a person's character
- Users should exercise their own judgment when communicating with other members

8. SAFETY AND MODERATION

- We employ moderation tools and human reviewers to maintain community safety
- Users can report and block other users at any time
- We may suspend or terminate accounts that violate our Terms or Community Guidelines
- We cooperate with law enforcement regarding illegal activities

9. ACCOUNT DELETION

You may delete your account at any time through Settings > Delete Account. Upon deletion, your profile, photos, messages, matches, and all associated data will be permanently removed.

10. LIMITATION OF LIABILITY

Rishta24 is a matchmaking platform that connects users. We do not:
- Conduct background checks on all users (verification is optional)
- Guarantee the accuracy of information provided by users
- Guarantee that you will find a match
- Bear responsibility for interactions between users outside the app

11. INTELLECTUAL PROPERTY

The Rishta24 name, logo, design, and technology are our intellectual property. You may not copy, modify, or distribute any part of our app without written permission.

12. TERMINATION

We reserve the right to suspend or terminate your account at any time for violation of these Terms, with or without notice.

13. GOVERNING LAW

These Terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Mumbai, Maharashtra, India.

14. CHANGES TO TERMS

We may modify these Terms at any time. Continued use of the app after changes constitutes acceptance.

15. CONTACT US

For questions about these Terms:
Email: support@rishta24.com
In-App: Settings > Help Desk & Support Tickets
`;

export const LegalScreen: React.FC<{ route: any; navigation: any }> = ({ route, navigation }) => {
  const type = route.params?.type || 'privacy';
  const isPrivacy = type === 'privacy';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={{ fontSize: 20 }}>←</Text>
        </TouchableOpacity>
        <Text style={typography.h3}>{isPrivacy ? 'Privacy Policy' : 'Terms of Service'}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={[typography.h2, { fontSize: 18, marginBottom: spacing.md }]}>
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </Text>
          <Text style={styles.legalText}>
            {isPrivacy ? PRIVACY_POLICY.trim() : TERMS_OF_SERVICE.trim()}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  legalText: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
  },
});
