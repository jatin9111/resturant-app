import { ArrowRight, CalendarCheck, ShoppingBag, Sparkles, UtensilsCrossed, Wine } from 'lucide-react';
import { Dish, KitchenOrder, NavTab, Reservation, RestaurantProfile } from '../types';
import { formatInr } from '../utils/format';
import { DietaryMark } from './DietaryMark';

interface DiscoverViewProps {
  dishes: Dish[];
  reservations: Reservation[];
  orders: KitchenOrder[];
  profile: RestaurantProfile;
  onNavigate: (tab: NavTab) => void;
  onOpenAddDish: () => void;
}

export function DiscoverView({
  dishes,
  reservations,
  orders,
  profile,
  onNavigate,
  onOpenAddDish,
}: DiscoverViewProps) {
  const availableDishes = dishes.filter((d) => d.status === 'available');
  const totalCovers = reservations
    .filter((r) => r.status !== 'Cancelled')
    .reduce((sum, r) => sum + r.partySize, 0);

  const tonightOrderRevenue = orders.reduce(
    (sum, ord) =>
      sum + ord.items.reduce((acc, item) => acc + item.quantity * item.unitPriceInr, 0),
    0
  );

  const topDishes = [...dishes]
    .filter((d) => d.status !== 'draft')
    .sort((a, b) => b.ordersTonight - a.ordersTonight)
    .slice(0, 3);

  return (
    <div className="flex flex-col w-full pb-10 px-4 sm:px-6 pt-3 gap-6">
      {/* Editorial Hero */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
            Evening Service Briefing &bull; {profile.city}
          </span>
          <span className="text-xs font-medium text-on-surface-variant tabular-nums">
            {profile.serviceWindow}
          </span>
        </div>
        <h1 className="font-serif text-[30px] sm:text-[36px] leading-tight font-semibold text-espresso-ink">
          Salon &amp; Kitchen Overview
        </h1>
        <p className="text-xs sm:text-sm text-on-surface-variant max-w-2xl">
          Real-time snapshot of tonight&apos;s tasting service, active covers, and cellar pairings.
        </p>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/50 flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-outline">
            Active Menu Plates
          </span>
          <span className="font-serif text-2xl sm:text-3xl font-semibold text-espresso-ink tabular-nums">
            {availableDishes.length}
            <span className="text-sm font-sans font-normal text-on-surface-variant ml-1">
              / {dishes.length}
            </span>
          </span>
          <span className="text-xs text-on-surface-variant">
            {dishes.filter((d) => d.status === '86d').length} items 86&apos;d tonight
          </span>
        </div>

        <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/50 flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-outline">
            Evening Covers
          </span>
          <span className="font-serif text-2xl sm:text-3xl font-semibold text-espresso-ink tabular-nums">
            {totalCovers}
          </span>
          <span className="text-xs text-on-surface-variant tabular-nums">
            Across {reservations.length} reservations
          </span>
        </div>

        <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/50 flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-outline">
            Pass Revenue (KOT)
          </span>
          <span className="font-serif text-2xl sm:text-3xl font-semibold text-primary tabular-nums">
            {formatInr(tonightOrderRevenue)}
          </span>
          <span className="text-xs text-on-surface-variant tabular-nums">
            {orders.filter((o) => o.status !== 'Served').length} active tickets
          </span>
        </div>

        <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/50 flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-outline">
            Tasting Menu Rate
          </span>
          <span className="font-serif text-2xl sm:text-3xl font-semibold text-espresso-ink tabular-nums">
            {formatInr(profile.tastingMenuPriceInr)}
          </span>
          <span className="text-xs text-on-surface-variant">
            Per guest &bull; 7 courses
          </span>
        </div>
      </div>

      {/* Main 2-Column Editorial Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Most Requested Plates */}
        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant/50 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-medium text-espresso-ink">
                Tonight&apos;s Signature Velocity
              </h2>
              <p className="text-xs text-on-surface-variant">
                Most ordered plates across early &amp; prime seatings
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('menu')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary-container transition-colors whitespace-nowrap"
            >
              <span>Full Menu</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-outline-variant/30">
            {topDishes.map((dish) => (
              <div
                key={dish.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center gap-3.5"
              >
                <img
                  src={dish.imageUrl}
                  alt={dish.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-lg object-cover border border-outline-variant/40 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <DietaryMark dietary={dish.dietary} />
                    <h3 className="font-serif text-base font-medium text-espresso-ink truncate">
                      {dish.name}
                    </h3>
                  </div>
                  <p className="text-xs text-on-surface-variant truncate mt-0.5">
                    {dish.sommelierPairing || dish.category}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-serif text-base font-semibold text-primary tabular-nums">
                    {formatInr(dish.priceInr)}
                  </div>
                  <div className="text-[11px] text-on-surface-variant tabular-nums">
                    {dish.ordersTonight} covers
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Sommelier & Quick Shortcuts */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 rounded-xl bg-gradient-to-br from-warm-linen to-surface-container-low border border-primary/25 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-primary">
              <Wine className="w-4 h-4" />
              <span className="text-[11px] font-bold uppercase tracking-widest">
                Sommelier Cellar Spotlight
              </span>
            </div>
            <h2 className="font-serif text-xl font-medium text-espresso-ink">
              2021 Sula Dindori Reserve Viognier
            </h2>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Stone fruit aromatics and gentle oak balance the saffron-cashew velouté of the Truffle Malai Kofta. Serve chilled at 11&deg;C.
            </p>
            <div className="flex items-center justify-between pt-2 border-t border-outline-variant/40 text-xs">
              <span className="text-on-surface-variant">Cellar Stock</span>
              <span className="font-semibold text-espresso-ink tabular-nums">14 bottles chilled</span>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 flex flex-col gap-3">
            <h2 className="font-serif text-lg font-medium text-espresso-ink">
              Owner Quick Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
              <button
                type="button"
                onClick={onOpenAddDish}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Compose New Dish
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('reserve')}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs font-semibold text-espresso-ink hover:border-primary/40 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <CalendarCheck className="w-4 h-4 text-primary" />
                  Manage Floor Reservations
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-outline" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs font-semibold text-espresso-ink hover:border-primary/40 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-primary" />
                  Inspect Kitchen Pass
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-outline" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs font-semibold text-espresso-ink hover:border-primary/40 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-primary" />
                  Edit Live Menu
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-outline" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
