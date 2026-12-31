import { useRouter } from 'next/router'
import Link from 'next/link'
import {
  Button,
  Chip,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerHeader,
} from '@heroui/react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import {
  PiBooksBold,
  PiCaretDownBold,
  PiPlusCircleDuotone,
} from 'react-icons/pi'
import { AccountBook } from '@/entities/accountBook'

type Props = {
  accountBooks: AccountBook[]
  currentAccountBook: AccountBook | null
}

export default function AccountBookMenu({
  accountBooks,
  currentAccountBook,
}: Props) {
  const t = useTranslations()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const isAllBooksView =
    typeof router.query.id === 'string' && router.query.id === 'all'

  function handleSelect(id: string) {
    void router.push(`/account-books/${id}`)
    setIsOpen(false)
  }

  function handleCreate() {
    void router.push('/account-books/new')
    setIsOpen(false)
  }

  return (
    <>
      <Button
        variant="flat"
        size="sm"
        startContent={<PiBooksBold size={14} />}
        endContent={<PiCaretDownBold size={12} />}
        className="min-h-11 max-w-[min(62vw,20rem)] rounded-full bg-card/90 px-4 text-sm text-foreground shadow-sm"
        onPress={() => setIsOpen(true)}
      >
        {isAllBooksView
          ? t('accountBook.menu.allBooks')
          : currentAccountBook?.name ?? t('accountBook.menu.selectPlaceholder')}
      </Button>

      <Drawer
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        placement="right"
        size="sm"
      >
        <DrawerContent>
          <DrawerHeader className="flex flex-col gap-1">
            {t('accountBook.menu.drawerTitle')}
          </DrawerHeader>

          <DrawerBody className="gap-2 px-3 pb-4">
            <article
              className={`flex flex-col gap-3 rounded-2xl border px-4 py-4 transition-colors ${
                isAllBooksView
                  ? 'border-primary/30 bg-primary/5'
                  : 'cursor-pointer border-border bg-card/80 hover:bg-muted/35'
              }`}
              onClick={isAllBooksView ? undefined : () => handleSelect('all')}
            >
              <div className="flex items-center gap-2">
                <span className="flex-1 truncate text-sm font-semibold text-foreground">
                  {t('accountBook.menu.allBooks')}
                </span>
              </div>
              <p className="text-xs leading-5 text-muted-foreground">
                {t('accountBook.menu.allBooksDescription')}
              </p>
              <p className="text-xs leading-5 text-muted-foreground/60">
                {t('accountBook.menu.allBooksHint')}
              </p>
            </article>
            {accountBooks.map((ab) => {
              const isActive = ab.id === currentAccountBook?.id
              const bookHref = `/account-books/${ab.id}`

              return (
                <article
                  key={ab.id}
                  className={`relative isolate flex flex-col gap-3 rounded-2xl border px-4 py-4 transition-colors ${
                    isActive
                      ? 'border-primary/30 bg-primary/5'
                      : 'cursor-pointer border-border bg-card/80 hover:bg-muted/35'
                  }`}
                >
                  {!isActive && (
                    <Link
                      href={bookHref}
                      className="absolute inset-0 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() => setIsOpen(false)}
                    >
                      <span className="sr-only">{ab.name}</span>
                    </Link>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="flex-1 truncate text-sm font-semibold text-foreground">
                      {ab.name}
                    </span>
                    <Chip
                      size="sm"
                      variant="flat"
                      className="shrink-0 bg-muted text-muted-foreground"
                    >
                      {ab.currency}
                    </Chip>
                  </div>
                  {ab.description ? (
                    <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {ab.description}
                    </p>
                  ) : null}
                  <div className="flex">
                    <Link
                      href={`${bookHref}/settings`}
                      className="relative z-10 inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-sm font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() => setIsOpen(false)}
                    >
                      {t('accountBook.menu.edit')}
                    </Link>
                  </div>
                </article>
              )
            })}
            <button
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/40 py-3 text-sm font-semibold text-primary/70 transition hover:border-primary/60 hover:bg-primary/5"
              type="button"
              onClick={handleCreate}
            >
              <PiPlusCircleDuotone className="text-sm" />{' '}
              {t('accountBook.menu.newAccountBook')}
            </button>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  )
}
