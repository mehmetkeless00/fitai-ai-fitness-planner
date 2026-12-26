import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getExerciseVolume } from '@fitflow/core';
import Card from '../ui/Card';

const REST_FOCUSES = new Set([
  'Active Recovery',
  'Active Recovery & Mobility',
  'Rest or Active Recovery',
  'Complete Rest',
]);

export default function WorkoutDay({ day, t, maps, lang, onExercisePress, onSwap, isToday, defaultOpen }) {
  const [open, setOpen] = useState(() => defaultOpen ?? !!isToday);
  const isRest = !day.exercises || day.exercises.length === 0;
  const isRestType = REST_FOCUSES.has(day.focus);

  const dayLabel = maps?.days?.[day.day] || day.day;
  const focusLabel = maps?.workoutFocus?.[day.focus] || day.focus;

  return (
    <Card className={`mb-3${isToday ? ' border-accent dark:border-accent' : ''}`}>
      <Pressable
        onPress={() => !isRest && setOpen((v) => !v)}
        className="flex-row items-center justify-between"
        accessibilityRole="button"
        accessibilityLabel={`${dayLabel}${focusLabel ? ', ' + focusLabel : ''}`}
        accessibilityState={{ expanded: open }}
      >
        <View className="flex-1 mr-2">
          <View className="flex-row items-center gap-1.5">
            {isToday && <View className="w-1.5 h-1.5 rounded-full bg-accent" />}
            <Text className="font-semibold text-ink-900 dark:text-white">{dayLabel}</Text>
          </View>
          {focusLabel && (
            <Text className="text-xs text-ink-300 dark:text-slate-500 mt-0.5">{focusLabel}</Text>
          )}
        </View>
        <View className="flex-row items-center gap-2">
          {isRest ? (
            <Text className="text-xs text-ink-300 dark:text-slate-500">{t.rest}</Text>
          ) : isRestType ? (
            <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color="#A7A8AD" />
          ) : (
            <>
              <Text className="text-xs text-ink-300 dark:text-slate-500">
                {day.exercises.length} {t.exercises}
              </Text>
              <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color="#A7A8AD" />
            </>
          )}
        </View>
      </Pressable>

      {open && !isRest && (
        <View className="mt-3 gap-2">
          {day.exercises.map((ex, i) => {
            const volume = getExerciseVolume(ex, lang);
            return (
              <View key={i} className="bg-canvas dark:bg-slate-700 rounded-[11px] flex-row items-center">
                <Pressable
                  onPress={() => onExercisePress(ex)}
                  className="flex-1 pl-3 pr-2 py-2.5 flex-row items-center justify-between active:opacity-80"
                  accessibilityRole="button"
                  accessibilityLabel={ex.name}
                >
                  <View className="flex-1 mr-2">
                    <Text className="text-sm font-semibold text-ink-900 dark:text-white">{ex.name}</Text>
                    <Text className="text-sm text-ink-500 dark:text-slate-400 mt-0.5">
                      {volume.timed ? volume.text : `${ex.sets} ${t.sets} × ${ex.reps} ${t.reps}`}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={14} color="#CBD5E1" />
                </Pressable>
                {ex.alternatives?.length > 0 && (
                  <Pressable
                    onPress={() => onSwap(day, i)}
                    className="items-center justify-center active:opacity-60"
                    style={{ width: 44, height: 44 }}
                    accessibilityRole="button"
                    accessibilityLabel={`${t.swap}: ${ex.name}`}
                  >
                    <Ionicons name="swap-horizontal" size={18} color="#14C06A" />
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      )}
    </Card>
  );
}
