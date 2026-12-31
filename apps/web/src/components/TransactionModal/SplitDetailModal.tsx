import {
  AmountKeypadFooter,
  AmountKeypadProvider,
} from '@/components/AmountKeypad/AmountKeypad'
import { useEffect, useState } from 'react'
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from '@heroui/react'
import { Transaction } from '@/entities/transaction'
import { User } from '@/entities/user'
import { useTranslations } from 'next-intl'
import { bottomSheetClassNames } from './formControlStyles'
import { DetailAmountRow } from './DetailAmountRow'
import { DetailBalanceNotice } from './DetailBalanceNotice'
import { AppButton } from '@/components/ui/AppButton'

type Props = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  splitDetail: Transaction['splitDetail']
  users: User[]
  onSplitDetailChange: (splitDetail: Transaction['splitDetail']) => void
  amount: number
}

export default function SplitDetailModal({
  isOpen,
  onOpenChange,
  splitDetail,
  users,
  onSplitDetailChange,
  amount,
}: Props) {
  const t = useTranslations()
  const [draftSplitDetail, setDraftSplitDetail] =
    useState<Transaction['splitDetail'] | null>(null)
  const currentSplitDetail = draftSplitDetail ?? splitDetail
  useEffect(() => {
    if (!isOpen) setDraftSplitDetail(null)
  }, [isOpen])

  function checkIsUserSelected(user: User) {
    return currentSplitDetail.some((item) => item.userId === user.id)
  }

  function handleUserCheckboxChange(user: User, checked: boolean) {
    let newDetail: Transaction['splitDetail']
    if (checked) {
      const selected = [
        ...currentSplitDetail,
        { userId: user.id, userType: user.type, amount: 0 },
      ]
      const avgAmount = amount / selected.length
      newDetail = selected.map((item) => ({ ...item, amount: avgAmount }))
    } else {
      const selected = currentSplitDetail.filter(
        (item) => item.userId !== user.id
      )
      const avgAmount = selected.length > 0 ? amount / selected.length : 0
      newDetail = selected.map((item) => ({ ...item, amount: avgAmount }))
    }
    setDraftSplitDetail(newDetail)
  }

  function handleAmountChange(user: User, value: number) {
    setDraftSplitDetail((draft) =>
      (draft ?? splitDetail).map((item) =>
        item.userId === user.id ? { ...item, amount: value } : item
      )
    )
  }

  const currentTotalAmount = currentSplitDetail.reduce(
    (sum, item) => sum + item.amount,
    0
  )

  const isSaveDisabled = currentTotalAmount !== amount

  function handleSave() {
    onSplitDetailChange(currentSplitDetail)
    onOpenChange(false)
  }
  function handleCancel() {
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
                {t('transactionForm.splitDetailTitle')}
              </h2>
              <DetailBalanceNotice
                details={currentSplitDetail}
                totalAmount={amount}
              />
            </div>
          </ModalHeader>
          <ModalBody className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="flex flex-col gap-3">
              {users.map((user) => (
                <DetailAmountRow
                  key={user.id}
                  user={user}
                  selected={checkIsUserSelected(user)}
                  amount={
                    currentSplitDetail.find(
                      (item) => item.userId === user.id
                    )?.amount ?? 0
                  }
                  onSelectionChange={(selected) =>
                    handleUserCheckboxChange(user, selected)
                  }
                  onAmountCommit={(value) => handleAmountChange(user, value)}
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
