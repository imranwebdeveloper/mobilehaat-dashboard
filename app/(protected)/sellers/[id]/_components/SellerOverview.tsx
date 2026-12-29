import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"
import {
  AlertTriangleIcon,
  CheckIcon,
  ExternalLinkIcon,
  MailIcon,
  MapPinIcon,
  MessageCircleIcon,
  NavigationIcon,
  PhoneIcon,
  Store,
  XIcon,
} from "lucide-react"
import StatusBadge from "@/components/common/StatusBadge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { IPaymentRecord } from "../../../payment-records/payment-record.type"
import type { ISellerOffer } from "../../../seller-offers/seller-offer.type"
import {
  SubscriptionStatus,
  type ISellerSubscription,
} from "../../../seller-subscriptions/seller-subscription.type"
import { SELLER_BUSINESS_TYPE_OPTIONS } from "../../seller.constant"
import { SellerVerificationStatus, type ISeller } from "../../seller.type"

const SITE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL ?? "http://localhost:3001"
const VISIBLE_ROWS = 5

const formatDate = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—"

const formatTaka = (value: number) => `৳${value.toLocaleString("en-US")}`

const toUrl = (value?: string) =>
  !value || /^https?:\/\//i.test(value) ? value : `https://${value}`

/** wa.me needs the country code: 017… → 88017… */
const toWhatsAppUrl = (value?: string) => {
  if (!value || /^https?:\/\//i.test(value)) return value
  const digits = value.replace(/\D/g, "")
  return `https://wa.me/${digits.startsWith("0") ? `88${digits}` : digits}`
}

interface SellerOverviewProps {
  seller: ISeller
  /** Upazila, district, division names. */
  region: string
  subscriptions: ISellerSubscription[]
  offers: ISellerOffer[]
  offerTotal: number
  payments: IPaymentRecord[]
  /** Buttons on the right of the header. */
  actions?: ReactNode
  /** The decision box, shown under the header. */
  review?: ReactNode
  /** Previews of the files the seller sent. */
  documents?: ReactNode
}

export function SellerOverview({
  seller,
  region,
  subscriptions,
  offers,
  offerTotal,
  payments,
  actions,
  review,
  documents,
}: SellerOverviewProps) {
  return (
    <div className="flex flex-col gap-5">
      <SellerHeader seller={seller} actions={actions} />
      {review}
      <StatusNotice seller={seller} />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid min-w-0 gap-5">
          <ContactPanel seller={seller} region={region} />
          <Panel title="Documents">
            {documents ?? <Empty>The seller sent no documents.</Empty>}
          </Panel>
          <OffersPanel
            sellerId={seller._id}
            offers={offers}
            total={offerTotal}
          />
        </div>
        <div className="grid min-w-0 gap-5">
          <PlanPanel subscriptions={subscriptions} />
          <PaymentsPanel payments={payments} />
          <VisibilityPanel settings={seller.settings} />
          <AccountPanel seller={seller} />
        </div>
      </div>
    </div>
  )
}

/* ------------------------------ building blocks ------------------------------ */

function Panel({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="min-w-0 rounded-xl border bg-card">
      <div className="flex min-h-12 items-center justify-between gap-3 border-b px-5 py-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

const Empty = ({ children }: { children: ReactNode }) => (
  <p className="text-sm text-muted-foreground">{children}</p>
)

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex items-start justify-between gap-4 py-2 text-sm first:pt-0 last:pb-0">
    <dt className="shrink-0 text-muted-foreground">{label}</dt>
    <dd className="min-w-0 text-right font-medium break-words">{children}</dd>
  </div>
)

const TextLink = ({
  href,
  children,
}: {
  href: string
  children: ReactNode
}) => (
  <Link
    href={href}
    className="text-sm font-medium text-primary hover:underline"
  >
    {children}
  </Link>
)

/* ---------------------------------- header ---------------------------------- */

function SellerHeader({
  seller,
  actions,
}: {
  seller: ISeller
  actions?: ReactNode
}) {
  const logo = toUrl(seller.branding?.logo?.url)
  const businessType = SELLER_BUSINESS_TYPE_OPTIONS.find(
    (option) => option.value === seller.business_type
  )?.label
  const isPublic =
    seller.verification?.status === SellerVerificationStatus.VERIFIED &&
    seller.status === "ACTIVE" &&
    seller.settings?.is_store_active !== false

  return (
    <header className="flex flex-col gap-4 rounded-xl border bg-card p-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex min-w-0 items-center gap-4">
        {logo ? (
          <Image
            src={logo}
            alt=""
            width={64}
            height={64}
            className="size-16 shrink-0 rounded-xl border bg-background object-contain p-1"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
          >
            <Store className="size-7" />
          </span>
        )}
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight break-words">
            {seller.store_name}
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {[
              seller.owner_name,
              businessType,
              `Applied ${formatDate(seller.createdAt)}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge status={seller.verification?.status} />
            {seller.status !== "ACTIVE" && (
              <StatusBadge status={seller.status} />
            )}
            {isPublic ? (
              <a
                href={`${SITE_URL}/stores/${seller.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View shop <ExternalLinkIcon className="size-3.5" />
              </a>
            ) : (
              <span className="text-sm text-muted-foreground">
                Not visible to buyers
              </span>
            )}
          </div>
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}

function StatusNotice({ seller }: { seller: ISeller }) {
  const { status, reason } = seller.verification ?? {}
  const title =
    status === SellerVerificationStatus.REJECTED
      ? "Rejected. The seller can fix the application and send it again."
      : status === SellerVerificationStatus.SUSPENDED ||
          seller.status === "SUSPENDED"
        ? "Suspended. The shop and its offers are hidden from buyers."
        : null
  if (!title) return null

  return (
    <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-5">
      <AlertTriangleIcon
        aria-hidden
        className="mt-0.5 size-5 shrink-0 text-destructive"
      />
      <div className="min-w-0 text-sm">
        <p className="font-semibold">{title}</p>
        {reason && (
          <p className="mt-1 break-words text-muted-foreground">
            Reason sent: {reason}
          </p>
        )}
      </div>
    </div>
  )
}

/* ------------------------------- left column ------------------------------- */

function ContactPanel({ seller, region }: { seller: ISeller; region: string }) {
  const { address, social } = seller
  const fullAddress = [address?.address_line, address?.landmark, region]
    .filter(Boolean)
    .join(", ")
  const mapQuery =
    address?.latitude != null && address?.longitude != null
      ? `${address.latitude},${address.longitude}`
      : fullAddress
  const whatsApp = toWhatsAppUrl(social?.whatsapp)
  const phones = [seller.phone, seller.alternate_phone].filter(
    (phone): phone is string => Boolean(phone)
  )
  const links = [
    { label: "Website", href: toUrl(social?.website) },
    { label: "Facebook", href: toUrl(social?.facebook) },
    { label: "Instagram", href: toUrl(social?.instagram) },
    { label: "YouTube", href: toUrl(social?.youtube) },
  ].filter((link) => link.href)

  return (
    <Panel
      title="Shop address and contact"
      action={
        mapQuery ? (
          <Button asChild variant="outline" size="sm">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <NavigationIcon /> Check on map
            </a>
          </Button>
        ) : undefined
      }
    >
      <p className="flex items-start gap-2.5">
        <MapPinIcon
          aria-hidden
          className="mt-1 size-4 shrink-0 text-muted-foreground"
        />
        <span className="min-w-0 text-base font-medium break-words">
          {fullAddress || "No address"}
        </span>
      </p>

      <ul className="mt-4 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2">
        {phones.map((phone) => (
          <ContactItem key={phone} icon={PhoneIcon} href={`tel:${phone}`}>
            {phone}
          </ContactItem>
        ))}
        {seller.email && (
          <ContactItem icon={MailIcon} href={`mailto:${seller.email}`}>
            {seller.email}
          </ContactItem>
        )}
        {whatsApp && (
          <ContactItem icon={MessageCircleIcon} href={whatsApp} external>
            WhatsApp {social?.whatsapp}
          </ContactItem>
        )}
        {links.map(({ label, href }) => (
          <ContactItem
            key={label}
            icon={ExternalLinkIcon}
            href={href!}
            external
          >
            {label}
          </ContactItem>
        ))}
      </ul>

      {seller.description && (
        <p className="mt-4 border-t pt-4 text-sm leading-relaxed break-words whitespace-pre-line text-muted-foreground">
          {seller.description}
        </p>
      )}
    </Panel>
  )
}

function ContactItem({
  icon: Icon,
  href,
  external,
  children,
}: {
  icon: typeof PhoneIcon
  href: string
  external?: boolean
  children: ReactNode
}) {
  return (
    <li className="min-w-0">
      <a
        href={href}
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
        className="inline-flex max-w-full items-start gap-2.5 font-medium hover:text-primary hover:underline"
      >
        <Icon
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        />
        <span className="min-w-0 break-words">{children}</span>
      </a>
    </li>
  )
}

function OffersPanel({
  sellerId,
  offers,
  total,
}: {
  sellerId: string
  offers: ISellerOffer[]
  total: number
}) {
  return (
    <Panel
      title={total ? `Phone offers (${total})` : "Phone offers"}
      action={
        total ? (
          <TextLink href={`/sellers/${sellerId}/offers`}>
            See all in a table
          </TextLink>
        ) : undefined
      }
    >
      {offers.length ? (
        <ul className="divide-y">
          {offers.slice(0, VISIBLE_ROWS).map((offer) => (
            <li
              key={offer._id}
              className="flex items-center justify-between gap-4 py-2.5 text-sm first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <Link
                  href={`/seller-offers/${offer._id}`}
                  className="font-medium break-words hover:text-primary hover:underline"
                >
                  {offer.phone_id?.title ?? "Deleted phone"}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {offer.variant_id
                    ? `${offer.variant_id.ram}/${offer.variant_id.storage} GB`
                    : "Variant missing"}{" "}
                  · {offer.stock} in stock
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="font-semibold tabular-nums">
                  {formatTaka(offer.price)}
                </span>
                <StatusBadge status={offer.status} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No offers yet.</Empty>
      )}
    </Panel>
  )
}

/* ------------------------------- right column ------------------------------- */

function PlanPanel({
  subscriptions,
}: {
  subscriptions: ISellerSubscription[]
}) {
  const current = subscriptions.find(
    (item) => item.status === SubscriptionStatus.ACTIVE
  )
  const pending = subscriptions.find(
    (item) => item.status === SubscriptionStatus.PENDING
  )

  return (
    <Panel
      title="Plan"
      action={<TextLink href="/seller-subscriptions">Manage</TextLink>}
    >
      {current ? (
        <dl className="divide-y">
          <Row label="Current plan">{current.plan_name}</Row>
          <Row label="Active offers allowed">{current.max_active_offers}</Row>
          <Row label="Price">
            {current.price ? formatTaka(current.price) : "Free"}
          </Row>
          <Row label="Ends">
            {current.end_at ? formatDate(current.end_at) : "No end date"}
          </Row>
        </dl>
      ) : (
        <Empty>No active plan. The free plan starts on approval.</Empty>
      )}
      {pending && (
        <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-sm">
          {pending.plan_name} is waiting for payment.
        </p>
      )}
    </Panel>
  )
}

function PaymentsPanel({ payments }: { payments: IPaymentRecord[] }) {
  return (
    <Panel
      title="Payments"
      action={
        payments.length ? (
          <TextLink href="/payment-records">All payments</TextLink>
        ) : undefined
      }
    >
      {payments.length ? (
        <ul className="divide-y">
          {payments.slice(0, VISIBLE_ROWS).map((payment) => (
            <li
              key={payment._id}
              className="flex items-center justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0"
            >
              <span>
                <span className="font-semibold tabular-nums">
                  {formatTaka(payment.amount)}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {formatDate(payment.createdAt)}
                </span>
              </span>
              <StatusBadge status={payment.status} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No payments yet.</Empty>
      )}
    </Panel>
  )
}

function VisibilityPanel({ settings }: { settings: ISeller["settings"] }) {
  // Same defaults as the backend schema: only the email starts hidden.
  const items = [
    { label: "Shop page", shown: settings?.is_store_active ?? true },
    { label: "Address", shown: settings?.show_address ?? true },
    { label: "Phone", shown: settings?.show_phone ?? false },
    { label: "WhatsApp", shown: settings?.show_whatsapp ?? false },
    { label: "Email", shown: settings?.show_email ?? false },
    { label: "Out of stock", shown: settings?.show_out_of_stock ?? false },
  ]

  return (
    <Panel title="What buyers can see">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
        {items.map(({ label, shown }) => (
          <li
            key={label}
            className={cn(
              "flex items-center gap-2",
              !shown && "text-muted-foreground"
            )}
          >
            {shown ? (
              <CheckIcon aria-hidden className="size-4 text-emerald-600" />
            ) : (
              <XIcon aria-hidden className="size-4" />
            )}
            {label}
            <span className="sr-only">{shown ? "shown" : "hidden"}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function AccountPanel({ seller }: { seller: ISeller }) {
  return (
    <Panel
      title="Account"
      action={<TextLink href={`/users/${seller.user_id}`}>Open user</TextLink>}
    >
      <dl className="divide-y">
        <Row label="Applied">{formatDate(seller.createdAt)}</Row>
        <Row label="Approved">
          {formatDate(seller.verification?.verified_at)}
        </Row>
        <Row label="Last change">{formatDate(seller.updatedAt)}</Row>
      </dl>
    </Panel>
  )
}
