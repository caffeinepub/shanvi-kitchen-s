import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export type PaymentMethod = {
    __kind__: "creditCard";
    creditCard: {
        cvv: string;
        expiration: string;
        cardNumber: string;
    };
} | {
    __kind__: "cashOnDelivery";
    cashOnDelivery: null;
} | {
    __kind__: "paypal";
    paypal: {
        email: string;
    };
};
export interface OrderedItem {
    menuItem: MenuItem;
    quantity: bigint;
    price: number;
    customization?: string;
}
export interface Order {
    id: OrderId;
    status: OrderStatus;
    deliveryAddress: DeliveryAddress;
    paymentMethod: PaymentMethod;
    userId: Principal;
    totalAmount: number;
    timestamp: Time;
    items: Array<OrderedItem>;
}
export type RestaurantId = bigint;
export interface Restaurant {
    id: RestaurantId;
    name: string;
    cuisineTypes: Array<CuisineType>;
    menuItems: Array<MenuItem>;
    description: string;
    deliveryTimeMinutes: bigint;
    rating: number;
}
export interface MenuItem {
    id: MenuItemId;
    name: string;
    customizationOptions: Array<string>;
    description: string;
    category: string;
    image?: ExternalBlob;
    price: number;
}
export type MenuItemId = bigint;
export interface DeliveryAddress {
    street: string;
    country: string;
    city: string;
    zipCode: string;
    state: string;
}
export type OrderId = bigint;
export interface UserProfile {
    name: string;
    email?: string;
    phone?: string;
}
export enum CuisineType {
    other = "other",
    mediterranean = "mediterranean",
    thai = "thai",
    japanese = "japanese",
    chinese = "chinese",
    mexican = "mexican",
    italian = "italian",
    indian = "indian",
    spanish = "spanish",
    greek = "greek",
    american = "american",
    french = "french"
}
export enum OrderStatus {
    preparing = "preparing",
    outForDelivery = "outForDelivery",
    placed = "placed",
    delivered = "delivered"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMenuItem(restaurantId: RestaurantId, name: string, description: string, price: number, category: string, customizationOptions: Array<string>): Promise<MenuItemId>;
    addRestaurant(name: string, description: string, cuisineTypes: Array<CuisineType>, deliveryTimeMinutes: bigint): Promise<RestaurantId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllOrders(): Promise<Array<Order>>;
    getAllRestaurants(): Promise<Array<Restaurant>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getOrderStatus(orderId: OrderId): Promise<OrderStatus>;
    getOrderSummary(orderId: OrderId): Promise<{
        status: OrderStatus;
        estimatedDeliveryTime: bigint;
        totalAmount: number;
        items: Array<OrderedItem>;
    }>;
    getRestaurantById(id: RestaurantId): Promise<Restaurant>;
    getUserAddresses(): Promise<Array<DeliveryAddress>>;
    getUserOrders(): Promise<Array<Order>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    placeOrder(items: Array<OrderedItem>, deliveryAddress: DeliveryAddress, paymentMethod: PaymentMethod): Promise<OrderId>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveDeliveryAddress(address: DeliveryAddress): Promise<void>;
    updateOrderStatus(orderId: OrderId, newStatus: OrderStatus): Promise<void>;
    updateRestaurantRating(restaurantId: RestaurantId, rating: number): Promise<void>;
}
