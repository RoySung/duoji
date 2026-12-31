import {
  AmountKeypadFooter,
  AmountKeypadProvider,
} from '@/components/AmountKeypad/AmountKeypad'
import { Transaction } from '@/entities/transaction'
import { User } from '@/entities/user'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from '@heroui/react'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { bottomSheetClassNames } from './formControlStyles'
import { DetailAmountRow } from './DetailAmountRow'
import { DetailBalanceNotice } from './DetailBalanceNotice'
import { AppButton } from '@/components/ui/AppButton'

type Props = {
  isOpen: boolean
  paidByDetail: Transaction['paidByDetail']
  amount: number
  users: User[]
  onOpenChange: (open: boolean) => void
  onPaidByDetailChange: (paidByDetail: Transaction['paidByDetail']) => void
}

export default function PaidByDetailModal({
  isOpen,
  paidByDetail,
  amount,
  users,
  onOpenChange,
  onPaidByDetailChange,
}: Props) {
  const t = useTranslations()
  const [draftPaidByDetail, setDraftPaidByDetail] =
    useState<Transaction['paidByDetail'] | null>(null)
  const currentPaidByDetail = draftPaidByDetail ?? paidByDetail
  useEffect(() => {
    if (!isOpen) setDraftPaidByDetail(null)
  }, [isOpen])

  function checkIsUserSelected(user: User) {
    return currentPaidByDetail.some((item) => item.userId === user.id)
  }

  function handleUserCheckboxChange(user: User, checked: boolean) {
    setDraftPaidByDetail((draft) => {
      const list = draft ?? paidByDetail
      if (checked) {
        if (list.some((item) => item.userId === user.id)) return list
        return [...list, { userId: user.id, userType: user.type, amount: 0 }]
      } else {
        return list.filter((item) => item.userId !== user.id)
      }
    })
  }

  function updateAmountByUser(user: User, amount: number) {
    setDraftPaidByDetail((draft) => {
      const prev = draft ?? paidByDetail
      const existingDetail = prev.find((item) => item.userId === user.id)
      if (existingDetail) {
        return prev.map((item) =>
          item.userId === user.id ? { ...item, amount } : item
        )
      } else {
        return [...prev, { userId: user.id, userType: user.type, amount }]
      }
    })
  }

  const currentTotalAmount = currentPaidByDetail.reduce(
    (sum, item) => sum + item.amount,
    0
  )
  const isSaveDisabled =
    currentPaidByDetail.length === 0 || currentTotalAmount !== amount

  function handleCancel() {
    onOpenChange(false)
  }
  function handleSave() {
    onPaidByDetailChange(currentPaidByDetail)
    onOpenChange(false)
  }

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement="bottom"
      scrollBehavior="inside"
      classNames={bottomSheetClassNames}
    >
      <ModalContent>
        <AmountKeypadProvider commitOnFieldSwitch>
          <ModalHeader>
            <div className="flex w-full flex-col items-center">
              <h2 className="text-title font-semibold text-foreground">
                {t('transactionForm.paidByDetailTitle')}
              </h2>
              <DetailBalanceNotice
                details={currentPaidByDetail}
                totalAmount={amount}
              />
            </div>
          </ModalHeader>
          <ModalBody className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="user-option-list flex flex-col gap-3">
              {users.map((user) => (
                <DetailAmountRow
                  key={user.id}
                  user={user}
                  selected={checkIsUserSelected(user)}
                  amount={
                    currentPaidByDetail.find(
                      (item) => item.userId === user.id
                    )?.amount ?? 0
                  }
                  onSelectionChange={(selected) =>
                    handleUserCheckboxChange(user, selected)
                  }
                  onAmountCommit={(value) => updateAmountByUser(user, value)}
                />
              ))}
            </div>
          </ModalBody>
          <AmountKeypadFooter>
            <ModalFooter>
              <Button
                className="min-h-11 rounded-xl text-body"
                onPress={handleCancel}
              >
                {t('common.cancel')}
              </Button>
              <AppButton
                className="min-h-11 rounded-xl text-body"
                onPress={handleSave}
                isDisabled={isSaveDisabled}
              >
                {t('common.save')}
              </AppButton>
            </ModalFooter>
          </AmountKeypadFooter>
        </AmountKeypadProvider>
      </ModalContent>
    </Modal>
  )
}
