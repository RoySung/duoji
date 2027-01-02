import {
  TourProvider,
  useTour,
  type StepType,
  type TourProps,
} from '@reactour/tour'
import { useRouter } from 'next/router'
import { useTranslations } from 'next-intl'
import { ReactNode, useCallback, useEffect, useMemo, useRef } from 'react'
import { Button } from '@heroui/react'
import { useAccountBookStore } from '@/stores/accountBook'
import { AppButton } from '@/components/ui/AppButton'

export type OnboardingSubStep = {
  selector: string
  highlightedSelectors?: string[]
  titleKey: string
  descriptionKey: string
  showNextButton?: boolean
  waitForAnchor?: boolean
  styles?: StepType['styles']
}

export type OnboardingStep = 3 | 4 | 5 | 6 | 7 | 8

export const ONBOARDING_TOTAL_STEPS = 8
export const ONBOARDING_FINAL_STEP: OnboardingStep = 8

type OnboardingTutorialProps = {
  step: OnboardingStep
  subSteps?: OnboardingSubStep[]
  selector?: string
  titleKey?: string
  descriptionKey?: string
  wrapper?: TourProps['Wrapper']
  children: ReactNode
}

const ANCHOR_WAIT_TIMEOUT_MS = 1500

function nextHrefAfterStep(
  step: OnboardingStep,
  accountBookId: string | null
): string {
  if (!accountBookId) return '/'
  const base = `/account-books/${accountBookId}`
  if (step === 3) return `${base}/settings?onboarding=4`
  if (step === 4) return `${base}/settings?onboarding=5`
  if (step === 5) return `${base}?onboarding=6`
  if (step === 6) return `${base}/settlement?onboarding=7`
  if (step === 7) return `${base}/report?onboarding=8`
  return base
}

function waitForElement(
  selector: string,
  signal: AbortSignal,
  timeoutMs?: number
): Promise<Element | null> {
  if (typeof document === 'undefined') {
    return Promise.resolve(null)
  }
  const existing = document.querySelector(selector)
  if (existing) {
    return Promise.resolve(existing)
  }
  return new Promise((resolve) => {
    function finish(element: Element | null) {
      observer.disconnect()
      window.clearTimeout(timer)
      signal.removeEventListener('abort', abort)
      resolve(element)
    }
    const abort = () => finish(null)
    const observer = new MutationObserver(() => {
      const found = document.querySelector(selector)
      if (found) finish(found)
    })
    observer.observe(document.body, { childList: true, subtree: true })
    const timer =
      timeoutMs === undefined ? undefined : window.setTimeout(abort, timeoutMs)
    signal.addEventListener('abort', abort, { once: true })
  })
}

function TutorialController({ step }: { step: OnboardingStep }) {
  const router = useRouter()
  const { setIsOpen, isOpen, setCurrentStep } = useTour()
  const active = Number(router.query.onboarding) === step

  useEffect(() => {
    if (active) {
      setCurrentStep(0)
      setIsOpen(true)
    } else if (isOpen) {
      setIsOpen(false)
    }
  }, [active])

  return null
}

