import { Bell, Compass, Plus, ShoppingBag, UtensilsCrossed, CalendarCheck, User } from 'lucide-react';
import { ASSET_IMAGES } from '../data/initialData';
import { NavTab } from '../types';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  unreadCount: number;
  onToggleNotifications: () => void;
  onOpenAddDish: () => void;
  restaurantName: string;
  ownerName: string;
}

const DESKTOP_NAV: { id: NavTab; label: string; icon: typeof Compass }[] = [
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
  { id: 'reserve', label: 'Reserve', icon: CalendarCheck },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'profile', label: 'Profile', icon: User },
];

export function Header({
  activeTab,
  onSelectTab,
  unreadCount,
  onToggleNotifications,
  onOpenAddDish,
  restaurantName,
  ownerName,
}: HeaderProps) {
  const initials = ownerName
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-surface/92 backdrop-blur-xl border-b border-outline-variant/40 shadow-[0_4px_20px_rgba(28,25,23,0.05)] pt-safe">
      <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-6">
        {/* Brand Zone */}
        <button
          type="button"
          onClick={() => onSelectTab('menu')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg py-1"
        >
          <img
            src={ASSET_IMAGES.emblem}
            alt={`${restaurantName} Crest`}
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-full object-cover border border-outline-variant/40"
          />
          <span className="font-serif text-[20px] tracking-wide text-primary font-normal whitespace-nowrap shrink-0">
            {restaurantName}
          </span>
        </button>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6"
        >
          {DESKTOP_NAV.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded ${
                  isActive
                    ? 'text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-espresso-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenAddDish}
            className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold tracking-wide hover:bg-primary-container transition-colors whitespace-nowrap shrink-0 shadow-[0_4px_14px_rgba(120,86,0,0.18)] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Dish</span>
          </button>

          <button
            type="button"
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
            onClick={onToggleNotifications}
            className="relative w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container-low transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Bell className="w-5 h-5" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-primary text-on-primary text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label="Owner Profile"
            onClick={() => onSelectTab('profile')}
            className={`w-11 h-11 flex items-center justify-center rounded-full transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeTab === 'profile' ? 'ring-2 ring-primary/40' : ''
            }`}
          >
            <span className="w-8 h-8 rounded-full bg-warm-linen border border-outline-variant/60 text-primary font-serif text-xs font-semibold flex items-center justify-center shadow-xs">
              {initials || 'AR'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
