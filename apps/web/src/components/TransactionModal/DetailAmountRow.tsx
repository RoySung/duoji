import { AmountField } from '@/components/AmountKeypad/AmountKeypad'
import { User, isDeletedUser } from '@/entities/user'
import { Avatar, Checkbox } from '@heroui/react'
import { clsx } from 'clsx'
import { useTranslations } from 'next-intl'
import { compactInputClassNames } from './formControlStyles'

type Props = {
  user: User
  selected: boolean
  amount: number
  onSelectionChange: (selected: boolean) => void
  onAmountCommit: (amount: number) => void
}

export function DetailAmountRow({
  user,
  selected,
  amount,
  onSelectionChange,
  onAmountCommit,
}: Props) {
  const t = useTranslations('transactionForm')
  const isDeleted = user.type === 'virtual' && isDeletedUser(user)

  return (
    <div
      data-amount-member
      className={clsx(
        'grid grid-cols-1 items-center gap-3 rounded-xl bg-muted/60 p-3 min-[360px]:grid-cols-[minmax(0,1fr)_minmax(7.5rem,0.9fr)]',
        !selected && 'opacity-60'
      )}
    >
      <Checkbox
        classNames={{ base: 'min-w-0 max-w-full', label: 'min-w-0' }}
        isSelected={selected}
        isDisabled={isDeleted && !selected}
        onValueChange={onSelectionChange}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Avatar
            src={user.avatarUrl}
            name={user.name}
            size="sm"
            className="h-6 w-6 shrink-0 text-tiny"
          />
          <span
            className={clsx(
              'min-w-0 truncate text-body text-foreground',
              isDeleted && 'line-through'
            )}
          >
            {user.name}
          </span>
        </span>
      </Checkbox>
      <AmountField
        size="sm"
        classNames={compactInputClassNames}
        label={t('amount')}
        member={user.name}
        memberId={user.id}
        className="min-w-0"
        startContent={
          <span className="pointer-events-none text-muted-foreground">$</span>
        }
        amount={amount}
        onCommit={onAmountCommit}
        isDisabled={!selected}
      />
    </div>
  )
}
