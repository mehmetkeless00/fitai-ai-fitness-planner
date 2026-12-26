import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Button from '../ui/Button';
import { useLanguage } from '../../i18n/LanguageContext';

export default function NoPlan({ icon }) {
  const router = useRouter();
  const { t } = useLanguage();

  return (
    <SafeAreaView className="flex-1 bg-canvas dark:bg-slate-900 items-center justify-center px-8">
      <View className="items-center gap-3">
        <View className="w-16 h-16 rounded-[20px] bg-paper dark:bg-slate-800 border border-line dark:border-slate-700 items-center justify-center">
          <Ionicons name={icon} size={28} color="#A7A8AD" />
        </View>
        <Text className="text-base font-semibold text-ink-900 dark:text-white text-center">
          {t.overview.noActivePlan}
        </Text>
        <Button onPress={() => router.push('/create')} className="mt-2">{t.welcome.cta}</Button>
      </View>
    </SafeAreaView>
  );
}
