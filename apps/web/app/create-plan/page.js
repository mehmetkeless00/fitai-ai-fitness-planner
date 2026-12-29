'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { track } from '@vercel/analytics';
import Navigation from '@/components/layout/Navigation';
import Container from '@/components/layout/Container';
import PageHeader from '@/components/layout/PageHeader';
import FormStepper from '@/components/features/form/FormStepper';
import PersonalInfoForm from '@/components/features/form/PersonalInfoForm';
import GoalsForm from '@/components/features/form/GoalsForm';
import PreferencesForm from '@/components/features/form/PreferencesForm';
import PremiumLoadingScreen from '@/components/ui/PremiumLoadingScreen';
import { useLanguage } from '@/components/layout/LanguageProvider';
import { generateSmartPlan, getActiveAccount, savePlan } from '@fitflow/core';

export default function CreatePlan() {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const { t, lang } = useLanguage();

  const steps = [
    { title: t.createPlan.steps[0], component: PersonalInfoForm },
    { title: t.createPlan.steps[1], component: GoalsForm },
    { title: t.createPlan.steps[2], component: PreferencesForm },
  ];

  const handleGeneratePlan = async (formData) => {
    setError(null);
    setIsGenerating(true);
    track('plan_generation_started', { goal: formData.fitnessGoal, lang });

    try {
      // Generated in the browser: age, weight and allergies never leave the
      // device, and the form keeps working offline.
      const plan = generateSmartPlan({
        ...formData,
        age: parseInt(formData.age),
        height: parseInt(formData.height),
        weight: parseFloat(formData.weight),
        frequency: parseInt(formData.frequency),
        allergies: formData.allergies || '',
        lang,
      });

      // Without a pause the loading screen would only flash.
      const account = getActiveAccount();
      await new Promise((resolve) => setTimeout(resolve, 1200));
      // Someone else signed in from another tab meanwhile: this is not their plan.
      if (getActiveAccount() !== account) return;

      const planData = {
        ...formData,
        ...plan,
        lang,
        generatedAt: new Date().toISOString(),
      };

      savePlan(planData);
      track('plan_generated', { goal: formData.fitnessGoal, lang });
      router.push('/result');
    } catch (err) {
      track('plan_generation_failed');
      console.error('Error generating plan:', err);
      setError(t.createPlan.genericError);
      setIsGenerating(false);
    }
  };

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen pt-20 pb-12 md:pb-20">
        {isGenerating && <PremiumLoadingScreen />}

        <Container>
          <PageHeader
            title={t.createPlan.pageTitle}
            description={t.createPlan.pageDescription}
          />

          {error && (
            <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 font-medium">❌ {error}</p>
              <button
                onClick={() => setError(null)}
                className="text-sm text-red-400 hover:text-red-300 mt-2 underline"
              >
                {t.createPlan.errorDismiss}
              </button>
            </div>
          )}

          <div className="max-w-4xl mx-auto">
            <FormStepper
              steps={steps}
              onComplete={handleGeneratePlan}
              isLoading={isGenerating}
            />
          </div>
        </Container>
      </main>
    </>
  );
}
