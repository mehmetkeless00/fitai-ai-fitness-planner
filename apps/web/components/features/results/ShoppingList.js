'use client';

import { useState } from 'react';
import { toggleGroceryItem } from '@fitflow/core';
import Card from '../../ui/Card';
import { useLanguage } from '@/components/layout/LanguageProvider';

const PREVIEW_COUNT = 5;

export default function ShoppingList({ plan, onPlanChange }) {
  const { t } = useLanguage();
  const s = t.nutritionSummary;
  const categories = t.maps.groceryCategories;
  const [showAll, setShowAll] = useState(false);

  const lists = Object.entries(plan.groceryList);
  const checked = plan.groceryChecked || [];
  const all = lists.flatMap(([, items]) => items);
  const done = all.filter((item) => checked.includes(item)).length;
  const hasMore = lists.some(([, items]) => items.length > PREVIEW_COUNT);

  return (
    <Card>
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="font-semibold text-accent-600 dark:text-accent">{s.shoppingList}</h3>
        <span className="text-sm font-semibold text-ink-500 dark:text-slate-400 tabular-nums">
          {done}/{all.length}
        </span>
      </div>
      <div className="space-y-4">
        {lists.map(([category, items]) => (
          <fieldset key={category}>
            <legend className="text-xs font-semibold text-accent-600 dark:text-accent mb-1.5">
              {categories[category] || category}
            </legend>
            <div className="flex flex-wrap gap-2">
              {(showAll ? items : items.slice(0, PREVIEW_COUNT)).map((item) => {
                const isChecked = checked.includes(item);
                return (
                  <label
                    key={item}
                    className={`flex items-center gap-2 text-sm px-2.5 py-1.5 rounded-[8px] border cursor-pointer transition-colors
                      ${isChecked
                        ? 'bg-canvas dark:bg-slate-700/40 border-line dark:border-slate-600 text-ink-500 dark:text-slate-400 line-through'
                        : 'bg-accent-wash dark:bg-accent/10 border-accent/20 text-accent-600 dark:text-accent'
                      }`}
                  >
                    <input
                      type="checkbox"
                      className="accent-[#14C06A]"
                      checked={isChecked}
                      onChange={() => onPlanChange((stored) => toggleGroceryItem(stored, item))}
                    />
                    {item}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      {hasMore && (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll((prev) => !prev)}
          className="mt-4 text-sm font-semibold text-accent-600 dark:text-accent rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {showAll ? s.showLess : `${s.showAll} (${all.length})`}
        </button>
      )}
      <p className="text-xs text-ink-500 dark:text-slate-400 mt-3">{s.shoppingTip}</p>
    </Card>
  );
}
