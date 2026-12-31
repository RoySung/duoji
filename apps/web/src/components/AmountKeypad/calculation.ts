type Fraction = { numerator: bigint; denominator: bigint }

export type AmountResult = {
  text: string
  amount: number
  fraction: Fraction
}

export const maxAmountExpressionLength = 512

function powerOfTen(places: number): bigint {
  // The browser Babel target lowers exponentiation to Math.pow.
  return BigInt('1' + '0'.repeat(places))
}

function decimalFraction(text: string): Fraction {
  const [whole, decimals = ''] = text.split('.')
  const sign = whole.startsWith('-') ? -1n : 1n
  return {
    numerator: sign * BigInt(whole.replace('-', '') + decimals || '0'),
    denominator: powerOfTen(decimals.length),
  }
}

function add(left: Fraction, right: Fraction): Fraction {
  return {
    numerator:
      left.numerator * right.denominator + right.numerator * left.denominator,
    denominator: left.denominator * right.denominator,
  }
}

function negate(value: Fraction): Fraction {
  return { ...value, numerator: -value.numerator }
}

function roundDecimal(value: Fraction, places: number): string {
  const negative = value.numerator < 0n
  const numerator = negative ? -value.numerator : value.numerator
  const scaled = numerator * powerOfTen(places)
  const rounded = (scaled * 2n + value.denominator) / (2n * value.denominator)
  const digits = rounded.toString().padStart(places + 1, '0')
  const whole = digits.slice(0, -places)
  const decimals = digits.slice(-places).replace(/0+$/, '')
  return (
    (negative && rounded !== 0n ? '-' : '') +
    whole +
    (decimals ? '.' + decimals : '')
  )
}

export function normalizeAmountExpression(text: string): string {
  return text
    .replace(/[\s,]/g, '')
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replaceAll('−', '-')
}

export function evaluateAmount(
  expression: string,
  previous?: AmountResult
): AmountResult | null {
  if (expression.length > maxAmountExpressionLength) return null

  const number = '(?:\\d+(?:\\.\\d*)?|\\.\\d+)'
  const match = expression.match(
    new RegExp(`^(-?${number})((?:[+*/-]${number})*)$`)
  )
  if (!match) return null

  const [, first, remaining] = match
  let term =
    previous?.text === first ? previous.fraction : decimalFraction(first)
  let sum: Fraction = { numerator: 0n, denominator: 1n }
  let hasOperator = false

  for (const [, operator, operand] of remaining.matchAll(
    new RegExp(`([+*\\/-])(${number})`, 'g')
  )) {
    hasOperator = true
    const next = decimalFraction(operand)

    if (operator === '+' || operator === '-') {
      sum = add(sum, term)
      term = operator === '-' ? negate(next) : next
    } else if (operator === '*') {
      term = {
        numerator: term.numerator * next.numerator,
        denominator: term.denominator * next.denominator,
      }
    } else {
      if (next.numerator === 0n) return null
      term = {
        numerator: term.numerator * next.denominator,
        denominator: term.denominator * next.numerator,
      }
    }
  }

  const fraction = add(sum, term)
  const computed = hasOperator || !!previous
  const amount = Number(computed ? roundDecimal(fraction, 2) : first)
  if (!Number.isFinite(amount)) return null

  return {
    text: computed ? roundDecimal(fraction, 12) : first,
    amount,
    fraction,
  }
}
