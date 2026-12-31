import {
  createContext,
  Fragment,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Input, type InputProps } from '@heroui/react'
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from 'framer-motion'
import { Delete } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useLatest } from 'react-use'
import {
  type AmountResult,
  evaluateAmount,
  maxAmountExpressionLength,
  normalizeAmountExpression,
} from './calculation'

type Field = {
  amount: number
  member?: string
  memberId?: string
  positiveOnly?: boolean
  onCommit: (amount: number) => void
}

type EditingField = {
  id: string
  input: HTMLInputElement
  field: RefObject<Field>
}

type Session = EditingField & {
  expression: string
  replaceOnDigit: boolean
  result?: AmountResult
  previous?: AmountResult
  invalid?: boolean
}

const rows = [
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '−'],
  ['.', '0', 'delete', '+'],
]
const operators = ['+', '−', '×', '÷']
const buttonClass =
  'min-h-11 min-w-0 rounded-xl font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

const KeypadContext = createContext<{
  session: Session | null
  commitOnFieldSwitch: boolean
  activate: (target: EditingField) => void
  dismiss: (id?: string) => void
  change: (target: EditingField, value: string) => void
  press: (key: string) => void
} | null>(null)

function useAmountKeypad() {
  const keypad = useContext(KeypadContext)
  if (!keypad) throw new Error('Amount fields require an AmountKeypadProvider')
  return keypad
}

function revealAmountField(input: HTMLInputElement) {
  const row = input.closest('[data-amount-member]') ?? input
  row.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
}

function initialSession(target: EditingField): Session {
  const { amount } = target.field.current
  const expression = amount
    ? amount.toLocaleString('en-US', {
        useGrouping: false,
        maximumSignificantDigits: 17,
      })
    : ''
  return { ...target, expression, replaceOnDigit: !!expression }
}

function toExpression(value: string) {
  return normalizeAmountExpression(value)
    .replaceAll('*', '×')
    .replaceAll('/', '÷')
    .replaceAll('-', '−')
}

function edit(session: Session, key: string): Session {
  if (key === 'clear') {
    return {
      ...session,
      expression: '',
      result: undefined,
      previous: undefined,
      invalid: false,
      replaceOnDigit: false,
    }
  }

  const operator = operators.includes(key)
  const previous =
    session.result && operator ? session.result : session.previous
  let expression = session.expression
  if (session.result) {
    expression =
      operator || key === 'delete' ? toExpression(session.result.text) : ''
  } else if (session.replaceOnDigit && !operator && key !== 'delete') {
    expression = ''
  }

  let next = expression
  if (key === 'delete') {
    next = expression.slice(0, -1)
  } else if (operator) {
    if (expression && expression !== '−') {
      next = operators.includes(expression.slice(-1))
        ? expression.slice(0, -1) + key
        : expression + key
    }
  } else if (key === '.') {
    const operand = expression.split(/[+−×÷]/).at(-1) ?? ''
    if (!operand.includes('.')) next += operand ? '.' : '0.'
  } else {
    next += key
  }

  if (next.length > maxAmountExpressionLength) return session
  const previousText = previous && toExpression(previous.text)
  const keepsPrevious =
    previousText &&
    (next === previousText ||
      (next.startsWith(previousText) &&
        operators.includes(next[previousText.length])))
  return {
    ...session,
    expression: next,
    previous: keepsPrevious ? previous : undefined,
    result: undefined,
    invalid: false,
    replaceOnDigit: false,
  }
}

function evaluateSession(session: Session, emptyAsZero: boolean) {
  const expression = normalizeAmountExpression(session.expression)
  return (
    session.result ??
    evaluateAmount(emptyAsZero && !expression ? '0' : expression, session.previous)
  )
}

function getCommittableAmount(session: Session): number | null {
  const result = evaluateSession(session, true)
  if (
    !result ||
    result.fraction.numerator < 0n ||
    (session.field.current.positiveOnly && result.amount <= 0)
  ) {
    return null
  }
  return result.amount
}

export function useMemberAmountPreview() {
  const { session } = useAmountKeypad()
  const memberId = session?.field.current.memberId
  if (!session || !memberId) return undefined

  const expression = normalizeAmountExpression(session.expression)
  if (!session.result && /[+*/-]/.test(expression.replace(/^-/, ''))) {
    // Hide the balance notice until the user evaluates the expression.
    return null
  }

  const amount = getCommittableAmount(session)
  return amount === null ? undefined : { memberId, amount }
}

