import { Pressable, Text, ActivityIndicator, useColorScheme } from 'react-native';

export default function Button({
  onPress,
  children,
  loading = false,
  disabled = false,
  variant = 'primary',
  className = '',
}) {
  const isDark = useColorScheme() === 'dark';
  const base = 'py-3.5 px-6 rounded-[12px] items-center justify-center flex-row gap-2';
  const variants = {
    primary: 'bg-accent active:bg-accent-600',
    secondary: 'border border-line dark:border-slate-600 active:bg-canvas dark:active:bg-slate-800',
    danger: 'bg-semantic-danger active:opacity-80',
  };
  const textVariants = {
    primary: 'text-[#062815] font-semibold',
    secondary: 'text-ink-700 dark:text-slate-200 font-medium',
    danger: 'text-white font-semibold',
  };
  const spinnerColors = {
    primary: '#062815',
    secondary: isDark ? '#E2E8F0' : '#3A3B40',
    danger: '#fff',
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      className={`${base} ${variants[variant]} ${(disabled || loading) ? 'opacity-50' : ''} ${className}`}
    >
      {loading && <ActivityIndicator size="small" color={spinnerColors[variant]} />}
      <Text className={textVariants[variant]}>{children}</Text>
    </Pressable>
  );
}
