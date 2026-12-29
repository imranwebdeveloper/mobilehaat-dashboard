import Image from "next/image"
import Link from "next/link"
import { ExternalLinkIcon, PencilIcon, SmartphoneIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { IUpcomingPhoneOffers } from "../seller-offers/seller-offer.type"

const SITE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL ?? "http://localhost:3001"

const formatTaka = (value: number) => `৳${value.toLocaleString("en-US")}`

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

/** One phone: what we show now, and what the shops ask for it. */
export function UpcomingPhoneCard({ phone }: { phone: IUpcomingPhoneOffers }) {
  return (
    <section className="rounded-xl border bg-card">
      <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
            {phone.thumbnail?.url ? (
              <Image
                src={phone.thumbnail.url}
                alt=""
                width={56}
                height={56}
                className="size-14 object-contain"
              />
            ) : (
              <SmartphoneIcon
                aria-hidden
                className="size-6 text-muted-foreground"
              />
            )}
          </span>
          <div className="min-w-0">
            <h2 className="font-semibold break-words">{phone.title}</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Our expected price:{" "}
              {phone.approximate_price_bd
                ? formatTaka(phone.approximate_price_bd)
                : "none"}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button asChild variant="outline">
            <a
              href={`${SITE_URL}/mobiles/${phone.slug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLinkIcon /> Page
            </a>
          </Button>
          <Button asChild>
            <Link href={`/phones/${phone._id}/edit`}>
              <PencilIcon /> Update phone
            </Link>
          </Button>
        </div>
      </div>

      <ul className="divide-y">
        {phone.offers.map((offer) => (
          <li
            key={offer._id}
            className="flex flex-col gap-2 px-5 py-3.5 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <div className="min-w-0">
              <Link
                href={`/sellers/${offer.seller_id._id}`}
                className="font-medium hover:text-primary hover:underline"
              >
                {offer.seller_id.store_name}
              </Link>
              <p className="mt-0.5 break-words text-muted-foreground">
                <a
                  href={`tel:${offer.seller_id.phone}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {offer.seller_id.phone}
                </a>
                {offer.seller_id.address?.address_line &&
                  ` · ${offer.seller_id.address.address_line}`}
              </p>
            </div>
            <div className="shrink-0 sm:text-right">
              <p className="text-base font-semibold tabular-nums">
                {formatTaka(offer.price)}
              </p>
              <p className="mt-0.5 text-muted-foreground">
                {offer.variant_id
                  ? `${offer.variant_id.ram}/${offer.variant_id.storage} GB · `
                  : ""}
                {offer.stock > 0 ? `${offer.stock} in stock` : "Out of stock"} ·{" "}
                {formatDate(offer.createdAt)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
