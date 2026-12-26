"use client"

import { useState } from "react"
import { CheckIcon, ClockIcon, Loader2Icon, XIcon } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

const COMMON_REASONS = [
  "The shop address is not complete. Please add shop number, floor and market name.",
  "We could not reach you on this phone number. Please check it.",
  "Please add a clear photo of your shop or your trade license.",
]

interface ReviewPanelProps {
  storeName: string
  email: string
  hasDocuments: boolean
  isSaving: boolean
  onApprove: () => void
  onReject: (reason: string) => void
}

/** The decision an admin has to make on a new application. */
export function ReviewPanel({
  storeName,
  email,
  hasDocuments,
  isSaving,
  onApprove,
  onReject,
}: ReviewPanelProps) {
  const [isRejecting, setIsRejecting] = useState(false)
  const [reason, setReason] = useState("")

  return (
    <section
      aria-labelledby="review-title"
      className="rounded-xl border border-amber-300 bg-amber-50 p-5 dark:border-amber-500/40 dark:bg-amber-500/10"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <ClockIcon
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-amber-600"
          />
          <div>
            <h2 id="review-title" className="font-semibold">
              Waiting for your decision
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Buyers will visit this address and call this number, so check both
              first.
              {hasDocuments
                ? " The seller also sent documents, see below."
                : " The seller sent no documents."}
            </p>
          </div>
        </div>

        {!isRejecting && (
          <div className="flex shrink-0 gap-2">
            <Button
              variant="outline"
              disabled={isSaving}
              onClick={() => setIsRejecting(true)}
            >
              <XIcon /> Reject
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button disabled={isSaving}>
                  {isSaving ? (
                    <Loader2Icon className="animate-spin" />
                  ) : (
                    <CheckIcon />
                  )}
                  Approve
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Approve {storeName}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    The shop becomes public, the seller gets the free plan, and
                    an email goes to {email}.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={onApprove}>
                    Approve
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      {isRejecting && (
        <div className="mt-4 space-y-3 border-t border-amber-300/60 pt-4 dark:border-amber-500/30">
          <label htmlFor="reject-reason" className="text-sm font-medium">
            What should the seller fix? They will read this.
          </label>
          <div className="flex flex-wrap gap-2">
            {COMMON_REASONS.map((text) => (
              <button
                key={text}
                type="button"
                onClick={() => setReason(text)}
                className="rounded-lg border bg-background px-3 py-1.5 text-left text-xs hover:border-primary"
              >
                {text}
              </button>
            ))}
          </div>
          <Textarea
            id="reject-reason"
            rows={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="bg-background"
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              disabled={isSaving}
              onClick={() => setIsRejecting(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={isSaving || !reason.trim()}
              onClick={() => onReject(reason.trim())}
            >
              {isSaving && <Loader2Icon className="animate-spin" />}
              Reject and send reason
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
