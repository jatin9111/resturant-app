import { useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { DiscoverView } from './components/DiscoverView';
import { DishModal } from './components/DishModal';
import { Header } from './components/Header';
import { MenuView } from './components/MenuView';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { OrdersView } from './components/OrdersView';
import { ProfileView } from './components/ProfileView';
import { ReservationsView } from './components/ReservationsView';
import {
  INITIAL_DISHES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PROFILE,
  INITIAL_RESERVATIONS,
} from './data/initialData';
import {
  Dish,
  DishStatus,
  KitchenOrder,
  NavTab,
  NotificationItem,
  OrderStatus,
  Reservation,
  ReservationStatus,
  RestaurantProfile,
} from './types';

const STORAGE_KEY = 'letoile_owner_portal_v1';

interface PersistedState {
  dishes: Dish[];
  reservations: Reservation[];
  orders: KitchenOrder[];
  notifications: NotificationItem[];
  profile: RestaurantProfile;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.dishes) && parsed.profile) {
        return {
          dishes: parsed.dishes,
          reservations: Array.isArray(parsed.reservations)
            ? parsed.reservations
            : INITIAL_RESERVATIONS,
          orders: Array.isArray(parsed.orders) ? parsed.orders : INITIAL_ORDERS,
          notifications: Array.isArray(parsed.notifications)
            ? parsed.notifications
            : INITIAL_NOTIFICATIONS,
          profile: parsed.profile,
        };
      }
    }
  } catch {
    // Fall back to default seeded state if storage is unavailable
  }

  return {
    dishes: INITIAL_DISHES,
    reservations: INITIAL_RESERVATIONS,
    orders: INITIAL_ORDERS,
    notifications: INITIAL_NOTIFICATIONS,
    profile: INITIAL_PROFILE,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [activeTab, setActiveTab] = useState<NavTab>('menu');
  const [dishes, setDishes] = useState<Dish[]>(initial.dishes);
  const [reservations, setReservations] = useState<Reservation[]>(initial.reservations);
  const [orders, setOrders] = useState<KitchenOrder[]>(initial.orders);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initial.notifications);
  const [profile, setProfile] = useState<RestaurantProfile>(initial.profile);

  const [isDishModalOpen, setIsDishModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        dishes,
        reservations,
        orders,
        notifications,
        profile,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [dishes, reservations, orders, notifications, profile]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2600);
  };

  const handleOpenAddDish = () => {
    setEditingDish(null);
    setIsDishModalOpen(true);
  };

  const handleOpenEditDish = (dish: Dish) => {
    setEditingDish(dish);
    setIsDishModalOpen(true);
  };

  const handleSaveDish = (
    dishData: Omit<Dish, 'id' | 'ordersTonight'>,
    status: DishStatus,
    existingId?: string
  ) => {
    if (existingId) {
      setDishes((prev) =>
        prev.map((d) => (d.id === existingId ? { ...d, ...dishData, status } : d))
      );
      showToast(
        status === 'draft'
          ? `Saved "${dishData.name}" as draft`
          : `Updated "${dishData.name}" on menu`
      );
    } else {
      const newDish: Dish = {
        ...dishData,
        id: `dish-${Date.now()}`,
        status,
        ordersTonight: 0,
      };
      setDishes((prev) => [newDish, ...prev]);
      showToast(
        status === 'draft'
          ? `Saved "${dishData.name}" to Drafts`
          : `Published "${dishData.name}" to live menu`
      );
    }
  };

  const handleDeleteDish = (id: string) => {
    const target = dishes.find((d) => d.id === id);
    setDishes((prev) => prev.filter((d) => d.id !== id));
    if (target) showToast(`Removed "${target.name}" from menu`);
  };

  const handleToggleDishStatus = (id: string) => {
    setDishes((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const nextStatus: DishStatus = d.status === 'available' ? '86d' : 'available';
        showToast(
          nextStatus === '86d'
            ? `Marked "${d.name}" as 86'd (Sold Out)`
            : `Restored "${d.name}" to Available`
        );
        return { ...d, status: nextStatus };
      })
    );
  };

  const handlePublishDraft = (id: string) => {
    const target = dishes.find((d) => d.id === id);
    setDishes((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'available' } : d))
    );
    if (target) showToast(`Published "${target.name}" to live service`);
  };

  const handleUpdateReservationStatus = (id: string, status: ReservationStatus) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    showToast(`Reservation updated to ${status}`);
  };

  const handleAddReservation = (res: Omit<Reservation, 'id'>) => {
    const created: Reservation = { ...res, id: `res-${Date.now()}` };
    setReservations((prev) => [created, ...prev]);
    showToast(`Confirmed table for ${res.guestName}`);
  };

  const handleEditReservation = (id: string, updated: Omit<Reservation, 'id'>) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...updated, id } : r))
    );
    showToast(`Updated reservation for ${updated.guestName}`);
  };

  const handleAdvanceOrderStatus = (id: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: nextStatus } : o))
    );
    showToast(`Ticket marked as ${nextStatus}`);
  };

  const handleCreateOrder = (
    orderData: Omit<KitchenOrder, 'id' | 'ticketNumber' | 'placedAt'>
  ) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ticketNum = `KOT-${409 + orders.length}`;

    const newOrder: KitchenOrder = {
      ...orderData,
      id: `ord-${Date.now()}`,
      ticketNumber: ticketNum,
      placedAt: `${hh}:${mm}`,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setDishes((prev) =>
      prev.map((d) => {
        const ordered = orderData.items.find((i) => i.dishId === d.id);
        return ordered ? { ...d, ordersTonight: d.ordersTonight + ordered.quantity } : d;
      })
    );
    showToast(`Fired ${ticketNum} for Table ${orderData.tableCode}`);
  };

  const handleResetWorkspace = () => {
    setDishes(INITIAL_DISHES);
    setReservations(INITIAL_RESERVATIONS);
    setOrders(INITIAL_ORDERS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setProfile(INITIAL_PROFILE);
    showToast('Restored default L’Étoile catalog');
  };

  const unreadCount = notifications.filter((n) => n.unread).length;
  const activeOrderCount = orders.filter((o) => o.status !== 'Served').length;

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unreadCount={unreadCount}
        onToggleNotifications={() => setIsNotificationsOpen((v) => !v)}
        onOpenAddDish={handleOpenAddDish}
        restaurantName={profile.restaurantName}
        ownerName={profile.ownerName}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto pt-20 pb-24 md:pb-12">
        {activeTab === 'menu' && (
          <MenuView
            dishes={dishes}
            acceptingOrders={profile.acceptingOrders}
            onToggleAcceptingOrders={() =>
              setProfile((p) => ({ ...p, acceptingOrders: !p.acceptingOrders }))
            }
            onOpenAddDish={handleOpenAddDish}
            onEditDish={handleOpenEditDish}
            onDeleteDish={handleDeleteDish}
            onToggleDishStatus={handleToggleDishStatus}
            onPublishDraft={handlePublishDraft}
          />
        )}

        {activeTab === 'discover' && (
          <DiscoverView
            dishes={dishes}
            reservations={reservations}
            orders={orders}
            profile={profile}
            onNavigate={setActiveTab}
            onOpenAddDish={handleOpenAddDish}
          />
        )}

        {activeTab === 'reserve' && (
          <ReservationsView
            reservations={reservations}
            onUpdateStatus={handleUpdateReservationStatus}
            onAddReservation={handleAddReservation}
            onEditReservation={handleEditReservation}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersView
            orders={orders}
            dishes={dishes}
            gstRatePercent={profile.gstRatePercent}
            serviceChargePercent={profile.serviceChargePercent}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onCreateOrder={handleCreateOrder}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            onUpdateProfile={setProfile}
            onResetWorkspace={handleResetWorkspace}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeOrderCount={activeOrderCount}
      />

      <DishModal
        isOpen={isDishModalOpen}
        editingDish={editingDish}
        onClose={() => setIsDishModalOpen(false)}
        onSave={handleSaveDish}
      />

      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
        }
        onDismissNotification={(id) =>
          setNotifications((prev) => prev.filter((n) => n.id !== id))
        }
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-espresso-ink text-surface text-xs font-medium shadow-xl whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
