'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { createLink, updateLink } from '@/app/dashboard/actions'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import {
  createLinkSchema,
  updateLinkSchema,
  SHORT_CODE_MAX,
} from '@/lib/validations/links'

export type EditableLink = {
  id: number
  originalUrl: string
  shortCode: string
}

type FieldErrors = { originalUrl?: string; shortCode?: string }

function LinkForm({
  link,
  onDone,
}: {
  link?: EditableLink
  onDone: () => void
}) {
  const isEditing = link !== undefined
  const [originalUrl, setOriginalUrl] = useState(link?.originalUrl ?? '')
  const [shortCode, setShortCode] = useState(link?.shortCode ?? '')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const parsed = isEditing
      ? updateLinkSchema.safeParse({ id: link.id, originalUrl, shortCode })
      : createLinkSchema.safeParse({ originalUrl, shortCode })

    if (!parsed.success) {
      const fieldErrors: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (
          (key === 'originalUrl' || key === 'shortCode') &&
          !fieldErrors[key]
        ) {
          fieldErrors[key] = issue.message
        }
      }
      setErrors(fieldErrors)
      return
    }
    setErrors({})

    startTransition(async () => {
      const result = isEditing
        ? await updateLink({ id: link.id, originalUrl, shortCode })
        : await createLink({ originalUrl, shortCode })

      if (result.success) {
        onDone()
      } else {
        setFormError(result.error)
      }
    })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <FieldGroup>
        <Field data-invalid={errors.originalUrl ? true : undefined}>
          <FieldLabel htmlFor="originalUrl">Destination URL</FieldLabel>
          <Input
            id="originalUrl"
            type="url"
            placeholder="https://example.com/a-very-long-link"
            value={originalUrl}
            onChange={(event) => setOriginalUrl(event.target.value)}
            aria-invalid={errors.originalUrl ? true : undefined}
            disabled={isPending}
            autoFocus
          />
          {errors.originalUrl && <FieldError>{errors.originalUrl}</FieldError>}
        </Field>
        <Field data-invalid={errors.shortCode ? true : undefined}>
          <FieldLabel htmlFor="shortCode">Short code</FieldLabel>
          <Input
            id="shortCode"
            placeholder={isEditing ? undefined : 'Leave blank to generate one'}
            maxLength={SHORT_CODE_MAX}
            value={shortCode}
            onChange={(event) => setShortCode(event.target.value)}
            aria-invalid={errors.shortCode ? true : undefined}
            disabled={isPending}
          />
          {errors.shortCode ? (
            <FieldError>{errors.shortCode}</FieldError>
          ) : (
            <FieldDescription>
              Letters, numbers, hyphens and underscores.
            </FieldDescription>
          )}
        </Field>
        {formError && <FieldError>{formError}</FieldError>}
      </FieldGroup>
      <DialogFooter>
        <Button type="submit" disabled={isPending}>
          {isPending && <Spinner data-icon="inline-start" />}
          {isEditing ? 'Save changes' : 'Create link'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function LinkFormDialog({ link }: { link?: EditableLink }) {
  const [open, setOpen] = useState(false)
  const isEditing = link !== undefined

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          isEditing ? (
            <Button variant="ghost" size="icon-sm" aria-label="Edit link" />
          ) : (
            <Button />
          )
        }
      >
        {isEditing ? (
          <Pencil aria-hidden="true" />
        ) : (
          <>
            <Plus data-icon="inline-start" />
            New link
          </>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit link' : 'Create a new link'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the destination or short code.'
              : 'Paste a long URL and optionally choose your own short code.'}
          </DialogDescription>
        </DialogHeader>
        <LinkForm link={link} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}
