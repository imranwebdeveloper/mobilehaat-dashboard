"use client"

import { useMemo } from "react"
import {
  ColumnDef,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
import Link from "next/link"

import { ISellerOffer } from "./seller-offer.type"
import { sellerOfferApi } from "./seller-offer.api"
import { useQueryContext } from "@/hooks/useQueryContext"
import { useModalContext } from "@/hooks/useModalContext"
import { usePermission } from "@/hooks/usePermission"
import { Permissions } from "@/config/permissions"

import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { EllipsisVerticalIcon } from "lucide-react"

import StatusBadge from "@/components/common/StatusBadge"
import { formatBDT, formatDate } from "@/lib/utils"

type OfferRow = {
  id: string
  sellerName: string
  phoneTitle: string
  phoneSlug?: string
  variant: string
  price: number
  marketPrice?: number
  stock: number
  status: string
  expiresAt: string | null
  createdAt: string
}

const SITE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL ?? "http://localhost:3001"

const formatStorage = (gb: number) =>
  gb >= 1024 ? `${gb / 1024}TB` : `${gb}GB`

/** Columns that only make sense in the list of all sellers. */
const ALL_SELLERS_COLUMNS = ["select", "sellerName", "expiresAt"]

const mapOffersToTable = (offers: ISellerOffer[]): OfferRow[] => {
  return offers.map((offer) => ({
    id: offer._id,
    sellerName: offer.seller_id?.store_name || "—",
    phoneTitle: offer.phone_id?.title || "Deleted phone",
    phoneSlug: offer.phone_id?.slug,
    variant: offer.variant_id
      ? `${offer.variant_id.ram}GB / ${formatStorage(offer.variant_id.storage)}`
      : "—",
    price: offer.price,
    // The API stores 0 for "no price".
    marketPrice:
      offer.variant_id?.unofficial_price ||
      offer.variant_id?.official_price ||
      undefined,
    stock: offer.stock,
    status: offer.status,
    expiresAt: offer.expiresAt,
    createdAt: formatDate(offer.createdAt),
  }))
}

/** With `sellerId`: the offers of that seller only. */
export const useSellerOfferTable = (sellerId?: string) => {
  const { query } = useQueryContext()
  const { setAction } = useModalContext()
  const { hasPermission } = usePermission()

  const { data, isLoading, isError } =
    sellerOfferApi.useGetAllSellerOffersQuery({
      ...query,
      ...(sellerId && { seller_id: sellerId }),
    })

  const tableData = useMemo(
    () => mapOffersToTable(data?.data || []),
    [data?.data]
  )

  const columns = useMemo<ColumnDef<OfferRow>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(!!v)}
          />
        ),
      },
      {
        accessorKey: "sellerName",
        header: "Seller",
        cell: ({ row }) => (
          <div className="text-sm font-medium">{row.original.sellerName}</div>
        ),
      },
      {
        accessorKey: "phoneTitle",
        header: "Phone",
        cell: ({ row }) => (
          <div className="text-sm font-medium">
            {row.original.phoneSlug ? (
              <a
                href={`${SITE_URL}/mobiles/${row.original.phoneSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary hover:underline"
              >
                {row.original.phoneTitle}
              </a>
            ) : (
              row.original.phoneTitle
            )}
          </div>
        ),
      },
      {
        accessorKey: "variant",
        header: "Variant",
        cell: ({ row }) => (
          <div className="text-sm text-muted-foreground">
            {row.original.variant}
          </div>
        ),
      },
      {
        accessorKey: "price",
        header: "Price",
        cell: ({ row }) => (
          <div className="text-sm font-medium">
            {formatBDT(row.original.price)}
          </div>
        ),
      },
      {
        accessorKey: "marketPrice",
        header: "Market price",
        cell: ({ row }) => (
          <div className="text-sm text-muted-foreground">
            {row.original.marketPrice
              ? formatBDT(row.original.marketPrice)
              : "—"}
          </div>
        ),
      },
      {
        accessorKey: "stock",
        header: "Stock",
        cell: ({ row }) => (
          <div className="text-sm">
            {row.original.stock === 0 ? (
              <span className="font-medium text-amber-600">Out of stock</span>
            ) : (
              row.original.stock
            )}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "expiresAt",
        header: "Expires",
        cell: ({ row }) => (
          <div className="text-xs text-muted-foreground">
            {formatDate(row.original.expiresAt)}
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ row }) => (
          <div className="text-xs text-muted-foreground">
            {row.original.createdAt}
          </div>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <EllipsisVerticalIcon className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/seller-offers/${row.original.id}`}>
                  View Details
                </Link>
              </DropdownMenuItem>

              {hasPermission(Permissions.SELLER_OFFER_MODERATE) &&
                row.original.status !== "ACTIVE" && (
                  <DropdownMenuItem
                    onClick={() =>
                      setAction({
                        action: "activate",
                        itemId: row.original.id,
                        extraState: { name: row.original.phoneTitle },
                      })
                    }
                  >
                    Activate
                  </DropdownMenuItem>
                )}

              {hasPermission(Permissions.SELLER_OFFER_MODERATE) &&
                row.original.status === "ACTIVE" && (
                  <DropdownMenuItem
                    onClick={() =>
                      setAction({
                        action: "pause",
                        itemId: row.original.id,
                        extraState: { name: row.original.phoneTitle },
                      })
                    }
                  >
                    Pause
                  </DropdownMenuItem>
                )}

              {hasPermission(Permissions.SELLER_OFFER_DELETE) && (
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() =>
                    setAction({
                      action: "delete",
                      itemId: row.original.id,
                      extraState: { name: row.original.phoneTitle },
                    })
                  }
                >
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [setAction, hasPermission]
  )

  const visibleColumns = useMemo(
    () =>
      sellerId
        ? columns.filter(
            (column) =>
              !ALL_SELLERS_COLUMNS.includes(
                String(
                  column.id ??
                    ("accessorKey" in column ? column.accessorKey : "")
                )
              )
          )
        : columns,
    [columns, sellerId]
  )

  const table = useReactTable({
    data: tableData,
    columns: visibleColumns,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    enableRowSelection: true,
  })

  return {
    table,
    columns: visibleColumns,
    tableData,
    paginate: data?.paginate,
    isLoading,
    isError,
  }
}
