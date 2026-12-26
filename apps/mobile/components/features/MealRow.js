import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../ui/Card';

export default function MealRow({ slot, meal, t, onSwap }) {
  if (!meal) return null;

  const slotLabel = t.meals[slot] || slot;

  return (
    <Card className="mb-3">
      {/* Slot label + kcal */}
      <View className="flex-row items-center justify-between mb-1.5">
        <Text
          style={{ fontSize: 11.5, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' }}
          className="text-ink-300 dark:text-slate-500"
        >
          {slotLabel}
        </Text>
        <Text className="text-sm font-bold text-ink-700 dark:text-slate-200">
          {meal.calories} <Text className="text-xs font-normal text-ink-300">{t.meals.kcal}</Text>
        </Text>
      </View>

      {/* Meal name */}
      <Text className="text-base font-semibold text-ink-900 dark:text-white mb-1.5">
        {meal.name}
      </Text>

      {/* Description */}
      {meal.description && (
        <Text className="text-xs text-ink-300 dark:text-slate-500 mb-1.5">{meal.description}</Text>
      )}

      {/* Macro chips */}
      <View className="flex-row items-center gap-3">
        <MacroChip prefix={t.overview.protein.charAt(0)} value={meal.macros?.protein} color="text-accent" />
        <MacroChip prefix={t.overview.carbs.charAt(0)} value={meal.macros?.carbs} color="text-[#F5A524]" />
        <MacroChip prefix={t.overview.fat.charAt(0)} value={meal.macros?.fat} color="text-[#7C8CFF]" />
        <Pressable
          onPress={onSwap}
          className="flex-row items-center gap-1.5 ml-auto active:opacity-60"
          style={{ minHeight: 44 }}
          accessibilityRole="button"
          accessibilityLabel={`${t.meals.swapTitle}: ${meal.name}`}
        >
          <Ionicons name="swap-horizontal" size={16} color="#0E8A4C" />
          <Text className="text-xs font-semibold text-accent-600 dark:text-accent">{t.meals.swapTitle}</Text>
        </Pressable>
      </View>
    </Card>
  );
}

function MacroChip({ prefix, value, color }) {
  if (value == null) return null;
  return (
    <Text className="text-xs font-semibold">
      <Text className={color}>{prefix} </Text>
      <Text className="text-ink-500 dark:text-slate-400">{value}g</Text>
    </Text>
  );
}
