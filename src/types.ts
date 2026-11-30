export type NavTab = 'discover' | 'menu' | 'reserve' | 'orders' | 'profile';

export type CourseCategory =
  | 'Starters & Chaat'
  | 'Plats Principaux (Mains)'
  | 'Dum & Biryani'
  | 'Artisanal Desserts'
  | "Chef's Tasting Reserve";

export type DietaryClass = 'Pure Veg' | 'Non-Veg';

export type DishStatus = 'available' | '86d' | 'draft';

export interface Dish {
  id: string;
  name: string;
  subtitleTag: string;
  category: CourseCategory;
  priceInr: number;
  dietary: DietaryClass;
  jainFriendly: boolean;
  chefRecommended: boolean;
  description: string;
  sommelierPairing: string;
  allergens: string;
  highlightNote: string;
  imageUrl: string;
  status: DishStatus;
  ordersTonight: number;
}

export type ReservationStatus = 'Confirmed' | 'Seated' | 'Completed' | 'Cancelled';

export interface Reservation {
  id: string;
  guestName: string;
  partySize: number;
  timeSlot: string;
  seatingWindow: 'Early Seating' | 'Prime Seating' | 'Late Seating';
  tableCode: string;
  dietaryNotes: string;
  occasion?: string;
  status: ReservationStatus;
  phone: string;
}

export type OrderStatus = 'Preparing' | 'Ready to Pass' | 'Served';

export interface OrderLineItem {
  dishId: string;
  name: string;
  quantity: number;
  unitPriceInr: number;
}

export interface KitchenOrder {
  id: string;
  ticketNumber: string;
  tableCode: string;
  guestName: string;
  placedAt: string;
  courseStage: string;
  items: OrderLineItem[];
  notes?: string;
  status: OrderStatus;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  unread: boolean;
  category: 'kitchen' | 'cellar' | 'guest';
}

export interface RestaurantProfile {
  restaurantName: string;
  ownerName: string;
  ownerRole: string;
  city: string;
  serviceWindow: string;
  acceptingOrders: boolean;
  gstRatePercent: number;
  serviceChargePercent: number;
  tastingMenuPriceInr: number;
}
