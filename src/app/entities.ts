// ---------- Utenti ----------

export interface Address {
    id: string,
    fullName: string,
    street: string,
    city: string,
    country: string,
    phone?: string
}

export interface User {
    id: string,
    firstName: string,
    lastName: string,
    fullname: string,
    picture: string,
    email?: string,
    createdAt: Date,
    addresses?: Address[]
}

// indirizzo da inviare al backend: l'id c'è solo se esiste già
export type AddressInput = Omit<Address, 'id'> & { id?: string };

export interface UpdateProfile {
    firstName?: string,
    lastName?: string,
    picture?: string,
    // se presente sostituisce l'intero elenco; se assente gli indirizzi restano invariati
    addresses?: AddressInput[]
}

// ---------- Prodotti ----------

export type ProductCondition =
    | 'new_with_tag'
    | 'new'
    | 'very_good'
    | 'good'
    | 'satisfactory';

export type ProductStatus = 'active' | 'sold' | 'paused';

export type ProductSort = 'newest' | 'price_asc' | 'price_desc';

export interface Product {
    id: string,
    isSeller: string | User,        // il backend espone idSeller con questo nome; con populate diventa un utente
    title: string,
    description: string,
    price: number,                  // in euro
    category: string,
    condition: ProductCondition,
    brand?: string,
    size?: string,
    images: string[],
    status: ProductStatus,
    createdAt: string
}

export interface ProductList {
    items: Product[],
    total: number,
    page: number,
    limit: number,
    totalPages: number
}

export interface ProductFilters {
    search?: string,
    category?: string,
    condition?: ProductCondition,
    minPrice?: number,
    maxPrice?: number,
    sort?: ProductSort,
    page?: number,
    limit?: number
}

// filtri dei miei annunci: in più c'è lo stato
export interface MyProductFilters extends ProductFilters {
    status?: ProductStatus
}

// dati per creare o modificare un annuncio
export interface ProductInput {
    title: string,
    description: string,
    price: number,
    category: string,
    condition: ProductCondition,
    brand?: string,
    size?: string,
    images: string[]
}

export type ProductUpdate = Partial<ProductInput>;

export interface ChangePassword {
    vecchiaPassword: string,
    nuovaPassword: string,
    confermaNuovaPassword: string
}

// firma per caricare le foto direttamente su Cloudinary
export interface ImageUploadSignature {
    signature: string,
    timestamp: number,
    folder: string,
    apiKey: string,
    cloudName: string
}

// ---------- Chat ----------

export interface Message {
    id: string,
    conversation: string,
    sender: string,
    text: string,
    read: boolean,
    createdAt: string
}

export interface MessageList {
    items: Message[],
    total: number,
    page: number,
    limit: number,
    totalPages: number
}

export interface Conversation {
    id: string,
    product: Product,
    buyer: User,
    seller: User,
    lastMessage?: string,
    lastMessageAt?: string,
    unreadCount: number,
    createdAt: string
}

// ---------- Ordini ----------

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

export interface ShippingAddress {
    fullName: string,
    street: string,
    city: string,
    country: string,
    phone?: string
}

export interface ProductSnapshot {
    title: string,
    image: string,
    price: number                   // in centesimi
}

export interface Order {
    id: string,
    product: string,
    productSnapshot: ProductSnapshot,
    buyer: User,
    seller: User,
    amount: number,                 // in centesimi: dividi per 100 per mostrarlo
    platformFee: number,
    sellerAmount: number,
    currency: string,
    status: OrderStatus,
    shippingAddress: ShippingAddress,
    trackingCode?: string,
    carrier?: string,
    paidAt?: string,
    shippedAt?: string,
    deliveredAt?: string,
    createdAt: string
}

export interface OrderList {
    items: Order[],
    total: number,
    page: number,
    limit: number,
    totalPages: number
}

export interface OrderFilters {
    role?: 'buyer' | 'seller',
    status?: OrderStatus,
    page?: number,
    limit?: number
}

export interface CreateOrder {
    productId: string,
    shippingAddress: ShippingAddress
}

export interface ShipOrder {
    trackingCode: string,
    carrier?: string
}

// ---------- Recensioni ----------

export interface Review {
    id: string,
    targetType: 'user' | 'product',
    target: string,
    author: User | string,
    order: string,
    rating: number,                 // da 1 a 5
    comment?: string,
    createdAt: string
}

export interface ReviewList {
    items: Review[],
    total: number,
    page: number,
    limit: number,
    totalPages: number,
    averageRating: number,
    ratingsCount: number
}

export interface ReviewInput {
    rating: number,
    comment?: string
}