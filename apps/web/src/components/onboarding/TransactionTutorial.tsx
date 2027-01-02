import { ReactNode, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/router'
import { useTour } from '@reactour/tour'
import OnboardingTutorial, {
  type OnboardingSubStep,
} from './OnboardingTutorial'

const SUB_STEPS: OnboardingSubStep[] = [
  {
    selector: '[data-onboarding-anchor="create-transaction"]',
    titleKey: 'onboarding.step7.sub1.title',
    descriptionKey: 'onboarding.step7.sub1.description',
    showNextButton: false,
  },
  {
    selector: '[data-onboarding-anchor="transaction-form-amount"]',
    highlightedSelectors: ['[data-amount-keypad]'],
    titleKey: 'onboarding.step7.sub2.title',
    descriptionKey: 'onboarding.step7.sub2.description',
    showNextButton: false,
    // The keypad can change size or unmount while this step stays active.
    styles: { clickArea: (base) => ({ ...base, pointerEvents: 'none' }) },
  },
  {
    selector: '[data-onboarding-anchor="transaction-form-category"]',
    titleKey: 'onboarding.step7.sub3.title',
    descriptionKey: 'onboarding.step7.sub3.description',
    showNextButton: true,
  },
  {
    selector: '[data-onboarding-anchor="transaction-form-payer"]',
    titleKey: 'onboarding.step7.sub4.title',
    descriptionKey: 'onboarding.step7.sub4.description',
    showNextButton: true,
  },
  {
    selector: '[data-onboarding-anchor="transaction-form-split"]',
    titleKey: 'onboarding.step7.sub5.title',
    descriptionKey: 'onboarding.step7.sub5.description',
    showNextButton: true,
  },
  {
    selector: '[data-onboarding-anchor="transaction-form-submit"]',
    titleKey: 'onboarding.step7.sub6.title',
    descriptionKey: 'onboarding.step7.sub6.description',
    showNextButton: false,
    waitForAnchor: true,
  },
]

export default function TransactionTutorial({
  children,
}: {
  children: ReactNode
}) {
  return (
    <OnboardingTutorial
      step={6}
      subSteps={SUB_STEPS}
      wrapper={TransactionTourLayer}
    >
      <TransactionTutorialAdvancer />
      {children}
    </OnboardingTutorial>
  )
}

function TransactionTourLayer({ children }: { children?: ReactNode }) {
  const { currentStep } = useTour()
  if (currentStep === 0) return <>{children}</>

  // HeroUI hides content outside the open dialog from assistive technology.
  const dialog = document
    .querySelector(SUB_STEPS[1].selector)
    ?.closest('[role="dialog"]')
  return dialog ? createPortal(children, dialog) : null
}

function TransactionTutorialAdvancer() {
  const router = useRouter()
  const { currentStep, setCurrentStep, isOpen } = useTour()
  const active = Number(router.query.onboarding) === 6 && isOpen

  useEffect(() => {
    if (!active || currentStep !== 0) return
    let timer: number | undefined
    const handler = (e: Event) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      const anchor = target.closest(SUB_STEPS[0].selector)
      if (!anchor) return
      // Wait for the modal animation before measuring the amount field.
      timer = window.setTimeout(() => setCurrentStep(1), 450)
    }
    document.addEventListener('click', handler, true)
    return () => {
      document.removeEventListener('click', handler, true)
      window.clearTimeout(timer)
    }
  }, [active, currentStep, setCurrentStep])

  return null
}
