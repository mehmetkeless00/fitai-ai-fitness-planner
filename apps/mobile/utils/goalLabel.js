const GOAL_KEYS = {
  'lose-weight': 'loseWeight',
  'build-muscle': 'buildMuscle',
  maintenance: 'maintain',
  endurance: 'endurance',
  flexibility: 'flexibility',
  performance: 'performance',
};

export function goalLabel(goal, t) {
  return t.create[GOAL_KEYS[goal]] || goal || '';
}