export function AmountKeypadProvider({
  children,
  commitOnFieldSwitch = false,
}: {
  children: ReactNode
  commitOnFieldSwitch?: boolean
}) {
  const dismissParentKeypad = useContext(KeypadContext)?.dismiss
  const [session, setSession] = useState<Session | null>(null)
  const sessionRef = useLatest(session)
  const activeId = session?.id
  const activeInput = session?.input

  useEffect(() => {
    dismissParentKeypad?.()
  }, [dismissParentKeypad])

  const commit = useCallback((current: Session) => {
    const field = current.field.current
    const amount = getCommittableAmount(current)
    if (amount === null) {
      setSession({ ...current, invalid: true })
      return false
    }
    if (amount !== field.amount) field.onCommit(amount)
    return true
  }, [])

  const canActivate = useCallback(
    (id: string) => {
      const current = sessionRef.current
      if (!commitOnFieldSwitch || !current || current.id === id) return true
      if (commit(current)) return true
      current.input.focus({ preventScroll: true })
      return false
    },
    [commit, commitOnFieldSwitch, sessionRef]
  )

  const activate = useCallback(
    (target: EditingField) => {
      if (!canActivate(target.id)) return
      setSession((current) =>
        current?.id === target.id ? current : initialSession(target)
      )
    },
    [canActivate]
  )

  const dismiss = useCallback((id?: string) => {
    setSession((current) => (!id || current?.id === id ? null : current))
  }, [])

  const change = useCallback(
    (target: EditingField, value: string) => {
      const expression = toExpression(value)
      if (
        expression.length > maxAmountExpressionLength ||
        !/^[0-9.×÷+−]*$/.test(expression) ||
        !canActivate(target.id)
      )
        return
      setSession({
        ...target,
        expression,
        replaceOnDigit: false,
      })
    },
    [canActivate]
  )

  const press = useCallback(
    (key: string) => {
      if (!session) return

      if (key === 'cancel') {
        setSession(null)
        session.input.focus({ preventScroll: true })
        return
      }

      if (key !== '=' && key !== 'done') {
        setSession((current) => current && edit(current, key))
        return
      }

      if (key === '=') {
        const result = evaluateSession(session, false)
        setSession({ ...session, result: result ?? undefined, invalid: !result })
        return
      }

      if (!commit(session)) return
      setSession(null)
      session.input.focus({ preventScroll: true })
    },
    [commit, session]
  )

  useEffect(() => {
    if (!activeId || !activeInput) return
    const id = activeId
    const dialog = activeInput.closest('[role="dialog"]')
    if (!dialog) return

    function handleFocus(event: Event) {
      const target = event.target
      if (
        target instanceof HTMLElement &&
        target !== activeInput &&
        target.matches(
          'textarea, input:not([inputmode="none"]):not([type="checkbox"]):not([type="radio"])'
        )
      )
        dismiss(id)
    }

    dialog.addEventListener('focusin', handleFocus)
    return () => dialog.removeEventListener('focusin', handleFocus)
  }, [activeId, activeInput, dismiss])

  const value = useMemo(
    () => ({ session, commitOnFieldSwitch, activate, dismiss, change, press }),
    [session, commitOnFieldSwitch, activate, dismiss, change, press]
  )
  return (
    <KeypadContext.Provider value={value}>{children}</KeypadContext.Provider>
  )
}

type AmountFieldProps = Omit<
  InputProps,
  'value' | 'onChange' | 'onValueChange'
> &
  Field

export function AmountField({
  amount,
  onCommit,
  member,
  memberId,
  positiveOnly,
  label,
  autoFocus,
  isDisabled,
  isReadOnly,
  className = 'w-full',
  ...props
}: AmountFieldProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const field = useRef<Field>({
    amount,
    onCommit,
    member,
    memberId,
    positiveOnly,
  })
  const { session, commitOnFieldSwitch, activate, change, dismiss, press } =
    useAmountKeypad()
  const activeSession = session?.id === id ? session : null
  const active = !!activeSession

  useEffect(() => {
    field.current = { amount, onCommit, member, memberId, positiveOnly }
  }, [amount, onCommit, member, memberId, positiveOnly])

  useEffect(() => {
    const input = inputRef.current
    if (autoFocus && !isDisabled && !isReadOnly && input)
      activate({ id, input, field })
    return () => dismiss(id)
  }, [activate, autoFocus, dismiss, id, isDisabled, isReadOnly])

  useEffect(() => {
    const input = inputRef.current
    if (!active || !input) return
    const frame = requestAnimationFrame(() => revealAmountField(input))
    return () => cancelAnimationFrame(frame)
  }, [active])

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (isReadOnly) return
    const input = event.currentTarget
    if (
      activeSession?.result &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      /^[0-9.+*/-]$/.test(event.key)
    ) {
      event.preventDefault()
      press(toExpression(event.key))
      return
    }
    if (
      event.key === 'Enter' ||
      (active && ['=', 'Escape'].includes(event.key))
    ) {
      event.preventDefault()
      if (!active) activate({ id, input, field })
      else
        press(
          event.key === 'Escape' ? 'cancel' : event.key === '=' ? '=' : 'done'
        )
    }
  }

  function activateField() {
    const input = inputRef.current
    if (input && !isDisabled && !isReadOnly) activate({ id, input, field })
  }

  return (
    <div className={className} onClick={activateField}>
      <Input
        {...props}
        ref={inputRef}
        autoFocus={autoFocus}
        isDisabled={isDisabled}
        isReadOnly={isReadOnly}
        type="text"
        inputMode="none"
        autoComplete="off"
        label={
          member ? (
            <>
              {label}
              <span className="sr-only"> · {member}</span>
            </>
          ) : (
            label
          )
        }
        value={activeSession?.expression ?? String(amount)}
        onFocus={(event) => {
          props.onFocus?.(event)
          if (commitOnFieldSwitch && session && !active) activateField()
        }}
        onKeyDown={handleKeyDown}
        onChange={(event) =>
          change(
            { id, input: event.currentTarget, field },
            event.currentTarget.value
          )
        }
      />
    </div>
  )
}

