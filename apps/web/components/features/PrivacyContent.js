'use client';

import Navigation from '@/components/layout/Navigation';
import Container from '@/components/layout/Container';
import HomeFooter from '@/components/layout/HomeFooter';
import { useLanguage } from '@/components/layout/LanguageProvider';
import { privacyPolicy } from '@/lib/privacyPolicy';

const CONTACT_EMAIL = 'support@fitflow.app';

export default function PrivacyContent() {
  const { lang } = useLanguage();
  const policy = privacyPolicy[lang] || privacyPolicy.en;

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen pt-24 pb-16">
        <Container>
          <div className="max-w-2xl mx-auto">
            <div className="mb-10">
              <h1 className="text-3xl font-bold text-ink-900 dark:text-white mb-2">{policy.title}</h1>
              <p className="text-sm text-ink-500 dark:text-slate-400">{policy.effective}</p>
            </div>

            <div className="bg-accent-wash dark:bg-accent/10 border border-accent/20 rounded-xl p-5 mb-10">
              <p className="text-sm text-accent-600 dark:text-accent leading-relaxed font-medium">{policy.summary}</p>
            </div>

            <div className="space-y-8">
              {policy.sections.map(({ heading, body, list, note }) => (
                <section key={heading} className="pb-6 border-b border-line dark:border-dark-border">
                  <h2 className="text-base font-semibold text-ink-900 dark:text-white mb-3">{heading}</h2>
                  {body && <p className="text-sm text-ink-700 dark:text-slate-300 leading-relaxed">{body}</p>}
                  {list && (
                    <ul className="space-y-1.5 mt-3">
                      {list.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-ink-700 dark:text-slate-300">
                          <span className="text-accent mt-0.5 shrink-0" aria-hidden="true">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                  {note && <p className="text-sm text-ink-500 dark:text-slate-400 leading-relaxed mt-3">{note}</p>}
                </section>
              ))}

              <section>
                <h2 className="text-base font-semibold text-ink-900 dark:text-white mb-3">{policy.contactHeading}</h2>
                <p className="text-sm text-ink-700 dark:text-slate-300">
                  {policy.contactText}{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-accent-600 dark:text-accent hover:underline">
                    {CONTACT_EMAIL}
                  </a>
                </p>
              </section>
            </div>
          </div>
        </Container>
      </main>
      <HomeFooter />
    </>
  );
}
