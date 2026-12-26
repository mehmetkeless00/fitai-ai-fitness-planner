import { View, Text, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { toggleGroceryItem, translateMealPlan, translations, updatePlanData } from '@fitflow/core';
import Card from '../../components/ui/Card';
import { usePlan } from '../../hooks/usePlan';
import { useLanguage } from '../../i18n/LanguageContext';

export default function ShoppingModal() {
  const router = useRouter();
  const { plan, refreshPlan } = usePlan();
  const { t, lang } = useLanguage();

  const data = translateMealPlan(plan?.data, lang);
  const lists = Object.entries(data?.groceryList || {});
  const checked = data?.groceryChecked || [];
  const all = lists.flatMap(([, items]) => items);
  const done = all.filter((item) => checked.includes(item)).length;
  const categories = (translations[lang] || translations.en).maps.groceryCategories;

  function toggle(item) {
    updatePlanData(plan.id, toggleGroceryItem(data, item));
    Haptics.selectionAsync();
    refreshPlan();
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas dark:bg-slate-900">
      <ScrollView className="flex-1" contentContainerClassName="px-4 py-6 gap-4">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-xl font-bold text-ink-900 dark:text-white" accessibilityRole="header">
              {t.meals.shoppingList}
            </Text>
            <Text className="text-sm text-ink-500 dark:text-slate-400 mt-0.5">{done} / {all.length}</Text>
          </View>
          <Pressable
            onPress={() => router.back()}
            className="px-4 rounded-full bg-paper border border-line dark:bg-slate-800 dark:border-slate-700 items-center justify-center"
            style={{ minHeight: 44 }}
            accessibilityRole="button"
            accessibilityLabel={t.settings.close}
          >
            <Text className="text-ink-500 dark:text-slate-300 font-medium text-sm">{t.settings.close}</Text>
          </Pressable>
        </View>

        {lists.map(([category, items]) => (
          <Card key={category}>
            <Text className="text-sm font-semibold text-accent-600 dark:text-accent mb-1">
              {categories[category] || category}
            </Text>
            {items.map((item) => (
              <GroceryRow key={item} item={item} checked={checked.includes(item)} onPress={() => toggle(item)} />
            ))}
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function GroceryRow({ item, checked, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-3 active:opacity-70"
      style={{ minHeight: 44 }}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={item}
    >
      <View
        className={`w-5 h-5 rounded border-2 items-center justify-center ${
          checked ? 'bg-accent border-accent' : 'border-line dark:border-slate-600'
        }`}
      >
        {checked && <Ionicons name="checkmark" size={14} color="#062815" />}
      </View>
      <Text
        className={`flex-1 text-sm ${
          checked ? 'text-ink-500 dark:text-slate-400 line-through' : 'text-ink-900 dark:text-white'
        }`}
      >
        {item}
      </Text>
    </Pressable>
  );
}
