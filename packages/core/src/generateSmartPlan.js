/**
 * Rule-based fitness plan generator.
 * Builds complete 7-day personalized plans from sports-science formulas
 * (Mifflin-St Jeor BMR, TDEE activity factors, goal-based macro splits).
 * Supports all fitness goals, experience levels, and dietary preferences.
 */

import { getPlanStrings } from './planStrings.js';
import { createAllergenCheck } from './allergens.js';
import { toDateKey, daysAgoKey, parseDateKey } from './dates.js';

// Below this, a plan needs medical supervision, so neither the generator nor an
// adjustment may go lower, whatever the goal's deficit works out to.
const MIN_DAILY_CALORIES = 1200;

// Top of the 1.6-2.2 g/kg range the app recommends; more has no added benefit.
const MAX_PROTEIN_PER_KG = 2.2;

const MIN_WEIGHT_LOSS_AGE = 18;

// A calorie deficit during growth belongs with a doctor, not an app.
export function isGoalAllowed(goal, age) {
  return goal !== 'lose-weight' || !(Number(age) < MIN_WEIGHT_LOSS_AGE);
}

export function generateSmartPlan(userProfile) {
  const {
    age,
    gender,
    height,
    weight,
    experience,
    frequency,
    dietaryPreference,
    allergies = '',
    lang = 'en',
  } = userProfile;
  const fitnessGoal = isGoalAllowed(userProfile.fitnessGoal, age) ? userProfile.fitnessGoal : 'general-fitness';

  const bmr = calculateBMR(age, gender, height, weight);
  const activityFactor = getActivityFactor(frequency);
  const tdee = Math.round(bmr * activityFactor);
  const { dailyCalories: goalCalories, goal } = adjustForGoal(tdee, fitnessGoal);
  const dailyCalories = Math.max(MIN_DAILY_CALORIES, goalCalories);
  const macros = calculateMacros(dailyCalories, fitnessGoal, weight, dietaryPreference);

  const workoutPlan = generateWorkoutPlan(experience, frequency, fitnessGoal);
  const mealPlan = generateMealPlan(dailyCalories, macros, dietaryPreference, allergies, workoutPlan, lang);
  const hydration = generateHydrationRecommendation(weight, age, frequency);

  const recoveryScore = generateRecoveryScore(frequency, age, fitnessGoal, dailyCalories, tdee);
  const dailyHabitTips = generateDailyHabitTips(fitnessGoal, experience, frequency);
  const riskFlags = generateRiskFlags(frequency, dailyCalories, tdee, age, fitnessGoal);
  const groceryList = generateGroceryList(mealPlan);

  const { text: advice, _adviceIdx } = generatePersonalizedAdvice(fitnessGoal, experience, age, gender, lang);

  return {
    lang,
    dailyCalories,
    macros,
    hydration,
    workoutPlan,
    mealPlan,
    advice,
    _adviceIdx,
    recoveryScore,
    dailyHabitTips,
    riskFlags,
    groceryList,
    _metadata: {
      bmr: Math.round(bmr),
      tdee,
      activityFactor: activityFactor.toFixed(2),
      goal,
      calculatedAt: new Date().toISOString(),
      disclaimer: '⚠️ This plan is educational and not medical advice. Consult a healthcare provider before starting.',
    },
  };
}

// ============================================
// CORE CALCULATIONS
// ============================================

function calculateBMR(age, gender, height, weight) {
  if (gender === 'male') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
}

function getActivityFactor(frequency) {
  if (frequency <= 2) return 1.2;
  if (frequency <= 3) return 1.375;
  if (frequency <= 5) return 1.55;
  if (frequency <= 6) return 1.725;
  return 1.9;
}

function adjustForGoal(tdee, goal) {
  if (goal === 'build-muscle') {
    return { dailyCalories: Math.round(tdee + 400), goal: 'Muscle Building (+400 cal/day)' };
  } else if (goal === 'lose-weight') {
    return { dailyCalories: Math.round(tdee - 400), goal: 'Fat Loss (-400 cal/day)' };
  } else if (goal === 'endurance') {
    return { dailyCalories: Math.round(tdee), goal: 'Endurance (Maintenance)' };
  } else if (goal === 'flexibility') {
    return { dailyCalories: Math.round(tdee - 100), goal: 'Flexibility (Slight Deficit)' };
  } else if (goal === 'performance') {
    return { dailyCalories: Math.round(tdee + 200), goal: 'Performance (Slight Surplus)' };
  } else {
    return { dailyCalories: Math.round(tdee), goal: 'General Fitness (Maintenance)' };
  }
}

// Diets that are defined by their carbs. Keto also has an absolute limit,
// because a share of a high calorie target would be too much for ketosis.
const DIET_CARBS = {
  keto: { share: 0.08, maxGrams: 50 },
  'low-carb': { share: 0.25, maxGrams: Infinity },
};

function calculateMacros(calories, goal, weight, dietaryPreference) {
  let proteinPercentage, carbPercentage, fatPercentage;

  if (goal === 'build-muscle') {
    proteinPercentage = 0.32;
    carbPercentage = 0.48;
    fatPercentage = 0.2;
  } else if (goal === 'lose-weight') {
    proteinPercentage = 0.38;
    carbPercentage = 0.4;
    fatPercentage = 0.22;
  } else if (goal === 'endurance') {
    proteinPercentage = 0.25;
    carbPercentage = 0.55;
    fatPercentage = 0.2;
  } else if (goal === 'flexibility') {
    proteinPercentage = 0.25;
    carbPercentage = 0.5;
    fatPercentage = 0.25;
  } else if (goal === 'performance') {
    proteinPercentage = 0.3;
    carbPercentage = 0.5;
    fatPercentage = 0.2;
  } else {
    proteinPercentage = 0.28;
    carbPercentage = 0.5;
    fatPercentage = 0.22;
  }

  // Percentages alone overshoot at high calories, so the excess goes to carbs.
  const maxProteinPercentage = (weight * MAX_PROTEIN_PER_KG * 4) / calories;
  if (proteinPercentage > maxProteinPercentage) {
    carbPercentage += proteinPercentage - maxProteinPercentage;
    proteinPercentage = maxProteinPercentage;
  }

  const dietCarbs = DIET_CARBS[dietaryPreference];
  if (dietCarbs) {
    carbPercentage = Math.min(dietCarbs.share, (dietCarbs.maxGrams * 4) / calories);
  }

  const proteinCalories = Math.floor(calories * proteinPercentage);
  const carbCalories = Math.round(calories * carbPercentage);
  const fatCalories = calories - proteinCalories - carbCalories;

  return {
    protein: {
      grams: Math.round(proteinCalories / 4),
      percentage: Math.round(proteinPercentage * 100),
      recommendedPerKg: `${(1.6).toFixed(1)}-${(2.2).toFixed(1)}g/kg`,
    },
    carbs: {
      grams: Math.round(carbCalories / 4),
      percentage: Math.round(carbPercentage * 100),
    },
    fat: {
      grams: Math.round(fatCalories / 9),
      percentage: Math.round((fatCalories / calories) * 100),
    },
  };
}

// ============================================
// WORKOUT GENERATION
// ============================================

function generateWorkoutPlan(experience, frequency, goal) {
  if (goal === 'endurance') {
    return generateEndurancePlan(experience, frequency);
  } else if (goal === 'flexibility') {
    return generateFlexibilityPlan(experience, frequency);
  } else if (goal === 'performance') {
    return generatePerformancePlan(experience, frequency);
  }

  const basePlans = {
    beginner: generateBeginnerPlan(frequency, goal),
    intermediate: generateIntermediatePlan(frequency, goal),
    advanced: generateAdvancedPlan(frequency, goal),
    elite: generateElitePlan(frequency, goal),
  };

  return basePlans[experience] || basePlans.beginner;
}

