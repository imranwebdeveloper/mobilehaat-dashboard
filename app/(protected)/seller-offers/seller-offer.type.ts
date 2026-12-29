export enum SellerOfferStatus {
  ACTIVE = "ACTIVE",
  PAUSED = "PAUSED",
  EXPIRED = "EXPIRED",
}

export interface ISellerOfferSeller {
  _id: string
  store_name: string
  slug: string
  status: string
}

export interface ISellerOfferPhone {
  _id: string
  title: string
  slug: string
  brand?: string
}

export interface ISellerOfferVariant {
  _id: string
  ram: number
  storage: number
  official_price?: number
  unofficial_price?: number
}

/** An upcoming phone that shops already sell. */
export interface IUpcomingPhoneOffers {
  _id: string
  title: string
  slug: string
  bd_status: string
  approximate_price_bd?: number
  thumbnail?: { url?: string } | null
  offers: {
    _id: string
    seller_id: {
      _id: string
      store_name: string
      slug: string
      phone: string
      address?: { address_line?: string }
    }
    variant_id: { _id: string; ram: number; storage: number } | null
    price: number
    stock: number
    createdAt: string
  }[]
}

export interface ISellerOffer {
  _id: string
  seller_id: ISellerOfferSeller
  phone_id: ISellerOfferPhone
  variant_id: ISellerOfferVariant
  price: number
  currency: string
  stock: number
  status: SellerOfferStatus
  /** The seller cannot turn it on again. */
  paused_by_admin?: boolean
  expiresAt: string | null
  createdAt: string
  updatedAt: string
}
