import { useMemberAmountPreview } from '@/components/AmountKeypad/AmountKeypad'
import { formatAmount } from '@/utils/amountUtils'
import { useTranslations } from 'next-intl'

type Props = {
  details: readonly { userId: string; amount: number }[]
  totalAmount: number
}

export function DetailBalanceNotice({ details, totalAmount }: Props) {
  const t = useTranslations('transactionForm')
  const preview = useMemberAmountPreview()
  const allocatedAmount = details.reduce(
    (sum, detail) =>
      sum + (preview?.memberId === detail.userId ? preview.amount : detail.amount),
    0
  )
  const displayDifference = preview === null ? 0 : allocatedAmount - totalAmount
  const magnitude = Math.abs(displayDifference)
  const amount =
    magnitude < 1e-12
      ? magnitude.toExponential(2)
      : formatAmount(magnitude, null, { decimals: 12 })

  return (
    <p
      role="status"
      className="text-center text-body font-medium tabular-nums text-danger-700 dark:text-danger-300"
    >
      {displayDifference !== 0 &&
        t(
          displayDifference < 0 ? 'detailAmountRemaining' : 'detailAmountOver',
          { amount }
        )}
    </p>
  )
}