function generateBeginnerPlan(frequency, goal) {
  const plans = {
    3: [
      {
        day: 'Monday',
        focus: 'Full Body Strength',
        warmupMinutes: 5,
        warmupExercises: [
          '3 mins light cardio (walking, easy bike)',
          'Arm circles 10x each direction',
          'Bodyweight squats 10x',
          'Push-ups 5x (or wall push-ups)',
        ],
        totalEstimatedTime: 50,
        exercises: [
          {
            name: 'Barbell Back Squat',
            sets: 3,
            reps: 8,
            restTime: 120,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Quadriceps', 'Glutes', 'Hamstrings'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 5, weight: 'bodyweight' },
              { reps: 3, weight: '50%' },
            ],
            estimatedDuration: 12,
            alternatives: ['Leg Press', 'Goblet Squats', 'Smith Machine Squat'],
          },
          {
            name: 'Barbell Bench Press',
            sets: 3,
            reps: 8,
            restTime: 120,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Chest', 'Triceps', 'Front Delts'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 5, weight: 'bar' },
              { reps: 3, weight: '50%' },
            ],
            estimatedDuration: 12,
            alternatives: ['Dumbbell Bench Press', 'Machine Press', 'Push-ups'],
          },
          {
            name: 'Barbell Bent-Over Row',
            sets: 3,
            reps: 8,
            restTime: 120,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Back', 'Biceps', 'Rear Delts'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 5, weight: 'bar' },
              { reps: 3, weight: '50%' },
            ],
            estimatedDuration: 12,
            alternatives: ['Dumbbell Rows', 'Machine Row', 'Lat Pulldown'],
          },
          {
            name: 'Dumbbell Curls',
            sets: 2,
            reps: 10,
            restTime: 60,
            intensity: 'Light',
            rpe: 'RPE 5-6',
            muscleGroups: ['Biceps'],
            exerciseType: 'Isolation',
            estimatedDuration: 8,
            alternatives: ['Barbell Curls', 'Cable Curls'],
          },
        ],
        cooldownExercises: [
          { name: 'Chest & Front Shoulder Stretch', duration: 2 },
          { name: 'Back Stretch', duration: 2 },
          { name: 'Quadriceps Stretch', duration: 2 },
        ],
        recoveryTips: 'Focus on form over weight. Rest 48 hours before next full-body session.',
        progressionGuidance: 'Week 1-2: Master form and movement. Week 3-4: Add 1-2 reps per set. Week 5: Increase weight 5-10lbs.',
      },
      {
        day: 'Wednesday',
        focus: 'Full Body Power & Cardio',
        warmupMinutes: 5,
        warmupExercises: [
          '2 mins light jogging or rowing',
          'Arm swings 10x each direction',
          'Leg swings 10x each leg',
          'Cat-cow stretches 8x',
        ],
        totalEstimatedTime: 55,
        exercises: [
          {
            name: 'Barbell Deadlift',
            sets: 3,
            reps: 5,
            restTime: 180,
            intensity: 'High',
            rpe: 'RPE 7-8',
            muscleGroups: ['Back', 'Glutes', 'Hamstrings', 'Core'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 3, weight: 'bar' },
              { reps: 2, weight: '50%' },
              { reps: 1, weight: '75%' },
            ],
            estimatedDuration: 15,
            alternatives: ['Romanian Deadlift', 'Trap Bar Deadlift'],
          },
          {
            name: 'Incline Dumbbell Bench',
            sets: 3,
            reps: 10,
            restTime: 90,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Upper Chest', 'Front Delts', 'Triceps'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Incline Barbell Press', 'Machine Incline Press'],
          },
          {
            name: 'Pull-ups or Lat Pulldown',
            sets: 3,
            reps: 8,
            restTime: 90,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Back', 'Biceps'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Assisted Pull-ups', 'Resistance Band Pull-ups'],
          },
          {
            name: 'Light Cardio',
            sets: 1,
            reps: 15,
            restTime: 0,
            intensity: 'Light',
            rpe: 'RPE 4-5',
            muscleGroups: ['Full Body'],
            exerciseType: 'Cardio',
            estimatedDuration: 15,
            alternatives: ['Treadmill', 'Bike', 'Elliptical', 'Jump rope'],
          },
        ],
        cooldownExercises: [
          { name: 'Full Body Stretch', duration: 3 },
          { name: 'Child\'s Pose', duration: 2 },
        ],
        recoveryTips: 'Power day - prioritize quality reps. Light cardio to promote recovery.',
        progressionGuidance: 'Focus on explosive movement. Add 1 rep to cardio each week.',
      },
      {
        day: 'Friday',
        focus: 'Full Body Hypertrophy',
        warmupMinutes: 5,
        warmupExercises: [
          '2 mins light cardio',
          'Band pull-aparts 15x',
          'Bodyweight squats 10x',
        ],
        totalEstimatedTime: 45,
        exercises: [
          {
            name: 'Goblet Squats',
            sets: 3,
            reps: 12,
            restTime: 90,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Quadriceps', 'Glutes'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Leg Press', 'Smith Machine Squat'],
          },
          {
            name: 'Dumbbell Bench Press',
            sets: 3,
            reps: 12,
            restTime: 90,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Chest', 'Triceps', 'Front Delts'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Machine Press', 'Barbell Bench Press'],
          },
          {
            name: 'Dumbbell Rows',
            sets: 3,
            reps: 12,
            restTime: 90,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Back', 'Biceps'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Barbell Rows', 'Machine Row', 'Cable Rows'],
          },
          {
            name: 'Tricep Rope Pushdown',
            sets: 2,
            reps: 12,
            restTime: 60,
            intensity: 'Light',
            rpe: 'RPE 5-6',
            muscleGroups: ['Triceps'],
            exerciseType: 'Isolation',
            estimatedDuration: 6,
            alternatives: ['Dips', 'Tricep Machine'],
          },
        ],
        cooldownExercises: [
          { name: 'Chest Stretch', duration: 2 },
          { name: 'Shoulder Stretch', duration: 2 },
          { name: 'Tricep Stretch', duration: 2 },
        ],
        recoveryTips: 'Higher reps focus on muscle pump. Stay hydrated.',
        progressionGuidance: 'Week 1-2: Get a good pump. Week 3-4: Add 2-3 reps. Week 5: Increase weight.',
      },
      {
        day: 'Sunday',
        focus: 'Active Recovery',
        warmupMinutes: 0,
        warmupExercises: [],
        totalEstimatedTime: 30,
        exercises: [
          {
            name: 'Light Walk or Stretch Session',
            sets: 1,
            reps: 30,
            restTime: 0,
            intensity: 'Very Light',
            rpe: 'RPE 2-3',
            muscleGroups: ['Full Body'],
            exerciseType: 'Recovery',
            estimatedDuration: 30,
            alternatives: ['Yoga', 'Swimming', 'Light cycling'],
          },
        ],
        cooldownExercises: [],
        recoveryTips: 'Prioritize sleep tonight. Hydrate well.',
        progressionGuidance: 'Rest day - focus on recovery and preparing for the week ahead.',
      },
    ],
    4: [
      {
        day: 'Monday',
        focus: 'Chest & Triceps',
        warmupMinutes: 5,
        warmupExercises: [
          '3 mins light cardio',
          'Arm circles 10x each direction',
          'Band pull-aparts 15x',
          'Light push-ups 5x',
        ],
        totalEstimatedTime: 50,
        exercises: [
          {
            name: 'Barbell Bench Press',
            sets: 4,
            reps: 6,
            restTime: 120,
            intensity: 'High',
            rpe: 'RPE 7-8',
            muscleGroups: ['Chest', 'Triceps', 'Front Delts'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 5, weight: 'bar' },
              { reps: 3, weight: '50%' },
              { reps: 1, weight: '75%' },
            ],
            estimatedDuration: 14,
            alternatives: ['Dumbbell Bench Press', 'Machine Press'],
          },
          {
            name: 'Incline Dumbbell Press',
            sets: 3,
            reps: 10,
            restTime: 90,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Upper Chest', 'Front Delts'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Incline Barbell Press', 'Machine Incline Press'],
          },
          {
            name: 'Cable Flyes',
            sets: 3,
            reps: 12,
            restTime: 75,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Chest'],
            exerciseType: 'Isolation',
            estimatedDuration: 9,
            alternatives: ['Dumbbell Flyes', 'Machine Flyes'],
          },
          {
            name: 'Tricep Rope Pushdown',
            sets: 3,
            reps: 12,
            restTime: 60,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Triceps'],
            exerciseType: 'Isolation',
            estimatedDuration: 8,
            alternatives: ['Dips', 'Overhead Extension'],
          },
        ],
        cooldownExercises: [
          { name: 'Chest Stretch', duration: 2 },
          { name: 'Tricep Stretch', duration: 2 },
          { name: 'Shoulder Stretch', duration: 2 },
        ],
        recoveryTips: 'Push day. Adequate protein intake crucial for recovery.',
        progressionGuidance: 'Week 1-2: Dial in form. Week 3-4: Add 1-2 reps or 5lbs. Week 5: Deload.',
      },
      {
        day: 'Tuesday',
        focus: 'Back & Biceps',
        warmupMinutes: 5,
        warmupExercises: [
          '3 mins light cardio',
          'Scapular pull-ups 8x',
          'Band pull-aparts 15x',
          'Arm swings 10x each direction',
        ],
        totalEstimatedTime: 50,
        exercises: [
          {
            name: 'Barbell Bent-Over Row',
            sets: 4,
            reps: 6,
            restTime: 120,
            intensity: 'High',
            rpe: 'RPE 7-8',
            muscleGroups: ['Back', 'Biceps'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 5, weight: 'bar' },
              { reps: 3, weight: '50%' },
              { reps: 1, weight: '75%' },
            ],
            estimatedDuration: 14,
            alternatives: ['Dumbbell Rows', 'Machine Row'],
          },
          {
            name: 'Pull-ups or Lat Pulldown',
            sets: 3,
            reps: 8,
            restTime: 120,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Back', 'Biceps'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Assisted Pull-ups', 'Resistance Band Pull-ups'],
          },
          {
            name: 'Dumbbell Curls',
            sets: 3,
            reps: 10,
            restTime: 75,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Biceps'],
            exerciseType: 'Isolation',
            estimatedDuration: 9,
            alternatives: ['Barbell Curls', 'Cable Curls'],
          },
          {
            name: 'Face Pulls',
            sets: 3,
            reps: 15,
            restTime: 60,
            intensity: 'Light',
            rpe: 'RPE 5-6',
            muscleGroups: ['Rear Delts', 'Back'],
            exerciseType: 'Isolation',
            estimatedDuration: 8,
            alternatives: ['Reverse Pec Deck', 'Band Pull-aparts'],
          },
        ],
        cooldownExercises: [
          { name: 'Back Stretch', duration: 2 },
          { name: 'Shoulder Stretch', duration: 2 },
          { name: 'Bicep Stretch', duration: 2 },
        ],
        recoveryTips: 'Pull day. Avoid deadlifts today to manage fatigue.',
        progressionGuidance: 'Week 1-2: Focus on mind-muscle connection. Week 3-4: Add 1-2 reps. Week 5: Deload.',
      },
      {
        day: 'Thursday',
        focus: 'Legs & Core',
        warmupMinutes: 5,
        warmupExercises: [
          '3 mins light cardio',
          'Bodyweight squats 10x',
          'Leg swings 10x each leg',
          'Cat-cow stretches 8x',
        ],
        totalEstimatedTime: 55,
        exercises: [
          {
            name: 'Barbell Back Squat',
            sets: 4,
            reps: 6,
            restTime: 150,
            intensity: 'High',
            rpe: 'RPE 7-8',
            muscleGroups: ['Quadriceps', 'Glutes', 'Hamstrings'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 5, weight: 'bodyweight' },
              { reps: 3, weight: '50%' },
              { reps: 1, weight: '75%' },
            ],
            estimatedDuration: 14,
            alternatives: ['Leg Press', 'Smith Machine Squat'],
          },
          {
            name: 'Romanian Deadlift',
            sets: 3,
            reps: 8,
            restTime: 120,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Hamstrings', 'Glutes', 'Back'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Leg Curls', 'Good Mornings'],
          },
          {
            name: 'Leg Extension',
            sets: 3,
            reps: 12,
            restTime: 75,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Quadriceps'],
            exerciseType: 'Isolation',
            estimatedDuration: 9,
            alternatives: ['Leg Press (high reps)', 'Smith Machine Squat (high reps)'],
          },
          {
            name: 'Ab Wheel Rollout or Hanging Leg Raises',
            sets: 3,
            reps: 10,
            restTime: 60,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Core', 'Abs'],
            exerciseType: 'Isolation',
            estimatedDuration: 8,
            alternatives: ['Cable Crunches', 'Decline Sit-ups'],
          },
        ],
        cooldownExercises: [
          { name: 'Quadriceps Stretch', duration: 2 },
          { name: 'Hamstring Stretch', duration: 2 },
          { name: 'Hip Flexor Stretch', duration: 2 },
        ],
        recoveryTips: 'Leg day is demanding. Ensure adequate carbs and protein post-workout.',
        progressionGuidance: 'Week 1-2: Form focus. Week 3-4: Add 1-2 reps or 5-10lbs to squats. Week 5: Deload.',
      },
      {
        day: 'Friday',
        focus: 'Shoulders & Arms',
        warmupMinutes: 5,
        warmupExercises: [
          '3 mins light cardio',
          'Arm circles 10x each direction',
          'Band pull-aparts 15x',
          'Light lateral raises 12x',
        ],
        totalEstimatedTime: 50,
        exercises: [
          {
            name: 'Overhead Press',
            sets: 4,
            reps: 8,
            restTime: 120,
            intensity: 'High',
            rpe: 'RPE 7-8',
            muscleGroups: ['Shoulders', 'Triceps'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 5, weight: 'bar' },
              { reps: 3, weight: '50%' },
            ],
            estimatedDuration: 12,
            alternatives: ['Dumbbell Shoulder Press', 'Machine Shoulder Press'],
          },
          {
            name: 'Lateral Raises',
            sets: 3,
            reps: 12,
            restTime: 60,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Shoulders'],
            exerciseType: 'Isolation',
            estimatedDuration: 8,
            alternatives: ['Cable Lateral Raises', 'Machine Lateral Raises'],
          },
          {
            name: 'Barbell Curls',
            sets: 3,
            reps: 10,
            restTime: 75,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Biceps'],
            exerciseType: 'Isolation',
            estimatedDuration: 8,
            alternatives: ['Dumbbell Curls', 'Cable Curls'],
          },
          {
            name: 'Tricep Rope Pushdown',
            sets: 3,
            reps: 12,
            restTime: 60,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Triceps'],
            exerciseType: 'Isolation',
            estimatedDuration: 8,
            alternatives: ['Dips', 'Overhead Tricep Extension'],
          },
        ],
        cooldownExercises: [
          { name: 'Shoulder Stretch', duration: 2 },
          { name: 'Tricep Stretch', duration: 2 },
          { name: 'Bicep Stretch', duration: 2 },
        ],
        recoveryTips: 'Lighter session to close the week. Strict form on isolation work — no swinging.',
        progressionGuidance: 'Week 1-2: Master form. Week 3-4: Add 1-2 reps per set. Week 5: Increase weight slightly.',
      },
    ],
    5: [
      {
        day: 'Monday',
        focus: 'Upper Body - Push Focus',
        warmupMinutes: 5,
        warmupExercises: [
          '3 mins light cardio',
          'Arm circles 10x each direction',
          'Band pull-aparts 15x',
          'Light push-ups 8x',
        ],
        totalEstimatedTime: 50,
        exercises: [
          {
            name: 'Barbell Bench Press',
            sets: 5,
            reps: 5,
            restTime: 120,
            intensity: 'Very High',
            rpe: 'RPE 8-9',
            muscleGroups: ['Chest', 'Triceps', 'Front Delts'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 5, weight: 'bar' },
              { reps: 3, weight: '50%' },
              { reps: 2, weight: '75%' },
              { reps: 1, weight: '90%' },
            ],
            estimatedDuration: 15,
            alternatives: ['Dumbbell Bench Press', 'Machine Press'],
          },
          {
            name: 'Dumbbell Shoulder Press',
            sets: 3,
            reps: 8,
            restTime: 100,
            intensity: 'High',
            rpe: 'RPE 7-8',
            muscleGroups: ['Shoulders', 'Triceps', 'Chest'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Barbell Overhead Press', 'Machine Shoulder Press'],
          },
          {
            name: 'Incline Dumbbell Flyes',
            sets: 3,
            reps: 12,
            restTime: 75,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Upper Chest', 'Front Delts'],
            exerciseType: 'Isolation',
            estimatedDuration: 9,
            alternatives: ['Cable Flyes', 'Machine Flyes'],
          },
          {
            name: 'Tricep Rope Pushdown',
            sets: 3,
            reps: 12,
            restTime: 60,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Triceps'],
            exerciseType: 'Isolation',
            estimatedDuration: 8,
            alternatives: ['Dips', 'Overhead Extension'],
          },
        ],
        cooldownExercises: [
          { name: 'Chest Stretch', duration: 2 },
          { name: 'Shoulder Stretch', duration: 2 },
          { name: 'Tricep Stretch', duration: 2 },
        ],
        recoveryTips: 'Intense push session. Prioritize sleep and protein.',
        progressionGuidance: 'Week 1-3: Build strength. Week 4: Add 2-3 reps. Week 5: Deload week.',
      },
      {
        day: 'Tuesday',
        focus: 'Lower Body - Quads Focus',
        warmupMinutes: 5,
        warmupExercises: [
          '3 mins light cardio',
          'Bodyweight squats 10x',
          'Leg swings 10x each leg',
          'Glute bridges 10x',
        ],
        totalEstimatedTime: 50,
        exercises: [
          {
            name: 'Barbell Back Squat',
            sets: 5,
            reps: 5,
            restTime: 150,
            intensity: 'Very High',
            rpe: 'RPE 8-9',
            muscleGroups: ['Quadriceps', 'Glutes', 'Core'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 5, weight: 'bodyweight' },
              { reps: 3, weight: '50%' },
              { reps: 2, weight: '75%' },
              { reps: 1, weight: '90%' },
            ],
            estimatedDuration: 15,
            alternatives: ['Leg Press', 'Smith Machine Squat'],
          },
          {
            name: 'Leg Press',
            sets: 3,
            reps: 8,
            restTime: 100,
            intensity: 'High',
            rpe: 'RPE 7-8',
            muscleGroups: ['Quadriceps', 'Glutes'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Smith Machine Squat', 'Hack Squat'],
          },
          {
            name: 'Leg Extension',
            sets: 3,
            reps: 12,
            restTime: 75,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Quadriceps'],
            exerciseType: 'Isolation',
            estimatedDuration: 9,
            alternatives: ['Sissy Squats', 'Front Squats (light)'],
          },
          {
            name: 'Calf Raises',
            sets: 3,
            reps: 15,
            restTime: 60,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Calves'],
            exerciseType: 'Isolation',
            estimatedDuration: 7,
            alternatives: ['Leg Press Calf Raises', 'Smith Machine Calf Raises'],
          },
        ],
        cooldownExercises: [
          { name: 'Quadriceps Stretch', duration: 2 },
          { name: 'Hip Flexor Stretch', duration: 2 },
          { name: 'Calf Stretch', duration: 2 },
        ],
        recoveryTips: 'High volume leg day. Hydrate well.',
        progressionGuidance: 'Week 1-3: Build strength on main lifts. Week 4-5: Add reps.',
      },
      {
        day: 'Wednesday',
        focus: 'Rest or Active Recovery',
        warmupMinutes: 0,
        warmupExercises: [],
        totalEstimatedTime: 30,
        exercises: [
          {
            name: 'Light Walk, Yoga, or Stretching',
            sets: 1,
            reps: 30,
            restTime: 0,
            intensity: 'Very Light',
            rpe: 'RPE 2-3',
            muscleGroups: ['Full Body'],
            exerciseType: 'Recovery',
            estimatedDuration: 30,
            alternatives: ['Swimming', 'Light cycling', 'Mobility work'],
          },
        ],
        cooldownExercises: [],
        recoveryTips: 'Complete rest day. Focus on sleep and hydration.',
        progressionGuidance: 'Recovery is crucial for progress.',
      },
      {
        day: 'Thursday',
        focus: 'Upper Body - Pull Focus',
        warmupMinutes: 5,
        warmupExercises: [
          '3 mins light cardio',
          'Band pull-aparts 15x',
          'Scapular pull-ups 8x',
          'Arm swings 10x each direction',
        ],
        totalEstimatedTime: 50,
        exercises: [
          {
            name: 'Barbell Bent-Over Row',
            sets: 5,
            reps: 5,
            restTime: 120,
            intensity: 'Very High',
            rpe: 'RPE 8-9',
            muscleGroups: ['Back', 'Biceps', 'Rear Delts'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 5, weight: 'bar' },
              { reps: 3, weight: '50%' },
              { reps: 2, weight: '75%' },
              { reps: 1, weight: '90%' },
            ],
            estimatedDuration: 15,
            alternatives: ['Dumbbell Rows', 'Machine Row', 'Seal Row'],
          },
          {
            name: 'Pull-ups',
            sets: 3,
            reps: 6,
            restTime: 100,
            intensity: 'High',
            rpe: 'RPE 7-8',
            muscleGroups: ['Back', 'Biceps'],
            exerciseType: 'Compound',
            estimatedDuration: 10,
            alternatives: ['Assisted Pull-ups', 'Lat Pulldown', 'Resistance Band Pull-ups'],
          },
          {
            name: 'Dumbbell Curls',
            sets: 3,
            reps: 10,
            restTime: 75,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Biceps'],
            exerciseType: 'Isolation',
            estimatedDuration: 9,
            alternatives: ['Barbell Curls', 'Cable Curls', 'Machine Curls'],
          },
          {
            name: 'Face Pulls',
            sets: 3,
            reps: 15,
            restTime: 60,
            intensity: 'Light',
            rpe: 'RPE 5-6',
            muscleGroups: ['Rear Delts', 'Back'],
            exerciseType: 'Isolation',
            estimatedDuration: 8,
            alternatives: ['Reverse Pec Deck', 'Band Pull-aparts'],
          },
        ],
        cooldownExercises: [
          { name: 'Back Stretch', duration: 2 },
          { name: 'Shoulder Stretch', duration: 2 },
          { name: 'Bicep Stretch', duration: 2 },
        ],
        recoveryTips: 'Pull day. Back-dominant session.',
        progressionGuidance: 'Week 1-3: Build strength. Week 4: Add reps. Week 5: Deload.',
      },
      {
        day: 'Friday',
        focus: 'Lower Body - Hams & Glutes Focus',
        warmupMinutes: 5,
        warmupExercises: [
          '3 mins light cardio',
          'Bodyweight squats 10x',
          'Leg swings 10x each leg',
          'Glute bridges 12x',
        ],
        totalEstimatedTime: 45,
        exercises: [
          {
            name: 'Barbell Deadlift',
            sets: 4,
            reps: 5,
            restTime: 150,
            intensity: 'High',
            rpe: 'RPE 7-8',
            muscleGroups: ['Hamstrings', 'Glutes', 'Back', 'Core'],
            exerciseType: 'Compound',
            warmupSets: [
              { reps: 3, weight: 'bar' },
              { reps: 2, weight: '50%' },
              { reps: 1, weight: '75%' },
            ],
            estimatedDuration: 14,
            alternatives: ['Romanian Deadlift', 'Trap Bar Deadlift'],
          },
          {
            name: 'Leg Curl',
            sets: 3,
            reps: 10,
            restTime: 90,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Hamstrings'],
            exerciseType: 'Isolation',
            estimatedDuration: 9,
            alternatives: ['Romanian Deadlift (light)', 'Good Mornings'],
          },
          {
            name: 'Hip Thrusts or Glute Bridges',
            sets: 3,
            reps: 12,
            restTime: 75,
            intensity: 'Moderate',
            rpe: 'RPE 6-7',
            muscleGroups: ['Glutes'],
            exerciseType: 'Compound',
            estimatedDuration: 9,
            alternatives: ['Bulgarian Split Squats', 'Smith Machine Hip Thrusts'],
          },
          {
            name: 'Ab Wheel Rollout',
            sets: 2,
            reps: 8,
            restTime: 60,
            intensity: 'Light',
            rpe: 'RPE 5-6',
            muscleGroups: ['Core', 'Abs'],
            exerciseType: 'Isolation',
            estimatedDuration: 6,
            alternatives: ['Hanging Leg Raises', 'Cable Crunches'],
          },
        ],
        cooldownExercises: [
          { name: 'Hamstring Stretch', duration: 2 },
          { name: 'Glute Stretch', duration: 2 },
          { name: 'Hip Flexor Stretch', duration: 2 },
        ],
        recoveryTips: 'Posterior chain focus. Good day to emphasize stretching.',
        progressionGuidance: 'Week 1-3: Strength phase. Week 4-5: Hypertrophy phase.',
      },
      {
        day: 'Saturday',
        focus: 'Active Recovery & Mobility',
        warmupMinutes: 0,
        warmupExercises: [],
        totalEstimatedTime: 40,
        exercises: [
          {
            name: 'Yoga Flow or Stretching Session',
            sets: 1,
            reps: 40,
            restTime: 0,
            intensity: 'Very Light',
            rpe: 'RPE 2-3',
            muscleGroups: ['Full Body'],
            exerciseType: 'Recovery',
            estimatedDuration: 40,
            alternatives: ['Swimming', 'Light cycling', 'Foam rolling'],
          },
        ],
        cooldownExercises: [],
        recoveryTips: 'Focus on mobility and flexibility work.',
        progressionGuidance: 'Support your training with adequate recovery.',
      },
      {
        day: 'Sunday',
        focus: 'Complete Rest',
        warmupMinutes: 0,
        warmupExercises: [],
        totalEstimatedTime: 0,
        exercises: [],
        cooldownExercises: [],
        recoveryTips: 'Full rest day. Prepare mentally and physically for the upcoming week.',
        progressionGuidance: 'Sleep, hydrate, and eat well.',
      },
    ],
  };

  if (frequency >= 6) {
    return extendFiveDayPlan(plans[5], frequency);
  }

  return plans[frequency] || plans[3];
}

