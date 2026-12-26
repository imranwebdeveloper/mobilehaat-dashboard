"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeftIcon, PencilIcon } from "lucide-react"
import { toast } from "sonner"

import Permission from "@/components/common/Permission"
import { withAuth } from "@/components/hoc"
import QueryAndModalWrapper from "@/components/providers/QueryAndModalWrapper"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Permissions } from "@/config/permissions"
import { AttachmentGrid } from "@/hooks/useMediaByIds"
import { useModalContext } from "@/hooks/useModalContext"
import Modal from "../Modal"
import {
  useGetSellerByIdQuery,
  useGetSellerOffersQuery,
  useGetSellerPaymentsQuery,
  useGetSellerSubscriptionsQuery,
  useUpdateSellerVerificationMutation,
} from "../seller.api"
import { SellerVerificationStatus } from "../seller.type"
import { useGeoMaps } from "../useGeoMaps"
import { ReviewPanel } from "./_components/ReviewPanel"
import { SellerOverview } from "./_components/SellerOverview"

const DetailContent = () => {
  const { id } = useParams<{ id: string }>()
  const { data, isLoading } = useGetSellerByIdQuery(id)
  const { data: subscriptions } = useGetSellerSubscriptionsQuery(id)
  const { data: offers } = useGetSellerOffersQuery({ sellerId: id })
  const { data: payments } = useGetSellerPaymentsQuery(id)
  const [updateVerification, { isLoading: isSaving }] =
    useUpdateSellerVerificationMutation()
  const { setAction } = useModalContext()
  const { getDivisionName, getDistrictName, getUpazilaName } = useGeoMaps()

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5" aria-label="Loading seller">
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    )
  }

  const seller = data?.data
  if (!seller) {
    return <p className="p-8 text-center text-destructive">Seller not found</p>
  }

  const attachments = seller.verification?.attachments ?? []
  const isWaiting =
    seller.verification?.status === SellerVerificationStatus.UNVERIFIED
  const region = [
    getUpazilaName(seller.address?.upazila_id),
    getDistrictName(seller.address?.district_id),
    getDivisionName(seller.address?.division_id),
  ]
    .filter((name, index, names) => name && names.indexOf(name) === index)
    .join(", ")

  const decide = async (status: SellerVerificationStatus, reason?: string) => {
    try {
      await updateVerification({
        id: seller._id,
        body: { status, ...(reason && { reason }) },
      }).unwrap()
      toast.success(
        status === SellerVerificationStatus.VERIFIED
          ? `${seller.store_name} is approved`
          : `${seller.store_name} is rejected`
      )
    } catch (error: unknown) {
      const message = (error as { data?: { message?: string } }).data?.message
      toast.error(message || "The decision could not be saved")
    }
  }

  const openAction = (action: "status" | "verify") =>
    setAction({
      action,
      itemId: seller._id,
      extraState: {
        name: seller.store_name,
        currentStatus:
          action === "verify" ? seller.verification?.status : seller.status,
        reason: seller.verification?.reason,
        attachments,
      },
    })

  return (
    <SellerOverview
      seller={seller}
      region={region}
      subscriptions={subscriptions?.data ?? []}
      offers={offers?.data ?? []}
      offerTotal={offers?.paginate?.total ?? offers?.data?.length ?? 0}
      payments={payments?.data ?? []}
      documents={
        attachments.length ? <AttachmentGrid ids={attachments} /> : undefined
      }
      actions={
        <>
          <Permission permission={Permissions.SELLER_UPDATE}>
            <Button asChild variant="outline">
              <Link href={`/sellers/${seller._id}/edit`}>
                <PencilIcon /> Edit
              </Link>
            </Button>
          </Permission>
          <Permission permission={Permissions.SELLER_MODERATE}>
            {!isWaiting && (
              <Button variant="outline" onClick={() => openAction("verify")}>
                Change verification
              </Button>
            )}
            <Button variant="outline" onClick={() => openAction("status")}>
              Change status
            </Button>
          </Permission>
        </>
      }
      review={
        isWaiting ? (
          <Permission permission={Permissions.SELLER_MODERATE}>
            <ReviewPanel
              storeName={seller.store_name}
              email={seller.email}
              hasDocuments={attachments.length > 0}
              isSaving={isSaving}
              onApprove={() => decide(SellerVerificationStatus.VERIFIED)}
              onReject={(reason) =>
                decide(SellerVerificationStatus.REJECTED, reason)
              }
            />
          </Permission>
        ) : undefined
      }
    />
  )
}

const Wrapper = () => (
  <QueryAndModalWrapper>
    <div className="mx-auto w-full max-w-6xl p-4 pb-16 lg:p-6">
      <Button asChild variant="ghost" size="sm" className="mb-3">
        <Link href="/sellers">
          <ArrowLeftIcon /> All sellers
        </Link>
      </Button>
      <DetailContent />
    </div>
    <Modal />
  </QueryAndModalWrapper>
)

export default withAuth(Wrapper, {
  requiredPermissions: [Permissions.SELLER_READ],
})
