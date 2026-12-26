"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"
import { withAuth } from "@/components/hoc"
import QueryAndModalWrapper from "@/components/providers/QueryAndModalWrapper"
import { Button } from "@/components/ui/button"
import { Permissions } from "@/config/permissions"
import Modal from "../../../seller-offers/Modal"
import Table from "../../../seller-offers/Table"
import TableHeader from "../../../seller-offers/TableHeader"
import { useGetSellerByIdQuery } from "../../seller.api"

const Wrapper = () => {
  const { id } = useParams<{ id: string }>()
  const { data } = useGetSellerByIdQuery(id)
  const seller = data?.data

  return (
    <QueryAndModalWrapper>
      <div className="flex min-w-0 flex-1 flex-col p-4 lg:p-6">
        <Button asChild variant="ghost" size="sm" className="mb-2 self-start">
          <Link href={`/sellers/${id}`}>
            <ArrowLeftIcon /> {seller?.store_name ?? "Seller"}
          </Link>
        </Button>
        <h1 className="mb-4 text-xl font-semibold tracking-tight">
          Phone offers
        </h1>
        <TableHeader isOneSeller />
        <Table sellerId={id} />
      </div>
      <Modal />
    </QueryAndModalWrapper>
  )
}

export default withAuth(Wrapper, {
  requiredPermissions: [Permissions.SELLER_OFFER_READ],
})