// Builds 6- and 7-day schedules from the 5-day split: Saturday becomes a real
// conditioning session, and for 7 days Sunday becomes active recovery instead of full rest.
function extendFiveDayPlan(fiveDayPlan, frequency) {
  const conditioningDay = {
    day: 'Saturday',
    focus: 'Steady-State Cardio',
    warmupMinutes: 5,
    warmupExercises: [
      '3 mins easy pace cardio',
      'Leg swings 10x each leg',
      'Arm circles 10x each direction',
    ],
    totalEstimatedTime: 45,
    exercises: [
      {
        name: 'Steady-State Cardio',
        sets: 1,
        reps: 30,
        restTime: 0,
        intensity: 'Moderate',
        rpe: 'RPE 5-6',
        muscleGroups: ['Full Body'],
        exerciseType: 'Cardio',
        estimatedDuration: 30,
        alternatives: ['Running', 'Cycling', 'Rowing', 'Incline treadmill walk'],
      },
      {
        name: 'Hanging Leg Raises',
        sets: 3,
        reps: 10,
        restTime: 60,
        intensity: 'Moderate',
        rpe: 'RPE 6-7',
        muscleGroups: ['Core', 'Abs'],
        exerciseType: 'Isolation',
        estimatedDuration: 8,
        alternatives: ['Cable Crunches', 'Plank', 'Dead Bug'],
      },
    ],
    cooldownExercises: [{ name: 'Full Body Stretch', duration: 5 }],
    recoveryTips: 'Keep the pace conversational — this session supports recovery, not fatigue.',
    progressionGuidance: 'Add 2-3 minutes of cardio each week, up to 45 minutes.',
  };

  return fiveDayPlan.map((day) => {
    if (day.day === 'Saturday') return conditioningDay;
    if (day.day === 'Sunday' && frequency >= 7) {
      return {
        ...day,
        focus: 'Active Recovery',
        totalEstimatedTime: 30,
        exercises: [
          {
            name: 'Light Walk or Stretch Session',
            sets: 1,
            reps: 30,
            restTime: 0,
            intensity: 'Very Light',
            rpe: 'RPE 2-3',
            muscleGroups: ['Full Body'],
            exerciseType: 'Recovery',
            estimatedDuration: 30,
            alternatives: ['Yoga', 'Swimming', 'Light cycling'],
          },
        ],
        recoveryTips: 'Seven sessions a week only works if this one stays genuinely easy.',
        progressionGuidance: 'Keep intensity very low — this day protects the rest of your week.',
      };
    }
    return day;
  });
}

