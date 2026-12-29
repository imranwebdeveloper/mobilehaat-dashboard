"use client"

import { withAuth } from "@/components/hoc"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Permissions } from "@/config/permissions"
import { useGetUpcomingPhoneOffersQuery } from "../seller-offers/seller-offer.api"
import { UpcomingPhoneCard } from "./UpcomingPhoneCard"

const Wrapper = () => {
  const { data, isLoading, isError, refetch } = useGetUpcomingPhoneOffersQuery(
    undefined,
    { refetchOnMountOrArgChange: true }
  )
  const phones = data?.data ?? []

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 p-4 pb-16 lg:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          Upcoming phones on sale
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sellers already offer these. Call to check, then set the BD price and
          change the status to Available. The phone then leaves this list.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-48 rounded-xl" />
      ) : isError ? (
        <div className="rounded-xl border bg-card p-8 text-center text-sm">
          <p>The list could not be loaded.</p>
          <Button variant="outline" className="mt-3" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : phones.length ? (
        phones.map((phone) => (
          <UpcomingPhoneCard key={phone._id} phone={phone} />
        ))
      ) : (
        <p className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">
          No seller offers an upcoming phone right now.
        </p>
      )}
    </div>
  )
}

export default withAuth(Wrapper, {
  requiredPermissions: [Permissions.SELLER_OFFER_READ],
})
