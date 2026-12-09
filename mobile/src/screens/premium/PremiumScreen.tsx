import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { PurchasesPackage } from 'react-native-purchases';
import { Button } from '../../components/common/Button';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { radius, shadows, spacing } from '../../theme/spacing';
import { useAuthStore } from '../../store/authStore';
import {
  getOfferings,
  purchasePackage,
  restorePurchases,
  hasActivePremium,
  getCustomerInfo,
} from '../../services/purchases';
import { premiumApi } from '../../services/api';

function formatPrice(pkg: PurchasesPackage): string {
  return pkg.product.priceString;
}

function periodLabel(pkg: PurchasesPackage): string {
  switch (pkg.packageType) {
    case 'MONTHLY': return '/ month';
    case 'THREE_MONTH': return '/ 3 months';
    case 'SIX_MONTH': return '/ 6 months';
    case 'ANNUAL': return '/ year';
    default: return '';
  }
}

export const PremiumScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  const profile = useAuthStore((state) => state.profile);
  const setProfile = useAuthStore((state) => state.setProfile);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const info = await getCustomerInfo();
      if (info && hasActivePremium(info)) {
        setIsPremium(true);
      }

      const pkgs = await getOfferings();
      setPackages(pkgs);

      const threeMonth = pkgs.findIndex(p => p.packageType === 'THREE_MONTH');
      if (threeMonth >= 0) setSelectedIdx(threeMonth);
    } catch {
      // RevenueCat not configured yet — fall back to server plans
    }
    setLoading(false);
  }

  async function handleSubscribe() {
    if (packages.length === 0) {
      Alert.alert(
        'Premium Coming Soon',
        'Rishta24 Premium subscriptions will be available through the ' +
        (Platform.OS === 'ios' ? 'App Store' : 'Play Store') +
        ' very soon. Stay tuned!'
      );
      return;
    }

    setPurchasing(true);
    try {
      const customerInfo = await purchasePackage(packages[selectedIdx]);
      if (hasActivePremium(customerInfo)) {
        setIsPremium(true);
        if (profile) {
          setProfile({ ...profile, isPremium: true } as any);
        }
        Alert.alert('Welcome to Premium!', 'Aapka Rishta24 Premium ab active hai. Enjoy all VIP features!');
      }
    } catch (err: any) {
      if (err.userCancelled) {
        // user cancelled — do nothing
      } else {
        Alert.alert('Purchase Failed', err.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setPurchasing(false);
    }
  }

  async function handleRestore() {
    setPurchasing(true);
    try {
      const info = await restorePurchases();
      if (hasActivePremium(info)) {
        setIsPremium(true);
        if (profile) {
          setProfile({ ...profile, isPremium: true } as any);
        }
        Alert.alert('Restored!', 'Aapki Premium membership restore ho gayi hai.');
      } else {
        Alert.alert('No Purchase Found', 'Koi active premium subscription nahi mili. Agar aapne pehle li thi toh same Apple/Google account se login karein.');
      }
    } catch (err: any) {
      Alert.alert('Restore Failed', err.message || 'Please try again.');
    } finally {
      setPurchasing(false);
    }
  }

  if (isPremium) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={{ fontSize: 20 }}>←</Text>
          </TouchableOpacity>
          <Text style={typography.h3}>Rishta24 Premium</Text>
          <View style={{ width: 36 }} />
        </View>
        <View style={styles.premiumActive}>
          <Text style={{ fontSize: 48 }}>👑</Text>
          <Text style={[typography.h2, { marginTop: spacing.md, textAlign: 'center' }]}>
            You are a Premium Member!
          </Text>
          <Text style={[typography.bodySecondary, { textAlign: 'center', marginTop: spacing.sm }]}>
            Enjoy unlimited chats, profile boosts, see who visited you, and all VIP features.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={{ fontSize: 20 }}>←</Text>
        </TouchableOpacity>
        <Text style={typography.h3}>Rishta24 Premium</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroBanner}>
          <View style={styles.crownCircle}>
            <Text style={{ fontSize: 36 }}>👑</Text>
          </View>
          <Text style={[typography.h1, styles.heroTitle]}>Elevate Your Partner Search</Text>
          <Text style={[typography.bodySecondary, styles.heroSubtitle]}>
            Connect directly with verified families 3x faster with Rishta24 VIP Privileges
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: spacing.xxl }} />
        ) : packages.length > 0 ? (
          <View style={styles.plansSection}>
            <Text style={[typography.h3, styles.plansSectionTitle]}>Choose Your Plan</Text>
            {packages.map((pkg, idx) => {
              const isSelected = selectedIdx === idx;
              const isPopular = pkg.packageType === 'THREE_MONTH';
              return (
                <TouchableOpacity
                  key={pkg.identifier}
                  activeOpacity={0.9}
                  onPress={() => setSelectedIdx(idx)}
                  style={[
                    styles.planCard,
                    isPopular && styles.planPopular,
                    isSelected && styles.planSelected,
                  ]}
                >
                  {isPopular && (
                    <View style={styles.badgeBanner}>
                      <Text style={styles.badgeText}>MOST POPULAR</Text>
                    </View>
                  )}
                  <View style={styles.planRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.bodyMedium, { fontWeight: '700' }]}>
                        {pkg.product.title}
                      </Text>
                      <Text style={[typography.caption, { color: colors.textSecondary }]}>
                        {pkg.product.description}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.planPrice}>{formatPrice(pkg)}</Text>
                      <Text style={[typography.small, { color: colors.textMuted }]}>
                        {periodLabel(pkg)}
                      </Text>
                    </View>
                    <View style={styles.radioCircle}>
                      {isSelected && <View style={styles.radioInner} />}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <View style={styles.plansSection}>
            <Text style={[typography.bodySecondary, { textAlign: 'center', marginVertical: spacing.xl }]}>
              Premium plans will be available soon through the{' '}
              {Platform.OS === 'ios' ? 'App Store' : 'Play Store'}.
            </Text>
          </View>
        )}

        <View style={styles.featureGrid}>
          {[
            { icon: '💬', label: 'Unlimited Chats' },
            { icon: '👁️', label: 'See Profile Visitors' },
            { icon: '🚀', label: 'Profile Boost' },
            { icon: '🕶️', label: 'Incognito Browsing' },
            { icon: '📞', label: 'View Contact Info' },
            { icon: '⭐', label: '150 Daily Interests' },
          ].map((f, i) => (
            <View key={i} style={styles.featureItem}>
              <Text style={{ fontSize: 20 }}>{f.icon}</Text>
              <Text style={[typography.caption, { marginTop: 4, textAlign: 'center' }]}>{f.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.trustBox}>
          <Text style={styles.trustEmoji}>🔒</Text>
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={[typography.caption, { fontWeight: '700', color: colors.textPrimary }]}>
              Secure Payment via {Platform.OS === 'ios' ? 'Apple' : 'Google Play'}
            </Text>
            <Text style={[typography.small, { color: colors.textSecondary }]}>
              Subscription managed by your {Platform.OS === 'ios' ? 'Apple ID' : 'Google account'}. Cancel anytime.
            </Text>
          </View>
        </View>

        <Button
          title={purchasing ? 'Processing...' : 'Subscribe Now 👑'}
          onPress={handleSubscribe}
          loading={purchasing}
          size="large"
          variant="gold"
          style={{ marginTop: spacing.md }}
        />

        <TouchableOpacity onPress={handleRestore} style={styles.restoreBtn}>
          <Text style={styles.restoreText}>Restore Previous Purchase</Text>
        </TouchableOpacity>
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
  heroBanner: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingTop: spacing.md,
  },
  crownCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFFBEB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.gold,
    marginBottom: spacing.md,
    ...shadows.gold,
  },
  heroTitle: {
    textAlign: 'center',
    fontSize: 22,
    color: colors.textPrimary,
  },
  heroSubtitle: {
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: 20,
    maxWidth: 320,
  },
  plansSection: {
    marginBottom: spacing.md,
  },
  plansSectionTitle: {
    marginBottom: spacing.md,
    fontSize: 18,
  },
  planCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    position: 'relative',
    ...shadows.card,
  },
  planPopular: {
    borderColor: colors.gold,
  },
  planSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySubtle,
  },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  planPrice: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  badgeBanner: {
    position: 'absolute',
    top: -12,
    right: spacing.xl,
    backgroundColor: colors.gold,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
    borderRadius: radius.full,
    ...shadows.gold,
  },
  badgeText: {
    color: '#3B2904',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  featureItem: {
    width: '30%',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  trustBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  trustEmoji: {
    fontSize: 24,
  },
  premiumActive: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  restoreBtn: {
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
  },
  restoreText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});