const EASY_TYPES = ['Recovery', 'Cardio', 'Flexibility'];

// Turns a day into a harder version of itself. Recovery, cardio and mobility
// stay as they are: their "reps" are minutes, and pushing them would remove the
// recovery that the lifting days depend on.
function harden(day, change) {
  const exercises = day.exercises.map((ex) => {
    if (EASY_TYPES.includes(ex.exerciseType)) return ex;
    const next = { ...ex, ...change(ex) };
    return { ...next, estimatedDuration: Math.round((ex.estimatedDuration * next.sets) / ex.sets) };
  });
  const minutes = (list) => list.reduce((sum, ex) => sum + (ex.estimatedDuration || 0), 0);
  return {
    ...day,
    exercises,
    totalEstimatedTime: day.totalEstimatedTime + minutes(exercises) - minutes(day.exercises),
  };
}

function generateIntermediatePlan(frequency, goal) {
  return generateBeginnerPlan(frequency, goal).map((day) =>
    harden(day, (ex) => ({
      sets: Math.min(ex.sets + 1, 5),
      reps: Math.max(ex.reps - 2, 3),
      intensity: ex.intensity === 'Light' ? 'Moderate' : 'High',
      rpe: ex.rpe === 'RPE 5-6' ? 'RPE 6-7' : 'RPE 7-8',
    }))
  );
}

