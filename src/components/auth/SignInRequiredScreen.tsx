import React from 'react';
import { Image, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUiStore } from '../../store';
import { useTheme } from '../../theme';
import { Button } from '../common/Button';
import { styles } from '../../styles/components/auth/SignInRequiredScreen.styles';

/**
 * Shown instead of the app while nobody is signed in: every screen needs an account (owner's decision, 2026-12-01),
 * so there is no Guest mode. Both buttons open the same sign-in / sign-up form.
 */
export const SignInRequiredScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const openAuthModal = useUiStore((s) => s.openAuthModal);

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.hero}>
        <Image source={require('../../../assets/images/icon.png')} style={styles.logo} accessibilityIgnoresInvertColors />
        <Text style={[styles.title, { color: colors.text }]}>AI Cinema</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Đăng nhập để xem phim, lưu phim yêu thích và theo dõi tập đang xem dở.
        </Text>
      </View>
      <View style={styles.actions}>
        <Button label="Đăng nhập" onPress={() => openAuthModal('login')} />
        <Button label="Tạo tài khoản" variant="secondary" onPress={() => openAuthModal('register')} />
      </View>
    </View>
  );
};
