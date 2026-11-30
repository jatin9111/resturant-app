import { FormEvent, useMemo, useState } from 'react';
import { BellRing, CheckCircle2, ChefHat, Clock, Plus, X } from 'lucide-react';
import { Dish, KitchenOrder, OrderLineItem, OrderStatus } from '../types';
import { formatInr } from '../utils/format';

interface OrdersViewProps {
  orders: KitchenOrder[];
  dishes: Dish[];
  gstRatePercent: number;
  serviceChargePercent: number;
  onAdvanceOrderStatus: (id: string, nextStatus: OrderStatus) => void;
  onCreateOrder: (order: Omit<KitchenOrder, 'id' | 'ticketNumber' | 'placedAt'>) => void;
}

type OrderFilter = 'All' | OrderStatus;

export function OrdersView({
  orders,
  dishes,
  gstRatePercent,
  serviceChargePercent,
  onAdvanceOrderStatus,
  onCreateOrder,
}: OrdersViewProps) {
  const [filter, setFilter] = useState<OrderFilter>('All');
  const [showNewTicket, setShowNewTicket] = useState(false);

  const availableDishes = useMemo(
    () => dishes.filter((d) => d.status === 'available'),
    [dishes]
  );

  const [tableCode, setTableCode] = useState('T-03');
  const [guestName, setGuestName] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({});

  const filteredOrders = useMemo(() => {
    if (filter === 'All') return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  const adjustQty = (dishId: string, delta: number) => {
    setSelectedQuantities((prev) => {
      const next = Math.max(0, (prev[dishId] || 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[dishId];
        return copy;
      }
      return { ...prev, [dishId]: next };
    });
  };

  const handleSubmitTicket = (e: FormEvent) => {
    e.preventDefault();
    const items: OrderLineItem[] = availableDishes
      .filter((d) => (selectedQuantities[d.id] || 0) > 0)
      .map((d) => ({
        dishId: d.id,
        name: d.name,
        quantity: selectedQuantities[d.id],
        unitPriceInr: d.priceInr,
      }));

    if (items.length === 0) return;

    onCreateOrder({
      tableCode: tableCode.trim() || 'T-03',
      guestName: guestName.trim() || 'Dining Guest',
      courseStage: 'Course 1 · Fired',
      items,
      notes: notes.trim() || undefined,
      status: 'Preparing',
    });

    setSelectedQuantities({});
    setGuestName('');
    setNotes('');
    setShowNewTicket(false);
  };

  return (
    <div className="flex flex-col w-full pb-10 px-4 sm:px-6 pt-3 gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
            Kitchen Pass &bull; Live Tickets (KOT)
          </span>
          <h1 className="font-serif text-[30px] sm:text-[36px] leading-tight font-semibold text-espresso-ink mt-0.5">
            Active Service Orders
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
            Monitor course pacing, fire mains to the pass, and review table totals in INR (₹).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewTicket((v) => !v)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold tracking-wide hover:bg-primary-container transition-colors shadow-[0_4px_14px_rgba(120,86,0,0.18)] whitespace-nowrap shrink-0"
        >
          {showNewTicket ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showNewTicket ? 'Cancel Ticket' : 'Fire Table Order'}</span>
        </button>
      </div>

      {/* Create Order Drawer */}
      {showNewTicket && (
        <form
          onSubmit={handleSubmitTicket}
          className="p-4 sm:p-5 rounded-xl bg-surface-container-lowest border border-primary/35 shadow-sm flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                Table Code
              </label>
              <input
                type="text"
                value={tableCode}
                onChange={(e) => setTableCode(e.target.value)}
                placeholder="T-03"
                className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                Guest / Party Name
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g. Mehta Table"
                className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                Kitchen Instructions
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Allergies or pacing notes"
                className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
              Select Available Dishes
            </span>
            {availableDishes.length === 0 ? (
              <p className="text-xs text-error">
                All dishes are currently marked 86&apos;d or Draft. Restore a dish on the Menu tab to fire an order.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableDishes.map((dish) => {
                  const qty = selectedQuantities[dish.id] || 0;
                  return (
                    <div
                      key={dish.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-espresso-ink truncate">
                          {dish.name}
                        </p>
                        <p className="text-[11px] text-primary tabular-nums">
                          {formatInr(dish.priceInr)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => adjustQty(dish.id, -1)}
                          className="w-7 h-7 rounded-lg bg-surface-container-lowest border border-outline-variant/50 text-sm font-semibold hover:border-primary"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-xs font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustQty(dish.id, 1)}
                          className="w-7 h-7 rounded-lg bg-surface-container-lowest border border-outline-variant/50 text-sm font-semibold hover:border-primary"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={Object.keys(selectedQuantities).length === 0}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container disabled:opacity-40 transition-colors"
            >
              Send Ticket to Kitchen
            </button>
          </div>
        </form>
      )}

      {/* Status Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        {(['All', 'Preparing', 'Ready to Pass', 'Served'] as OrderFilter[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              filter === tab
                ? 'bg-primary/10 text-primary border-primary/30'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:text-espresso-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tickets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredOrders.map((order) => {
          const subtotal = order.items.reduce(
            (sum, item) => sum + item.quantity * item.unitPriceInr,
            0
          );
          const taxesAndService = Math.round(
            subtotal * ((gstRatePercent + serviceChargePercent) / 100)
          );
          const grandTotal = subtotal + taxesAndService;

          return (
            <div
              key={order.id}
              className="p-4 sm:p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-secondary font-semibold tabular-nums">
                    <span>{order.ticketNumber}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>Table {order.tableCode}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span className="inline-flex items-center gap-1 text-outline font-normal">
                      <Clock className="w-3 h-3" />
                      {order.placedAt}
                    </span>
                  </div>
                  <h2 className="font-serif text-lg font-medium text-espresso-ink mt-0.5">
                    {order.guestName}
                  </h2>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border whitespace-nowrap ${
                    order.status === 'Ready to Pass'
                      ? 'bg-secondary-container/55 text-on-secondary-container border-secondary/35'
                      : order.status === 'Preparing'
                      ? 'bg-amber-50 text-amber-900 border-amber-200'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <div className="divide-y divide-outline-variant/25 border-y border-outline-variant/25 py-1">
                {order.items.map((item) => (
                  <div
                    key={`${order.id}-${item.dishId}`}
                    className="py-1.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-espresso-ink">
                      <strong className="font-semibold tabular-nums mr-1.5">
                        {item.quantity}x
                      </strong>
                      {item.name}
                    </span>
                    <span className="text-on-surface-variant tabular-nums shrink-0">
                      {formatInr(item.quantity * item.unitPriceInr)}
                    </span>
                  </div>
                ))}
              </div>

              {order.notes && (
                <div className="px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/30 text-xs text-on-surface-variant">
                  <strong className="text-espresso-ink font-medium">Pass Note:</strong>{' '}
                  {order.notes}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="flex flex-col">
                  <span className="text-[11px] text-outline tabular-nums">
                    Subtotal {formatInr(subtotal)} + Taxes &amp; Service {formatInr(taxesAndService)}
                  </span>
                  <span className="font-serif text-lg font-semibold text-primary tabular-nums">
                    {formatInr(grandTotal)}
                  </span>
                </div>

                {order.status === 'Preparing' && (
                  <button
                    type="button"
                    onClick={() => onAdvanceOrderStatus(order.id, 'Ready to Pass')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-secondary-container/50 border border-secondary/35 text-on-secondary-container text-xs font-semibold hover:bg-secondary-container transition-colors"
                  >
                    <ChefHat className="w-4 h-4" />
                    <span>Mark Ready</span>
                  </button>
                )}

                {order.status === 'Ready to Pass' && (
                  <button
                    type="button"
                    onClick={() => onAdvanceOrderStatus(order.id, 'Served')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors"
                  >
                    <BellRing className="w-4 h-4" />
                    <span>Serve Table</span>
                  </button>
                )}

                {order.status === 'Served' && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Delivered</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
