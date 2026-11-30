import { CalendarCheck, Compass, ShoppingBag, User, UtensilsCrossed } from 'lucide-react';
import { NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  activeOrderCount: number;
}

const TABS: { id: NavTab; label: string; icon: typeof Compass }[] = [
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
  { id: 'reserve', label: 'Reserve', icon: CalendarCheck },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({ activeTab, onSelectTab, activeOrderCount }: BottomNavProps) {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 pb-safe bg-surface-container-lowest/92 backdrop-blur-xl border-t border-outline-variant/40 shadow-[0_-4px_24px_rgba(28,25,23,0.06)]"
    >
      <div className="flex justify-between items-center h-16 px-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg ${
                isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              <Icon
                className="w-[21px] h-[21px] mb-0.5"
                strokeWidth={isActive ? 2.2 : 1.65}
              />
              <span className="text-[10px] font-bold tracking-[0.08em] uppercase whitespace-nowrap">
                {tab.label}
              </span>
              {tab.id === 'orders' && activeOrderCount > 0 && (
                <span className="absolute top-1 right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-primary text-on-primary text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {activeOrderCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
