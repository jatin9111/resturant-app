import { FormEvent, useMemo, useState } from 'react';
import { CalendarCheck, Check, Clock, Pencil, Phone, Plus, Users, X } from 'lucide-react';
import { Reservation, ReservationStatus } from '../types';

interface ReservationsViewProps {
  reservations: Reservation[];
  onUpdateStatus: (id: string, status: ReservationStatus) => void;
  onAddReservation: (reservation: Omit<Reservation, 'id'>) => void;
  onEditReservation: (id: string, reservation: Omit<Reservation, 'id'>) => void;
}

type SeatingFilter = 'All' | 'Early Seating' | 'Prime Seating' | 'Late Seating';

function computeSeatingWindow(timeSlot: string): Reservation['seatingWindow'] {
  const hour = Number(timeSlot.split(':')[0] || '20');
  if (hour < 20) return 'Early Seating';
  if (hour < 21) return 'Prime Seating';
  return 'Late Seating';
}

export function ReservationsView({
  reservations,
  onUpdateStatus,
  onAddReservation,
  onEditReservation,
}: ReservationsViewProps) {
  const [seatingFilter, setSeatingFilter] = useState<SeatingFilter>('All');
  const [showAddForm, setShowAddForm] = useState(false);

  const [guestName, setGuestName] = useState('');
  const [partySize, setPartySize] = useState('2');
  const [timeSlot, setTimeSlot] = useState('20:30');
  const [tableCode, setTableCode] = useState('T-08 · Salon');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [occasion, setOccasion] = useState('');
  const [phone, setPhone] = useState('');

  // Edit modal state
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [editGuestName, setEditGuestName] = useState('');
  const [editPartySize, setEditPartySize] = useState('2');
  const [editTimeSlot, setEditTimeSlot] = useState('20:30');
  const [editTableCode, setEditTableCode] = useState('');
  const [editDietaryNotes, setEditDietaryNotes] = useState('');
  const [editOccasion, setEditOccasion] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editStatus, setEditStatus] = useState<ReservationStatus>('Confirmed');

  const filtered = useMemo(() => {
    if (seatingFilter === 'All') return reservations;
    return reservations.filter((r) => r.seatingWindow === seatingFilter);
  }, [reservations, seatingFilter]);

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    onAddReservation({
      guestName: guestName.trim(),
      partySize: Math.max(1, Number(partySize) || 2),
      timeSlot,
      seatingWindow: computeSeatingWindow(timeSlot),
      tableCode: tableCode.trim() || 'T-08 · Salon',
      dietaryNotes: dietaryNotes.trim() || 'Standard tasting menu',
      occasion: occasion.trim() || undefined,
      status: 'Confirmed',
      phone: phone.trim() || '+91 98200 00000',
    });

    setGuestName('');
    setDietaryNotes('');
    setOccasion('');
    setPhone('');
    setShowAddForm(false);
  };

  const openEditModal = (res: Reservation) => {
    setEditingReservation(res);
    setEditGuestName(res.guestName);
    setEditPartySize(String(res.partySize));
    setEditTimeSlot(res.timeSlot);
    setEditTableCode(res.tableCode);
    setEditDietaryNotes(res.dietaryNotes);
    setEditOccasion(res.occasion ?? '');
    setEditPhone(res.phone);
    setEditStatus(res.status);
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingReservation || !editGuestName.trim()) return;

    onEditReservation(editingReservation.id, {
      guestName: editGuestName.trim(),
      partySize: Math.max(1, Number(editPartySize) || 2),
      timeSlot: editTimeSlot,
      seatingWindow: computeSeatingWindow(editTimeSlot),
      tableCode: editTableCode.trim() || editingReservation.tableCode,
      dietaryNotes: editDietaryNotes.trim() || 'Standard tasting menu',
      occasion: editOccasion.trim() || undefined,
      status: editStatus,
      phone: editPhone.trim() || editingReservation.phone,
    });
    setEditingReservation(null);
  };

  const totalSeated = reservations
    .filter((r) => r.status === 'Seated')
    .reduce((s, r) => s + r.partySize, 0);
  const totalConfirmed = reservations
    .filter((r) => r.status === 'Confirmed')
    .reduce((s, r) => s + r.partySize, 0);

  return (
    <div className="flex flex-col w-full pb-10 px-4 sm:px-6 pt-3 gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
            Host Stand &bull; Floor Ledger
          </span>
          <h1 className="font-serif text-[30px] sm:text-[36px] leading-tight font-semibold text-espresso-ink mt-0.5">
            Dining Room Reservations
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-variant mt-1 tabular-nums">
            {totalSeated} guests currently seated &bull; {totalConfirmed} confirmed covers arriving
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold tracking-wide hover:bg-primary-container transition-colors shadow-[0_4px_14px_rgba(120,86,0,0.18)] whitespace-nowrap shrink-0"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAddForm ? 'Close Form' : 'New Reservation'}</span>
        </button>
      </div>

      {/* Add Reservation Inline Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="p-4 sm:p-5 rounded-xl bg-surface-container-lowest border border-primary/35 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
              Guest Name
            </label>
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="e.g. Siddharth Kapoor"
              className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
              Covers &amp; Time
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                max={16}
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
                className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-primary"
              />
              <input
                type="time"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
              Table Assignment
            </label>
            <input
              type="text"
              value={tableCode}
              onChange={(e) => setTableCode(e.target.value)}
              placeholder="T-08 · Salon"
              className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
              Dietary / Tasting Notes
            </label>
            <input
              type="text"
              value={dietaryNotes}
              onChange={(e) => setDietaryNotes(e.target.value)}
              placeholder="e.g. 1 Jain Friendly, Nut allergy"
              className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
              Occasion
            </label>
            <input
              type="text"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              placeholder="e.g. Anniversary Tasting"
              className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
              Phone
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98200 12345"
              className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex justify-end pt-1">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      )}

      {/* Seating Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        {(['All', 'Early Seating', 'Prime Seating', 'Late Seating'] as SeatingFilter[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setSeatingFilter(tab)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              seatingFilter === tab
                ? 'bg-primary/10 text-primary border-primary/30'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:text-espresso-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Reservations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((res) => (
          <div
            key={res.id}
            className="p-4 sm:p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 flex flex-col gap-3 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-secondary font-medium">
                  <span>{res.tableCode}</span>
                  {res.occasion && (
                    <>
                      <span aria-hidden="true">&middot;</span>
                      <span>{res.occasion}</span>
                    </>
                  )}
                </div>
                <h2 className="font-serif text-lg font-medium text-espresso-ink mt-0.5">
                  {res.guestName}
                </h2>
              </div>

              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border whitespace-nowrap ${
                  res.status === 'Seated'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : res.status === 'Confirmed'
                    ? 'bg-secondary-container/45 text-on-secondary-container border-secondary/30'
                    : res.status === 'Completed'
                    ? 'bg-surface-container-high text-on-surface-variant border-outline-variant'
                    : 'bg-error-container text-on-error-container border-error/30'
                }`}
              >
                {res.status}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-primary" />
                {res.timeSlot} ({res.seatingWindow})
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Users className="w-3.5 h-3.5 text-primary" />
                {res.partySize} Covers
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-outline" />
                {res.phone}
              </span>
            </div>

            <div className="px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/30 text-xs text-on-surface-variant">
              <strong className="text-espresso-ink font-medium">Dietary Notes:</strong>{' '}
              {res.dietaryNotes}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/30">
              <button
                type="button"
                onClick={() => openEditModal(res)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:text-primary transition-colors border border-outline-variant/40 text-xs font-semibold min-h-[36px] whitespace-nowrap"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>

              <div className="flex items-center gap-2">
                {res.status === 'Confirmed' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(res.id, 'Cancelled')}
                      className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/40 text-xs font-medium text-error hover:bg-error-container/25 transition-colors min-h-[36px]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(res.id, 'Seated')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors min-h-[36px]"
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      <span>Seat Party</span>
                    </button>
                  </>
                )}

                {res.status === 'Seated' && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(res.id, 'Completed')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-secondary-container/45 border border-secondary/30 text-on-secondary-container text-xs font-semibold hover:bg-secondary-container transition-colors min-h-[36px]"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Complete Table</span>
                  </button>
                )}

                {(res.status === 'Completed' || res.status === 'Cancelled') && (
                  <button
                    type="button"
                    onClick={() => onUpdateStatus(res.id, 'Confirmed')}
                    className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/40 text-xs font-medium text-on-surface-variant hover:text-espresso-ink transition-colors min-h-[36px]"
                  >
                    Restore Booking
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Reservation Modal */}
      {editingReservation && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-reservation-title"
          onClick={() => setEditingReservation(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-surface-container-lowest border border-outline-variant/50 rounded-t-2xl sm:rounded-2xl p-5 flex flex-col gap-4 max-h-[88vh] overflow-y-auto shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-outline-variant/30">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">
                  Host Stand &bull; Floor Ledger
                </span>
                <h3
                  id="edit-reservation-title"
                  className="font-serif text-[20px] font-medium text-espresso-ink"
                >
                  Edit Reservation
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingReservation(null)}
                aria-label="Close edit reservation modal"
                className="w-9 h-9 rounded-full bg-surface-container-low border border-outline-variant/40 flex items-center justify-center text-on-surface-variant hover:text-espresso-ink transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-res-guest"
                className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
              >
                Guest Name
              </label>
              <input
                id="edit-res-guest"
                type="text"
                required
                value={editGuestName}
                onChange={(e) => setEditGuestName(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-res-covers"
                  className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
                >
                  Party Size (Covers)
                </label>
                <input
                  id="edit-res-covers"
                  type="number"
                  min={1}
                  max={20}
                  value={editPartySize}
                  onChange={(e) => setEditPartySize(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-res-time"
                  className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
                >
                  Time Slot
                </label>
                <input
                  id="edit-res-time"
                  type="time"
                  value={editTimeSlot}
                  onChange={(e) => setEditTimeSlot(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-res-table"
                  className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
                >
                  Table Assignment
                </label>
                <input
                  id="edit-res-table"
                  type="text"
                  value={editTableCode}
                  onChange={(e) => setEditTableCode(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-res-status"
                  className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
                >
                  Status
                </label>
                <select
                  id="edit-res-status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ReservationStatus)}
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Seated">Seated</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-res-phone"
                  className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
                >
                  Phone
                </label>
                <input
                  id="edit-res-phone"
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="edit-res-occasion"
                  className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
                >
                  Occasion
                </label>
                <input
                  id="edit-res-occasion"
                  type="text"
                  value={editOccasion}
                  onChange={(e) => setEditOccasion(e.target.value)}
                  placeholder="Optional"
                  className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-res-dietary"
                className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
              >
                Dietary &amp; Tasting Notes
              </label>
              <textarea
                id="edit-res-dietary"
                rows={2}
                value={editDietaryNotes}
                onChange={(e) => setEditDietaryNotes(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl p-3 text-sm text-on-surface focus:outline-none focus:border-primary resize-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingReservation(null)}
                className="flex-1 py-3 rounded-xl bg-surface-container-high text-on-surface text-xs uppercase tracking-wider font-semibold border border-outline-variant/40 hover:bg-surface-container transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-primary text-on-primary text-xs uppercase tracking-wider font-semibold shadow-[0_4px_20px_rgba(120,86,0,0.2)] hover:bg-primary-container transition-all"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
