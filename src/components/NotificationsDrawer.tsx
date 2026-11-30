import { Bell, CheckCheck, Sparkles, Utensils, Wine, X } from 'lucide-react';
import { NotificationItem } from '../types';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onDismissNotification: (id: string) => void;
}

export function NotificationsDrawer({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
  onDismissNotification,
}: NotificationsDrawerProps) {
  if (!isOpen) return null;

  const getCategoryIcon = (category: NotificationItem['category']) => {
    if (category === 'cellar') return <Wine className="w-4 h-4 text-tertiary" />;
    if (category === 'kitchen') return <Utensils className="w-4 h-4 text-primary" />;
    return <Sparkles className="w-4 h-4 text-secondary" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/35 backdrop-blur-sm flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Service Notifications"
    >
      <div
        className="w-full max-w-md bg-surface-container-lowest h-full shadow-2xl border-l border-outline-variant/50 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-outline-variant/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-warm-linen flex items-center justify-center text-primary">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-medium text-espresso-ink">
                Service Dispatch
              </h2>
              <p className="text-xs text-on-surface-variant">
                Kitchen, sommelier cellar &amp; dining room alerts
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant/40 flex items-center justify-center text-on-surface-variant hover:text-espresso-ink transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 bg-surface-container-low/70 border-b border-outline-variant/30 flex items-center justify-between">
          <span className="text-xs font-medium text-on-surface-variant tabular-nums">
            {notifications.filter((n) => n.unread).length} unread alerts
          </span>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-container transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark all read</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-outline-variant/30">
          {notifications.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-serif text-base text-espresso-ink">
                All quiet on the pass
              </p>
              <p className="text-xs text-on-surface-variant mt-1">
                New kitchen, cellar, and host stand alerts will appear here.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                className={`px-5 py-4 flex items-start gap-3 transition-colors ${
                  item.unread ? 'bg-warm-linen/45' : 'bg-surface-container-lowest'
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center justify-center shrink-0 mt-0.5">
                  {getCategoryIcon(item.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-espresso-ink truncate">
                      {item.title}
                    </p>
                    <span className="text-[11px] text-outline whitespace-nowrap tabular-nums">
                      {item.timeAgo}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDismissNotification(item.id)}
                  aria-label={`Dismiss ${item.title}`}
                  className="p-1.5 rounded-lg text-outline hover:text-espresso-ink hover:bg-surface-container transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
