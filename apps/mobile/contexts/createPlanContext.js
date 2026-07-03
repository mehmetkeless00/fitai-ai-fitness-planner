import { createContext, useContext, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

const CreatePlanContext = createContext(null);

export function useCreatePlan() {
  return useContext(CreatePlanContext);
}

export function CreatePlanProvider({ children }) {
  // Plan content language defaults to the UI language; user can still override in Step 3.
  const { lang: uiLang } = useLanguage();
  const [formData, setFormData] = useState({
    age: '',
    gender: '',
    height: '',
    weight: '',
    fitnessGoal: '',
    experience: '',
    frequency: 3,
    dietaryPreference: '',
    allergies: '',
    lang: uiLang === 'tr' ? 'tr' : 'en',
  });

  const update = (fields) => setFormData((prev) => ({ ...prev, ...fields }));

  return (
    <CreatePlanContext.Provider value={{ formData, update }}>
      {children}
    </CreatePlanContext.Provider>
  );
}
