import '@/features/recruitment/ijp/styles/ijp.css';
import { ArrowLeftIcon } from '@/features/recruitment/ijp/components/icons';
import RecordsTab from '../components/RecordsTab';

const TABS = [
  { id: 'onboarding', label: 'Onboarding Process' },
  { id: 'probation', label: 'Probation Records' },
];

/**
 * HR Manager – Onboarding Process / Probation Records.
 * Both screens share this page: the heading follows the active tab, and switching tabs calls
 * onTabChange (the route changes, so the Recruitment menu entry stays in sync).
 * Props: tab – 'onboarding' | 'probation'; onTabChange(tab); onBack().
 * The role check lives in the route, not here.
 */
export default function OnboardingProbationPage({ tab = 'onboarding', onTabChange, onBack }) {
  const active = TABS.find((t) => t.id === tab) ?? TABS[0];
  const back = onBack || (() => window.history.back());

  return (
    <div className="ijp obp">
      <header className="ijp-header">
        <button type="button" className="ijp-icon-btn ijp-icon-btn--round ijp-icon-btn--lg" onClick={back} aria-label="Go back">
          <ArrowLeftIcon />
        </button>
        <h1 className="ijp-header__title">{active.label}</h1>
      </header>

      <div className="ijp-tabs obp-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={active.id === t.id}
            className={`ijp-tab${active.id === t.id ? ' is-active' : ''}`}
            onClick={() => t.id !== active.id && onTabChange?.(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* key: each tab starts with its own search / filters / page */}
      <RecordsTab key={active.id} kind={active.id} />
    </div>
  );
}