export default function OnboardingTutorial({
  step,
  subSteps,
  selector,
  titleKey,
  descriptionKey,
  wrapper,
  children,
}: OnboardingTutorialProps) {
  const router = useRouter()
  const t = useTranslations()
  const accountBooks = useAccountBookStore((s) => s.accountBooks)
  const accountBookId =
    typeof router.query.id === 'string'
      ? router.query.id
      : accountBooks[0]?.id ?? null

  const normalizedSubSteps: OnboardingSubStep[] = useMemo(() => {
    if (subSteps && subSteps.length > 0) return subSteps
    return [
      {
        selector: selector ?? '',
        titleKey: titleKey ?? '',
        descriptionKey: descriptionKey ?? '',
        showNextButton: true,
      },
    ]
  }, [subSteps, selector, titleKey, descriptionKey])

  function completeFlow() {
    // Defer markOnboardingComplete to the welcome modal so OnboardingGate
    // doesn't race us off the page before the welcome screen shows.
    void router.replace(
      accountBookId
        ? `/account-books/${accountBookId}?onboarding=welcome`
        : '/?onboarding=welcome'
    )
  }

  const advanceRef = useRef<() => void>(() => undefined)
  advanceRef.current = () => {
    if (step === ONBOARDING_FINAL_STEP) {
      void completeFlow()
    } else {
      void router.replace(nextHrefAfterStep(step, accountBookId))
    }
  }
  const advance = useCallback(() => advanceRef.current(), [])

  const totalSubSteps = normalizedSubSteps.length

  const steps: StepType[] = useMemo(
    () =>
      normalizedSubSteps.map((sub, idx) => ({
        selector: sub.selector,
        highlightedSelectors: sub.highlightedSelectors,
        mutationObservables: sub.highlightedSelectors,
        resizeObservables: sub.highlightedSelectors,
        styles: sub.styles,
        position: 'top',
        content: ({ setCurrentStep }) => {
          const isLast = idx === totalSubSteps - 1
          const goNext = () => {
            if (isLast) {
              advance()
            } else {
              setCurrentStep(idx + 1)
            }
          }
          return (
            <div className="flex min-w-0 flex-col gap-3 pr-8">
              <p className="text-label font-medium text-emphasis-foreground">
                {t('onboarding.shell.progress', {
                  current: step,
                  total: ONBOARDING_TOTAL_STEPS,
                })}
                {totalSubSteps > 1 ? ` · ${idx + 1}/${totalSubSteps}` : ''}
              </p>
              <h2 className="break-words text-title font-semibold">
                {t(sub.titleKey)}
              </h2>
              <p className="break-words text-body text-muted-foreground">
                {t(sub.descriptionKey)}
              </p>
              <div className="mt-1 flex flex-wrap items-center justify-end gap-2">
                <Button
                  className="min-h-11 rounded-xl px-4 text-body focus-visible:ring-2 focus-visible:ring-ring"
                  size="sm"
                  variant="light"
                  onPress={advance}
                >
                  {t('common.skip')}
                </Button>
                {(sub.showNextButton ?? isLast) ? (
                  <AppButton
                    className="min-h-11 rounded-xl px-4 text-body font-medium focus-visible:ring-2 focus-visible:ring-ring"
                    size="sm"
                    onPress={goNext}
                  >
                    {step === ONBOARDING_FINAL_STEP && isLast
                      ? t('onboarding.shell.finish')
                      : t('common.next')}
                  </AppButton>
                ) : null}
              </div>
            </div>
          )
        },
      })),
    [normalizedSubSteps, step, accountBookId, totalSubSteps]
  )

  return (
    <TourProvider
      steps={steps}
      Wrapper={wrapper}
      showBadge={false}
      showCloseButton
      showNavigation={false}
      showDots={false}
      disableKeyboardNavigation={step === 6}
      disableInteraction={false}
      onClickClose={({ setIsOpen: close }) => {
        close(false)
        advance()
      }}
      onClickMask={() => {
        // Allow clicks on the highlighted element to pass through;
        // do not auto-advance when the user clicks outside.
        return undefined
      }}
      padding={{ mask: 8, popover: 12 }}
      styles={{
        popover: (base) => ({
          ...base,
          borderRadius: 16,
          padding: 16,
          border: '1px solid hsl(var(--border))',
          background: 'hsl(var(--card))',
          color: 'hsl(var(--card-foreground))',
          boxShadow: '0 8px 24px hsl(var(--surface-shadow) / 0.3)',
          maxWidth: 'min(360px, calc(100vw - 32px))',
          zIndex: 100001,
        }),
        maskWrapper: (base) => ({
          ...base,
          zIndex: 99999,
          color: 'hsl(var(--foreground) / 0.72)',
        }),
        maskArea: (base) => ({ ...base, rx: 12 }),
        highlightedArea: (base) => ({
          ...base,
          rx: 12,
          stroke: 'hsl(var(--emphasis))',
          strokeWidth: 3,
        }),
        close: (base) => ({
          ...base,
          top: 6,
          right: 6,
          width: 44,
          height: 44,
          padding: 12,
          borderRadius: 12,
          color: 'hsl(var(--muted-foreground))',
        }),
      }}
    >
      <TutorialController step={step} />
      <SelectorWaiter
        subSteps={normalizedSubSteps}
        step={step}
        onTimeout={advance}
      />
      {children}
    </TourProvider>
  )
}

function SelectorWaiter({
  subSteps,
  step,
  onTimeout,
}: {
  subSteps: OnboardingSubStep[]
  step: OnboardingStep
  onTimeout: () => void
}) {
  const router = useRouter()
  const { currentStep, isOpen } = useTour()
  const active = Number(router.query.onboarding) === step

  useEffect(() => {
    if (!active || !isOpen) return
    const subStep = subSteps[currentStep]
    if (!subStep?.selector) return
    const controller = new AbortController()
    const { signal } = controller
    const timeout = subStep.waitForAnchor ? undefined : ANCHOR_WAIT_TIMEOUT_MS
    void waitForElement(subStep.selector, signal, timeout).then((el) => {
      if (signal.aborted) return
      if (!el) {
        onTimeout()
        return
      }
      // Anchors inside a scrollable container (e.g. modal body) may be below the
      // fold when the subStep activates. Scroll the anchor into view and nudge
      ;(el as HTMLElement).scrollIntoView({
        block: 'center',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      })
      window.setTimeout(() => {
        if (signal.aborted) return
        window.dispatchEvent(new Event('resize'))
      }, 350)
    })
    return () => {
      controller.abort()
    }
  }, [active, isOpen, currentStep, subSteps, onTimeout])

  return null
}