function generateAdvancedPlan(frequency, goal) {
  return generateIntermediatePlan(frequency, goal).map((day) =>
    harden(day, (ex) => ({
      sets: Math.min(ex.sets + 1, 6),
      intensity: 'Very High',
      rpe: 'RPE 8-9',
    }))
  );
}

function generateElitePlan(frequency, goal) {
  return generateAdvancedPlan(frequency, goal).map((day) =>
    harden(day, (ex) => ({
      sets: Math.min(ex.sets + 1, 7),
      notes: (ex.notes || '') + ' [Elite: Consider drop sets or supersets]',
    }))
  );
}

// Rest days sit between sessions instead of piling up at the end of the week.
const SESSION_DAYS = {
  3: ['Monday', 'Wednesday', 'Friday'],
  4: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
  5: ['Monday', 'Tuesday', 'Thursday', 'Friday', 'Saturday'],
  6: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

function getSessionDays(frequency, maxSessions) {
  return SESSION_DAYS[Math.max(3, Math.min(frequency, maxSessions))];
}

function generateEndurancePlan(experience, frequency) {
  const cardioFocusedDays = getSessionDays(frequency, 6).map((day, idx) => ({
    day,
    focus: idx % 2 === 0 ? 'Steady-State Cardio' : 'Interval Training',
    warmupMinutes: 5,
    warmupExercises: [
      '2 mins dynamic stretching',
      'Arm swings 10x each direction',
      ' gradual pace increase over 3 mins',
    ],
    totalEstimatedTime: 50,
    exercises: [
      idx % 2 === 0
        ? {
            name: 'Steady-State Cardio',
            sets: 1,
            reps: 35,
            restTime: 0,
            intensity: 'Moderate',
            rpe: 'RPE 5-6',
            muscleGroups: ['Full Body'],
            exerciseType: 'Cardio',
            estimatedDuration: 35,
            alternatives: ['Running', 'Cycling', 'Rowing', 'Elliptical', 'Swimming'],
          }
        : {
            name: 'HIIT - Intervals',
            sets: 10,
            reps: 1,
            restTime: 60,
            intensity: 'High',
            rpe: 'RPE 7-8',
            muscleGroups: ['Full Body'],
            exerciseType: 'Cardio',
            estimatedDuration: 30,
            alternatives: ['Sprint intervals on bike', 'Rowing intervals', 'Jump rope intervals'],
          },
    ],
    cooldownExercises: [
      { name: 'Full Body Stretch', duration: 5 },
      { name: 'Deep breathing', duration: 2 },
    ],
    recoveryTips: 'Endurance training. Stay hydrated.',
    progressionGuidance: 'Week 1-2: Build base fitness. Week 3-4: Increase intensity. Week 5: Focus on recovery.',
  }));

  return cardioFocusedDays;
}

function generateFlexibilityPlan(experience, frequency) {
  return getSessionDays(frequency, 6).map((day, idx) => ({
    day,
    focus: ['Full Body Yoga', 'Hips & Hamstrings Focus', 'Shoulders & Spine', 'Restorative'][idx % 4],
    warmupMinutes: 2,
    warmupExercises: ['Cat-cow stretches 10x', 'Child\'s pose', 'Gentle neck rolls'],
    totalEstimatedTime: 45,
    exercises: [
      {
        name: 'Yoga/Flexibility Flow',
        sets: 1,
        reps: 45,
        restTime: 0,
        intensity: 'Very Light',
        rpe: 'RPE 3-4',
        muscleGroups: ['Full Body'],
        exerciseType: 'Flexibility',
        estimatedDuration: 45,
        alternatives: ['Pilates', 'Tai Chi', 'Dynamic stretching'],
      },
    ],
    cooldownExercises: [],
    recoveryTips: 'Focus on breathing and body awareness.',
    progressionGuidance: 'Week 1-2: Learn proper form. Week 3+: Deepen stretches gradually.',
  }));
}

function generatePerformancePlan(experience, frequency) {
  const beginnerPlan = generateBeginnerPlan(frequency, 'build-muscle');
  let liftingDays = 0;

  return beginnerPlan.map((day) => {
    // Rest, recovery and cardio days keep their own title and effort: pushing
    // them to RPE 8-9 would remove the recovery the lifting days depend on.
    if (!day.exercises.some((ex) => ex.exerciseType === 'Compound')) return day;

    return {
      ...day,
      focus: ['Explosive Power', 'Strength & Speed'][liftingDays++ % 2],
      exercises: day.exercises.map((ex) =>
        EASY_TYPES.includes(ex.exerciseType)
          ? ex
          : {
              ...ex,
              rpe: 'RPE 8-9',
              notes: (ex.notes || '') + ' [Performance: Focus on explosive movement]',
            }
      ),
    };
  });
}

// ============================================
// MEAL GENERATION
// ============================================

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Deals meals from a shuffled deck so usage stays even across the week
// (with N options over 7 days, no meal appears more than ceil(7/N) times)
// and the same meal never lands on two consecutive days.
function createMealDealer(meals) {
  let deck = [];
  let last = null;
  return () => {
    if (meals.length === 0) return null;
    if (meals.length === 1) return meals[0];
    if (deck.length === 0) {
      deck = shuffle([...meals]);
      if (deck[deck.length - 1] === last) {
        const i = Math.floor(Math.random() * (deck.length - 1));
        [deck[deck.length - 1], deck[i]] = [deck[i], deck[deck.length - 1]];
      }
    }
    last = deck.pop();
    return last;
  };
}

function generateMealPlan(dailyCalories, macros, dietaryPreference, allergies, workoutPlan, lang = 'en') {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const mealOptions = getMealOptions(dietaryPreference, allergies, lang);
  const dealers = {
    breakfast: createMealDealer(mealOptions.breakfast),
    lunch: createMealDealer(mealOptions.lunch),
    dinner: createMealDealer(mealOptions.dinner),
    snack: createMealDealer(mealOptions.snack),
  };

  const workoutDays = new Set(
    workoutPlan.filter((d) => d.exercises.some((ex) => ex.exerciseType !== 'Recovery')).map((d) => d.day)
  );

  return days.map((day) => {
    const isWorkoutDay = workoutDays.has(day);

    const meals = {
      breakfast: buildMeal('breakfast', dealers.breakfast(), dailyCalories, macros, isWorkoutDay, lang),
      lunch: buildMeal('lunch', dealers.lunch(), dailyCalories, macros, isWorkoutDay, lang),
      dinner: buildMeal('dinner', dealers.dinner(), dailyCalories, macros, isWorkoutDay, lang),
      snack: buildMeal('snack', dealers.snack(), dailyCalories, macros, isWorkoutDay, lang),
    };

    return {
      day,
      meals,
      hydrationReminders: isWorkoutDay
        ? [
            'Upon waking: 500ml water',
            '1 hour before workout: 300-500ml water',
            'During workout: 250ml every 15 mins',
            'Post-workout: 500ml within 30 mins',
            'Throughout day: 2-3L additional water',
          ]
        : ['Upon waking: 500ml water', 'Mid-morning: 300ml', 'Lunch: 300ml', 'Mid-afternoon: 300ml', 'Evening: 200ml'],
    };
  });
}

function buildMeal(timeOfDay, selectedMeal, dailyCalories, macros, isWorkoutDay, lang = 'en') {
  const shared = {
    ...getMealTargets(timeOfDay, dailyCalories, macros),
    timing: getTiming(timeOfDay, isWorkoutDay, lang),
    _timingKey: getTimingKey(timeOfDay, isWorkoutDay),
  };

  if (!selectedMeal) {
    const fallback = getPlanStrings(lang).fallbackMeal;
    return {
      ...shared,
      name: fallback.name,
      description: fallback.description,
      prepTime: '',
      difficulty: 'Easy',
      alternatives: [],
    };
  }

  return {
    ...shared,
    name: selectedMeal.name,
    description: selectedMeal.description,
    _srcIdx: selectedMeal._srcIdx,
    _srcDiet: selectedMeal._srcDiet,
    prepTime: selectedMeal.prepTime || '15 minutes',
    difficulty: selectedMeal.difficulty || 'Easy',
    alternatives: selectedMeal.alternatives || [],
  };
}

// Share of the day's calories per meal, and how protein- or fat-heavy it is.
const MEAL_SHARES = {
  breakfast: { calories: 0.25, protein: 0.3, fat: 0.2 },
  lunch: { calories: 0.35, protein: 0.35, fat: 0.2 },
  dinner: { calories: 0.3, protein: 0.4, fat: 0.25 },
  snack: { calories: 0.1, protein: 0.4, fat: 0.2 },
};

// Scales a meal's typical split so that the day's meals add up to the plan's macros.
function getMacroSplitForMeal(timeOfDay, macros, dailyCalories) {
  const planned = (key, kcalPerGram) => (macros[key].grams * kcalPerGram) / dailyCalories;
  // With this few carbs there is no room to vary the split: a protein-heavy
  // dinner would end up with less than zero carbs.
  if (planned('carbs', 4) < 0.3) {
    const split = { protein: planned('protein', 4), carbs: planned('carbs', 4) };
    return { ...split, fat: 1 - split.protein - split.carbs };
  }

  const scaled = (key, kcalPerGram) => {
    const typical = Object.values(MEAL_SHARES).reduce((sum, meal) => sum + meal.calories * meal[key], 0);
    return MEAL_SHARES[timeOfDay][key] * (planned(key, kcalPerGram) / typical);
  };
  const protein = scaled('protein', 4);
  const fat = scaled('fat', 9);
  return { protein, fat, carbs: 1 - protein - fat };
}

function getMealTargets(timeOfDay, dailyCalories, macros) {
  const calories = Math.round(dailyCalories * MEAL_SHARES[timeOfDay].calories);
  const split = getMacroSplitForMeal(timeOfDay, macros, dailyCalories);
  return {
    calories,
    macros: {
      protein: Math.round((calories * split.protein) / 4),
      carbs: Math.round((calories * split.carbs) / 4),
      fat: Math.round((calories * split.fat) / 9),
    },
  };
}

function getTimingKey(timeOfDay, isWorkoutDay) {
  if (timeOfDay === 'snack') return isWorkoutDay ? 'snackWorkout' : 'snackRest';
  return timeOfDay; // 'breakfast' | 'lunch' | 'dinner' are direct keys in timing object
}

function getTiming(timeOfDay, isWorkoutDay, lang = 'en') {
  const t = getPlanStrings(lang).timing;
  const key = getTimingKey(timeOfDay, isWorkoutDay);
  return t[key] || t.asNeeded;
}

// Exported for the meal-swap UI so client-side rerolls honor identical allergy rules.
// Each returned meal carries `_srcIdx` — its position in the full (pre-filter) array — so
// callers can later look up the same meal in a different language via translateMealPlan.
// "Gluten-free" is offered as a diet but has no meal list of its own: it is
// every ordinary meal without gluten.
function getAvoidedFoods(preference, allergies) {
  return preference === 'gluten-free' ? `gluten, ${allergies || ''}` : allergies;
}

export function getMealOptions(preference, allergies, lang = 'en') {
  const isUnsafe = createAllergenCheck(getAvoidedFoods(preference, allergies));
  const diet = getPlanStrings('en').meals[preference] ? preference : 'omnivore';
  const safeDiet = ['keto', 'paleo', 'low-carb'].includes(diet) ? 'safe-low-carb' : 'safe-plant';

  const optionsFor = (slot) => {
    const own = getSafeMeals(diet, slot, isUnsafe, lang);
    // One option would mean the same meal seven days in a row.
    return own.length >= 2 ? own : [...own, ...getSafeMeals(safeDiet, slot, isUnsafe, lang)];
  };

  return {
    breakfast: optionsFor('breakfast'),
    lunch: optionsFor('lunch'),
    dinner: optionsFor('dinner'),
    snack: optionsFor('snack'),
  };
}

function getSafeMeals(diet, slot, isUnsafe, lang) {
  const localized = getPlanStrings(lang).meals[diet][slot];

  return getPlanStrings('en').meals[diet][slot].flatMap((meal, idx) => {
    const local = localized[idx];
    if (isUnsafe(`${meal.name}, ${meal.description}`, `${local.name}, ${local.description}`)) return [];
    return [{ ...local, alternatives: getSafeAlternatives(meal, local, isUnsafe), _srcIdx: idx, _srcDiet: diet }];
  });
}

function getSafeAlternatives(meal, local, isUnsafe) {
  return (local.alternatives || []).filter((alt, i) => !isUnsafe(meal.alternatives[i], alt));
}

/**
 * Re-renders a stored plan's meal content in a different language without
 * touching any nutrition calculations. Uses `_srcIdx` stored on each meal
 * to look up the positionally-equivalent meal in the target language's array.
 * Falls back to the original meal data when `_srcIdx` is absent (legacy plans)
 * or the target array doesn't have an entry at that position.
 * Also regenerates the grocery list from the translated descriptions.
 */
export function translateMealPlan(plan, targetLang) {
  if (!plan) return plan;
  // Default to 'en' for legacy plans that pre-date the lang field.
  const planLang = plan.lang || plan._metadata?.lang || 'en';
  if (planLang === targetLang) return plan;

  const pref = plan.dietaryPreference || plan._metadata?.dietaryPreference || 'omnivore';
  const strings = getPlanStrings(targetLang);
  const isUnsafe = createAllergenCheck(getAvoidedFoods(pref, plan.allergies));

  const translatedMealPlan = (plan.mealPlan || []).map((day) => ({
    ...day,
    meals: Object.fromEntries(
      Object.entries(day.meals).map(([slot, meal]) => {
        const idx = meal._srcIdx;
        const diet = [meal._srcDiet, pref].find((key) => strings.meals[key]) || 'omnivore';
        const alt = typeof idx === 'number' ? strings.meals[diet][slot]?.[idx] : null;
        if (!alt) return [slot, meal];
        return [
          slot,
          {
            ...meal,
            name: alt.name,
            description: alt.description,
            prepTime: alt.prepTime || meal.prepTime,
            alternatives: getSafeAlternatives(getPlanStrings('en').meals[diet][slot][idx], alt, isUnsafe),
            timing: strings.timing[meal._timingKey] || meal.timing,
          },
        ];
      })
    ),
  }));

  // Re-look up advice in the target language using the stored index.
  let advice = plan.advice;
  if (typeof plan._adviceIdx === 'number') {
    const goalKey = plan.fitnessGoal || 'general-fitness';
    const adviceList = strings.advice[goalKey] || strings.advice['general-fitness'];
    if (adviceList && plan._adviceIdx < adviceList.length) {
      advice = adviceList[plan._adviceIdx];
    }
  }

  return {
    ...plan,
    lang: targetLang,
    advice,
    mealPlan: translatedMealPlan,
    groceryList: generateGroceryList(translatedMealPlan),
  };
}

// ============================================
// COACH INSIGHTS (recovery score, habit tips, risk flags)
// ============================================

function generateRecoveryScore(frequency, age, fitnessGoal, dailyCalories, tdee) {
  let score = 80;

  if (frequency >= 6) score -= 15;
  if (frequency >= 5) score -= 10;
  if (age < 20) score += 10;
  if (age > 40) score -= 10;

  const deficit = tdee - dailyCalories;
  if (deficit > 300) score -= 15;

  if (fitnessGoal === 'lose-weight') score -= 10;
  if (fitnessGoal === 'build-muscle') score -= 5;

  return Math.max(20, Math.min(100, score));
}

function generateDailyHabitTips(fitnessGoal, experience, frequency) {
  const tips = [];

  if (fitnessGoal === 'build-muscle') {
    tips.push('💪 Eat protein with every meal (aim for 1.6-2.2g per kg bodyweight)');
    tips.push('😴 Get 7-9 hours sleep — muscle growth happens while sleeping');
    tips.push('💧 Drink 3-4L water daily to support muscle protein synthesis');
    tips.push('📊 Track workouts to ensure progressive overload');
  } else if (fitnessGoal === 'lose-weight') {
    tips.push('🥗 Eat protein-rich foods to preserve muscle during fat loss');
    tips.push('🚶 Take a 20-minute walk after meals to improve digestion');
    tips.push('💧 Drink water before meals to feel fuller');
    tips.push('📊 Focus on consistency over perfection');
  } else if (fitnessGoal === 'endurance') {
    tips.push('🏃 Include both steady-state and interval training');
    tips.push('💧 Hydration is critical — don\'t wait until thirsty');
    tips.push('⏰ Fuel properly before long cardio sessions');
    tips.push('😴 Recovery is essential for endurance gains');
  } else {
    tips.push('🎯 Move your body daily — even light activity counts');
    tips.push('💧 Drink enough water throughout the day');
    tips.push('😴 Prioritize 7-8 hours quality sleep');
    tips.push('🧘 Take time for stress management and mobility work');
  }

  return tips.slice(0, 4);
}

function generateRiskFlags(frequency, dailyCalories, tdee, age, fitnessGoal) {
  const flags = [];

  const deficit = tdee - dailyCalories;
  if (deficit > 500) {
    flags.push('⚠️ High calorie deficit + frequent training = increased muscle loss risk');
  }

  if (frequency >= 6 && Math.abs(deficit) > 300) {
    flags.push('⚠️ High frequency + aggressive calorie adjustment = burnout risk');
  }

  if (age < 18 && frequency >= 5) {
    flags.push('⚠️ Young age + high frequency = ensure adequate recovery');
  }

  if (age > 50 && frequency >= 5) {
    flags.push('⚠️ Advanced age + high frequency = prioritize form and recovery');
  }

  if (fitnessGoal === 'lose-weight' && frequency >= 6) {
    flags.push('⚠️ High volume + fat loss = monitor energy levels carefully');
  }

  return flags.length > 0 ? flags : ['✅ Plan looks sustainable!'];
}

// Turkish entries are stems, because endings change the last letter:
// "ekmek" → "ekmeği", "yoğurt" → "yoğurdu". The first match wins, so narrower
// groups come first ("kabak çekirdeği" is a seed, "badem sütü" is a nut milk).
const GROCERY_CATEGORIES = [
  ['Vegetables', /lettuce|marul|green beans|taze fasulye|veggies/],
  ['Nuts & Seeds', /\bnuts?\b|seed|almond|walnut|cashew|pecan|macadamia|peanut|tahini|fıstı|badem|tohum|çekirde|ceviz(?!i)|kaju|pekan|kuruyemiş|tahin/],
  ['Proteins', /chicken|beef|turkey|pork|fish|salmon|tuna|shrimp|lamb|steak|ribeye|bacon|sausage|pepperoni|sea bass|\begg|tofu|tempeh|lentil|chickpea|beans?\b|tavuk|dana|hindi(?!stan)|domuz|balı[kğ]|somon|karides|kuzu|biftek|bekon|sosis|levrek|yumurta|nohut|mercime|siyah fasulye/],
  ['Oils & Dairy', /\boils?\b|butter|cheese|yogurt|\bmilk|cream|feta|mozzarella|parmesan|ghee|yağ(?!sız)|peynir|yoğur|krema|süt/],
  ['Grains & Carbs', /rice|pasta|bread|toast|\boat|quinoa|tortilla|granola|wrap|flour|farro|cracker|pirin|makarna|ekme|yulaf|kinoa|dürüm|\bunu?\b|kraker/],
  ['Fruits', /berr|apple|banana|orange|lemon|lime|mango|dates|figs?\b|raisin|avocado|fruit|meyve|elma|muz|mersini|ahududu|incir|hurma|portakal|limon|kızılcık|üzüm|avokado/],
  ['Vegetables', /broccoli|spinach|vegetable|carrot|lettuce|tomato|mushroom|zucchini|pepper|onion|celery|cucumber|asparagus|cabbage|cauliflower|potato|greens|sprout|\bcorn\b|brokoli|ıspana|sebze|havu|marul|karnabahar|kaba[kğ]|mantar|domates|biber|soğan|kereviz|salatalı|kuşkonmaz|lahana|patates|yeşillik|mısır|fasulye/],
];

function getGroceryCategory(item) {
  const text = item.toLocaleLowerCase('tr');
  return GROCERY_CATEGORIES.find(([, pattern]) => pattern.test(text))?.[0] || 'Other';
}

export function generateGroceryList(mealPlan) {
  const ingredients = {};

  mealPlan.forEach((day) => {
    Object.values(day.meals).forEach((meal) => {
      const description = meal.description || '';
      const words = description.split(',').map((w) => w.trim());

      words.forEach((item) => {
        const category = getGroceryCategory(item);

        if (!ingredients[category]) ingredients[category] = [];
        if (!ingredients[category].includes(item) && item.length > 2) {
          ingredients[category].push(item);
        }
      });
    });
  });

  return ingredients;
}

// ============================================
// HYDRATION & ADVICE
// ============================================

function generateHydrationRecommendation(weight, age, frequency) {
  const baseline = weight * 0.035;
  const ageAdjustment = age > 50 ? -0.1 : age < 20 ? 0.1 : 0;
  const frequencyAdjustment = frequency >= 5 ? 0.5 : frequency >= 3 ? 0.2 : 0;

  const total = baseline + ageAdjustment + frequencyAdjustment;
  const rounded = Math.round(total * 2) / 2;

  return `${rounded.toFixed(1)}-${(rounded + 0.5).toFixed(1)} liters per day (more on workout days)`;
}

function generatePersonalizedAdvice(goal, experience, age, gender, lang = 'en') {
  const advicesByGoal = getPlanStrings(lang).advice;
  const adviceList = advicesByGoal[goal] || advicesByGoal['general-fitness'];
  const _adviceIdx = Math.floor(Math.random() * adviceList.length);
  return { text: adviceList[_adviceIdx], _adviceIdx };
}

// ============================================
// ADAPTIVE TARGETS (driven by progress check-ins)
// ============================================

const WEEKLY_TARGETS_KG = {
  'lose-weight': -0.375, // midpoint of -0.25..-0.5 kg/week
  'build-muscle': 0.375, // midpoint of +0.25..+0.5 kg/week
};
const TOLERANCE_KG_PER_WEEK = 0.15;
const KCAL_PER_KG = 7700;
const MIN_ADJUSTMENT = 100;
const MAX_ADJUSTMENT = 250;

const TREND_DAYS = 28;

function getWeighIns(checkins) {
  return (checkins || [])
    .filter((c) => typeof c.weight === 'number' && c.weight > 0)
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

function getPlanStartKey(planData) {
  const createdAt = planData.generatedAt || planData._metadata?.calculatedAt;
  return createdAt ? toDateKey(new Date(createdAt)) : '';
}

// Only weigh-ins made on the current calories say something about them: an
// older plan, or the weeks before the last adjustment, would distort the trend.
function getTrendWeighIns(planData, checkins) {
  const all = getWeighIns(checkins);
  if (all.length === 0) return all;
  const windowStart = parseDateKey(all[all.length - 1].date);
  windowStart.setDate(windowStart.getDate() - TREND_DAYS);
  const adjusted = planData.calorieAdjustedAt ? toDateKey(new Date(planData.calorieAdjustedAt)) : '';
  const from = [toDateKey(windowStart), getPlanStartKey(planData), adjusted].sort().pop();
  return all.filter((c) => c.date >= from);
}

// Least-squares slope in kg/week. Weight swings by a kilo from day to day, so
// comparing only the first and last weigh-in would let one odd day decide.
function getWeeklyChange(weighIns) {
  const days = weighIns.map((c) => (new Date(c.date) - new Date(weighIns[0].date)) / 86400000);
  const mean = (list) => list.reduce((sum, n) => sum + n, 0) / list.length;
  const [meanDay, meanWeight] = [mean(days), mean(weighIns.map((c) => c.weight))];
  const covariance = weighIns.reduce((sum, c, i) => sum + (days[i] - meanDay) * (c.weight - meanWeight), 0);
  const variance = days.reduce((sum, d) => sum + (d - meanDay) ** 2, 0);
  return (covariance / variance) * 7;
}

/**
 * Compares actual weekly weight change (from check-ins) against the goal's
 * target rate and recommends a daily calorie adjustment.
 * Pure function: needs >=2 weigh-ins spanning >=10 days to say anything.
 * Status 'hold': the trend asks for fewer calories, but eating less is not safe
 * to suggest (a minor, or already at the calorie floor).
 */
export function recommendCalorieAdjustment(planData, checkins) {
  const weighIns = getTrendWeighIns(planData, checkins);

  if (weighIns.length < 2) {
    return { status: 'insufficient-data' };
  }

  const days = (new Date(weighIns[weighIns.length - 1].date) - new Date(weighIns[0].date)) / 86400000;
  if (days < 10) {
    return { status: 'insufficient-data' };
  }

  const weeklyChange = getWeeklyChange(weighIns);
  const target = WEEKLY_TARGETS_KG[planData.fitnessGoal] || 0;
  const gap = weeklyChange - target; // positive = trending heavier than target

  if (Math.abs(gap) <= TOLERANCE_KG_PER_WEEK) {
    return { status: 'on-track', weeklyChange: Number(weeklyChange.toFixed(2)) };
  }

  // Convert the weekly gap into a daily calorie correction, rounded to 50s
  let delta = Math.round((-gap * KCAL_PER_KG) / 7 / 50) * 50;
  const sign = delta < 0 ? -1 : 1;
  delta = sign * Math.min(MAX_ADJUSTMENT, Math.max(MIN_ADJUSTMENT, Math.abs(delta)));

  if (delta < 0) {
    delta = Math.max(delta, MIN_DAILY_CALORIES - planData.dailyCalories);
    if (parseInt(planData.age) < MIN_WEIGHT_LOSS_AGE || delta >= 0) {
      return { status: 'hold', weeklyChange: Number(weeklyChange.toFixed(2)) };
    }
  }

  return {
    status: 'adjust',
    deltaCalories: delta,
    direction: delta < 0 ? 'reduce' : 'increase',
    weeklyChange: Number(weeklyChange.toFixed(2)),
  };
}

/**
 * Applies a calorie delta to a plan, rescaling the macros and every meal while
 * keeping the goal's macro percentages. Returns a new planData object.
 */
export function applyCalorieAdjustment(planData, deltaCalories) {
  const newCalories = Math.max(MIN_DAILY_CALORIES, planData.dailyCalories + deltaCalories);
  const next = JSON.parse(JSON.stringify(planData));
  next.dailyCalories = newCalories;
  const weight = parseFloat(planData.weight);
  if (next.macros && weight > 0) {
    next.macros = calculateMacros(newCalories, planData.fitnessGoal, weight, planData.dietaryPreference);
  } else if (next.macros) {
    for (const [key, perGram] of [['protein', 4], ['carbs', 4], ['fat', 9]]) {
      const macro = next.macros[key];
      if (macro?.percentage) {
        macro.grams = Math.round((newCalories * macro.percentage) / 100 / perGram);
      }
    }
  }
  if (next.macros) {
    for (const day of next.mealPlan || []) {
      for (const [slot, meal] of Object.entries(day.meals || {})) {
        if (meal && MEAL_SHARES[slot]) Object.assign(meal, getMealTargets(slot, newCalories, next.macros));
      }
    }
  }
  next.calorieAdjustedAt = new Date().toISOString();
  return next;
}

const DAY_NAMES = new Set(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']);

// Compares local date keys: `new Date(c.date)` is UTC midnight, which is still
// in the future just after midnight in Turkey and would drop today's check-in.
function checkinsInLastDays(checkins, days) {
  const from = daysAgoKey(days - 1);
  const to = toDateKey();
  return (checkins || []).filter((c) => c.date >= from && c.date <= to);
}

// Web stores the finished plan days ('Monday'); mobile stores the exercises
// ticked off that day, which together are a single workout.
function countWorkouts(checkin) {
  const done = checkin.workoutsDone || [];
  const days = done.filter((name) => DAY_NAMES.has(name)).length;
  return days + (done.length > days ? 1 : 0);
}

/** Workouts completed in the last `days` local calendar days, today included. */
export function countRecentWorkouts(checkins, days) {
  return checkinsInLastDays(checkins, days).reduce((sum, c) => sum + countWorkouts(c), 0);
}

/**
 * Synthesises all stored user data into five human-readable coach sentences.
 * Pure function — coachT is the t.coach translation namespace so callers control language.
 */
export function generateCoachNarrative(planData, checkins, coachT) {
  const all = checkins || [];
  // Weight from before this plan belongs to an older goal.
  const planStart = getPlanStartKey(planData);
  const weighIns = getWeighIns(all).filter((c) => c.date >= planStart);

  const fill = (tpl, vars) =>
    Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, v), tpl);

  // -- HEADLINE --
  let headline;
  if (weighIns.length === 0) {
    headline = coachT.headlineNoData;
  } else if (weighIns.length === 1) {
    headline = fill(coachT.headlineFirst, { weight: weighIns[0].weight });
  } else {
    const first = weighIns[0];
    const last = weighIns[weighIns.length - 1];
    const days = Math.max(1, (new Date(last.date) - new Date(first.date)) / 86400000);
    const weeks = Math.max(1, Math.round(days / 7));
    const totalChange = Number((last.weight - first.weight).toFixed(1));
    const sign = totalChange >= 0 ? '+' : '';
    const weeklyChange = (totalChange / days) * 7;
    const target = WEEKLY_TARGETS_KG[planData.fitnessGoal] || 0;
    const gap = weeklyChange - target;
    let verdict;
    if (Math.abs(gap) <= TOLERANCE_KG_PER_WEEK) {
      verdict = coachT.verdictPace;
    } else if (target === 0) {
      verdict = coachT.verdictFast;
    } else if (target < 0) {
      verdict = gap > 0 ? coachT.verdictSlow : coachT.verdictFast;
    } else {
      verdict = gap < 0 ? coachT.verdictSlow : coachT.verdictFast;
    }
    headline = fill(coachT.headlineProgress, { weeks, change: `${sign}${totalChange}`, verdict });
  }

  // -- TREND --
  const rec = recommendCalorieAdjustment(planData, all);
  let trend;
  if (rec.status === 'insufficient-data') {
    trend = coachT.trendNoData;
  } else {
    const target = WEEKLY_TARGETS_KG[planData.fitnessGoal] || 0;
    const targetStr = target === 0 ? '0.00' : target > 0 ? `+${target.toFixed(2)}` : target.toFixed(2);
    const rateStr = rec.weeklyChange >= 0 ? `+${rec.weeklyChange}` : `${rec.weeklyChange}`;
    trend = fill(rec.status === 'on-track' ? coachT.trendOnTrack : coachT.trendOff, {
      rate: rateStr,
      target: targetStr,
    });
  }

  // -- ADHERENCE --
  const recentWindow = checkinsInLastDays(all, 7);
  const plannedPerWeek = (planData.workoutPlan || []).filter((d) => d.exercises?.length > 0).length || 1;
  const done7 = countRecentWorkouts(all, 7);
  const done30 = countRecentWorkouts(all, 30);
  const planned30 = Math.round((plannedPerWeek * 30) / 7);
  const pct7 = Math.min(100, Math.round((done7 / plannedPerWeek) * 100));
  const pct30 = planned30 > 0 ? Math.min(100, Math.round((done30 / planned30) * 100)) : pct7;

  const adherence =
    all.length === 0
      ? coachT.adherenceNone
      : fill(coachT.adherenceData, {
          done: Math.min(done7, plannedPerWeek),
          planned: plannedPerWeek,
          pct: pct7,
          monthPct: pct30,
        });

  // -- RECOVERY --
  let recovery = '';
  if (planData.recoveryScore !== undefined) {
    const base = Math.round(planData.recoveryScore);
    const blended = Math.round(blendRecoveryScore(planData.recoveryScore, all, planData.workoutPlan));
    if (recentWindow.length === 0 || blended === base) {
      recovery = fill(coachT.recoveryBase, { score: blended });
    } else {
      const delta = blended - base;
      const sign = delta > 0 ? '+' : '';
      recovery = fill(coachT.recoveryLive, { score: blended, sign, delta, base });
    }
  }

  // -- RECOMMENDATION --
  const adjustedDays =
    planData.calorieAdjustedAt
      ? Math.round((Date.now() - new Date(planData.calorieAdjustedAt)) / 86400000)
      : null;
  const cooldown = adjustedDays !== null && adjustedDays < 7;

  let recommendation;
  if (cooldown) {
    recommendation = fill(coachT.recCooldown, { days: adjustedDays });
  } else if (rec.status === 'insufficient-data') {
    recommendation = coachT.recNoData;
  } else if (rec.status === 'on-track') {
    recommendation = coachT.recOnTrack;
  } else if (rec.status === 'hold') {
    recommendation = coachT.recHold;
  } else if (rec.direction === 'reduce') {
    recommendation = fill(coachT.recReduce, { delta: Math.abs(rec.deltaCalories) });
  } else {
    recommendation = fill(coachT.recIncrease, { delta: Math.abs(rec.deltaCalories) });
  }

  return { headline, trend, adherence, recovery, recommendation };
}

/**
 * Blends recent workout adherence into the static recovery score.
 * No check-ins -> unchanged. High adherence nudges the score up, low pulls down.
 */
export function blendRecoveryScore(baseScore, checkins, workoutPlan) {
  if (checkinsInLastDays(checkins, 7).length === 0) return baseScore;

  const plannedPerWeek = (workoutPlan || []).filter((d) => d.exercises?.length > 0).length || 1;
  const done = countRecentWorkouts(checkins, 7);
  const adherence = Math.min(1, done / plannedPerWeek);

  const adjusted = baseScore + Math.round((adherence - 0.7) * 20);
  return Math.max(20, Math.min(100, adjusted));
}