export function AmountKeypadFooter({ children }: { children: ReactNode }) {
  const { session, press } = useAmountKeypad()

  return (
    <AnimatePresence mode="wait">
      {session ? (
        <AmountKeypadPanel key="keypad" session={session} press={press} />
      ) : (
        <Fragment key="actions">{children}</Fragment>
      )}
    </AnimatePresence>
  )
}

function AmountKeypadPanel({
  session,
  press,
}: {
  session: Session
  press: (key: string) => void
}) {
  const t = useTranslations('amountKeypad')
  const isPresent = useIsPresent()
  const reduceMotion = useReducedMotion()
  const keys = [...rows.flat(), 'clear', '=']
  const labels: Record<string, string> = {
    '÷': t('divide'),
    '×': t('multiply'),
    '−': t('subtract'),
    '+': t('add'),
    '.': t('decimal'),
    '=': t('equals'),
    delete: t('delete'),
    clear: t('clear'),
  }

  return (
    <motion.div
      initial={reduceMotion ? false : { height: 0 }}
      animate={{ height: 'auto' }}
      exit={{ height: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.2, 0, 0, 1] }}
      onAnimationComplete={() => {
        if (isPresent) revealAmountField(session.input)
      }}
      data-amount-keypad={isPresent ? '' : undefined}
      role="group"
      aria-label={t('title')}
      aria-hidden={!isPresent || undefined}
      inert={!isPresent}
      className="shrink-0 overflow-hidden"
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          press('cancel')
        }
      }}
    >
      <div
        className="max-h-[min(67dvh,calc(100dvh-10rem))] overflow-y-auto overscroll-contain border-t border-border bg-card px-3 pb-[max(0.75rem,var(--amount-keypad-safe-area,env(safe-area-inset-bottom)))] pt-2 sm:px-5"
      >
        <div className="mb-2 flex min-h-8 items-center justify-between gap-2 text-body">
          <span className="min-w-0 truncate text-muted-foreground">
            {session.field.current.member || t('title')}
          </span>
          <output
            aria-live="polite"
            className="min-w-0 truncate text-right font-semibold tabular-nums"
          >
            {session.result
              ? t('result', { amount: session.result.amount })
              : session.expression || '0'}
          </output>
        </div>
        {session.invalid && (
          <p role="alert" className="mb-2 text-label text-danger">
            {t('invalid')}
          </p>
        )}
        <div className="grid grid-cols-4 gap-1.5">
          {keys.map((key) => (
            <button
              type="button"
              key={key}
              aria-label={labels[key] ?? key}
              className={`${buttonClass} ${
                key === 'clear' || key === '=' ? 'col-span-2' : ''
              } ${
                operators.includes(key) || key === '='
                  ? 'bg-primary/10 text-primary hover:bg-primary/20'
                  : 'bg-content2 text-foreground hover:bg-content3'
              }`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => press(key)}
            >
              {key === 'delete' ? (
                <Delete aria-hidden="true" className="mx-auto h-5 w-5" />
              ) : key === 'clear' ? (
                labels.clear
              ) : (
                key
              )}
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            className={`${buttonClass} bg-content2 text-foreground hover:bg-content3`}
            onClick={() => press('cancel')}
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            className={`${buttonClass} bg-action-primary text-white hover:bg-action-primary/90`}
            onClick={() => press('done')}
          >
            {t('done')}
          </button>
        </div>
      </div>
    </motion.div>
  )
}
