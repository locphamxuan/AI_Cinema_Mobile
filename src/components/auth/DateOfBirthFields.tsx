import React, { useRef } from 'react';
import { Text, TextInput, View, type StyleProp, type TextStyle } from 'react-native';
import { useTheme } from '../../theme';
import { styles } from '../../styles/components/auth/AuthModal.styles';

const digitsOnly = (value: string, maxLen: number) => value.replace(/\D/g, '').slice(0, maxLen);

export interface DateOfBirthValue {
  day: string;
  month: string;
  year: string;
}

interface Props {
  value: DateOfBirthValue;
  onChange: (next: DateOfBirthValue) => void;
  inputStyle: StyleProp<TextStyle>;
}

/** Sign-up date of birth as day / month / year, digits only; a full part moves the cursor to the next one (18+ rule). */
export function DateOfBirthFields({ value, onChange, inputStyle }: Props) {
  const { colors } = useTheme();
  const monthRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const yearRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const part = {
    placeholderTextColor: colors.textMuted,
    keyboardType: 'number-pad' as const,
    autoComplete: 'off' as const,
    importantForAutofill: 'no' as const,
  };
  const slash = <Text style={[styles.dobSlash, { color: colors.textMuted }]}>/</Text>;

  return (
    <View style={styles.dobRow}>
      <TextInput
        {...part}
        value={value.day}
        onChangeText={(v) => {
          const day = digitsOnly(v, 2);
          onChange({ ...value, day });
          if (day.length === 2) monthRef.current?.focus();
        }}
        placeholder="Ngày (14)"
        maxLength={2}
        accessibilityLabel="Ngày sinh"
        style={[inputStyle, styles.dobPart]}
      />
      {slash}
      <TextInput
        {...part}
        ref={monthRef}
        value={value.month}
        onChangeText={(v) => {
          const month = digitsOnly(v, 2);
          onChange({ ...value, month });
          if (month.length === 2) yearRef.current?.focus();
        }}
        placeholder="Tháng (05)"
        maxLength={2}
        accessibilityLabel="Tháng sinh"
        style={[inputStyle, styles.dobPart]}
      />
      {slash}
      <TextInput
        {...part}
        ref={yearRef}
        value={value.year}
        onChangeText={(v) => onChange({ ...value, year: digitsOnly(v, 4) })}
        placeholder="Năm (2003)"
        maxLength={4}
        accessibilityLabel="Năm sinh"
        style={[inputStyle, styles.dobYear]}
      />
    </View>
  );
}
