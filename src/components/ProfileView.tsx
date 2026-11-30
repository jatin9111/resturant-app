import { FormEvent, useEffect, useState } from 'react';
import { Check, Clock, MapPin, Pencil, Percent, RotateCcw, ShieldCheck, Utensils, X } from 'lucide-react';
import { ASSET_IMAGES } from '../data/initialData';
import { RestaurantProfile } from '../types';
import { formatInr } from '../utils/format';

interface ProfileViewProps {
  profile: RestaurantProfile;
  onUpdateProfile: (next: RestaurantProfile) => void;
  onResetWorkspace: () => void;
}

export function ProfileView({
  profile,
  onUpdateProfile,
  onResetWorkspace,
}: ProfileViewProps) {
  const [isEditingIdentity, setIsEditingIdentity] = useState(false);
  const [isEditingConfig, setIsEditingConfig] = useState(false);

  const [restaurantName, setRestaurantName] = useState(profile.restaurantName);
  const [ownerName, setOwnerName] = useState(profile.ownerName);
  const [ownerRole, setOwnerRole] = useState(profile.ownerRole);
  const [city, setCity] = useState(profile.city);

  const [serviceWindow, setServiceWindow] = useState(profile.serviceWindow);
  const [gstRatePercent, setGstRatePercent] = useState(String(profile.gstRatePercent));
  const [serviceChargePercent, setServiceChargePercent] = useState(
    String(profile.serviceChargePercent)
  );
  const [tastingMenuPriceInr, setTastingMenuPriceInr] = useState(
    String(profile.tastingMenuPriceInr)
  );

  const [savedSection, setSavedSection] = useState<'identity' | 'config' | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setRestaurantName(profile.restaurantName);
    setOwnerName(profile.ownerName);
    setOwnerRole(profile.ownerRole);
    setCity(profile.city);
    setServiceWindow(profile.serviceWindow);
    setGstRatePercent(String(profile.gstRatePercent));
    setServiceChargePercent(String(profile.serviceChargePercent));
    setTastingMenuPriceInr(String(profile.tastingMenuPriceInr));
  }, [profile]);

  const showSaved = (section: 'identity' | 'config') => {
    setSavedSection(section);
    setTimeout(() => {
      setSavedSection((current) => (current === section ? null : current));
    }, 2400);
  };

  const handleSaveIdentity = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      restaurantName: restaurantName.trim() || profile.restaurantName,
      ownerName: ownerName.trim() || profile.ownerName,
      ownerRole: ownerRole.trim() || profile.ownerRole,
      city: city.trim() || profile.city,
    });
    setIsEditingIdentity(false);
    showSaved('identity');
  };

  const handleCancelIdentity = () => {
    setRestaurantName(profile.restaurantName);
    setOwnerName(profile.ownerName);
    setOwnerRole(profile.ownerRole);
    setCity(profile.city);
    setIsEditingIdentity(false);
  };

  const handleSaveConfig = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      serviceWindow: serviceWindow.trim() || profile.serviceWindow,
      gstRatePercent: Math.max(0, Number(gstRatePercent) || 0),
      serviceChargePercent: Math.max(0, Number(serviceChargePercent) || 0),
      tastingMenuPriceInr: Math.max(500, Number(tastingMenuPriceInr) || profile.tastingMenuPriceInr),
    });
    setIsEditingConfig(false);
    showSaved('config');
  };

  const handleCancelConfig = () => {
    setServiceWindow(profile.serviceWindow);
    setGstRatePercent(String(profile.gstRatePercent));
    setServiceChargePercent(String(profile.serviceChargePercent));
    setTastingMenuPriceInr(String(profile.tastingMenuPriceInr));
    setIsEditingConfig(false);
  };

  return (
    <div className="flex flex-col w-full pb-10 px-4 sm:px-6 pt-3 gap-6">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
          House Administration &bull; INR Ledger
        </span>
        <h1 className="font-serif text-[30px] sm:text-[36px] leading-tight font-semibold text-espresso-ink mt-0.5">
          Owner &amp; Salon Profile
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Identity Card */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 flex flex-col gap-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-outline">
              Salon Identity
            </span>
            <div className="flex items-center gap-2">
              {savedSection === 'identity' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                  <Check className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
              {!isEditingIdentity && (
                <button
                  type="button"
                  onClick={() => setIsEditingIdentity(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:text-primary transition-colors border border-outline-variant/40 text-xs font-semibold min-h-[34px] whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>
          </div>

          {isEditingIdentity ? (
            <form onSubmit={handleSaveIdentity} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                  Restaurant Name
                </label>
                <input
                  type="text"
                  required
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                  Chef-Patron / Owner Name
                </label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                  Role / Title
                </label>
                <input
                  type="text"
                  value={ownerRole}
                  onChange={(e) => setOwnerRole(e.target.value)}
                  className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                  Location / City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-outline-variant/30">
                <button
                  type="button"
                  onClick={handleCancelIdentity}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Profile</span>
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <img
                  src={ASSET_IMAGES.emblem}
                  alt={`${profile.restaurantName} Crest`}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border border-outline-variant/60 shrink-0"
                />
                <div className="min-w-0">
                  <h2 className="font-serif text-xl font-semibold text-espresso-ink truncate">
                    {profile.restaurantName}
                  </h2>
                  <p className="text-xs font-medium text-primary truncate">{profile.ownerName}</p>
                  <p className="text-xs text-on-surface-variant truncate">{profile.ownerRole}</p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-2 border-t border-outline-variant/30 text-xs text-on-surface-variant">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    Location
                  </span>
                  <span className="font-medium text-espresso-ink text-right">{profile.city}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-primary shrink-0" />
                    Tasting Rate
                  </span>
                  <span className="font-medium text-espresso-ink tabular-nums">
                    {formatInr(profile.tastingMenuPriceInr)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
                    Order Desk
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProfile({
                        ...profile,
                        acceptingOrders: !profile.acceptingOrders,
                      })
                    }
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                      profile.acceptingOrders
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-error-container text-on-error-container border-error/30'
                    }`}
                  >
                    {profile.acceptingOrders ? 'Accepting Orders' : 'Paused'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Service & Billing Configuration Card */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 flex flex-col gap-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-medium text-espresso-ink">
              Service &amp; Billing Configuration
            </h2>
            <div className="flex items-center gap-2">
              {savedSection === 'config' && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                  <Check className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
              {!isEditingConfig && (
                <button
                  type="button"
                  onClick={() => setIsEditingConfig(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:text-primary transition-colors border border-outline-variant/40 text-xs font-semibold min-h-[34px] whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              )}
            </div>
          </div>

          {isEditingConfig ? (
            <form onSubmit={handleSaveConfig} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                    Dinner Service Hours
                  </label>
                  <input
                    type="text"
                    value={serviceWindow}
                    onChange={(e) => setServiceWindow(e.target.value)}
                    className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                    7-Course Tasting Menu Rate (INR ₹)
                  </label>
                  <input
                    type="number"
                    min={500}
                    step={50}
                    value={tastingMenuPriceInr}
                    onChange={(e) => setTastingMenuPriceInr(e.target.value)}
                    className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                    GST (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={28}
                    value={gstRatePercent}
                    onChange={(e) => setGstRatePercent(e.target.value)}
                    className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-espresso-ink">
                    Hospitality Charge (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={serviceChargePercent}
                    onChange={(e) => setServiceChargePercent(e.target.value)}
                    className="bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm tabular-nums focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-outline-variant/30">
                <button
                  type="button"
                  onClick={handleCancelConfig}
                  className="px-4 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/35 flex flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-outline">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  Dinner Service Hours
                </span>
                <span className="text-sm font-medium text-espresso-ink tabular-nums">
                  {profile.serviceWindow}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/35 flex flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-outline">
                  <Utensils className="w-3.5 h-3.5 text-primary" />
                  7-Course Tasting Rate
                </span>
                <span className="text-sm font-medium text-espresso-ink tabular-nums">
                  {formatInr(profile.tastingMenuPriceInr)}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/35 flex flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-outline">
                  <Percent className="w-3.5 h-3.5 text-primary" />
                  GST Rate
                </span>
                <span className="text-sm font-medium text-espresso-ink tabular-nums">
                  {profile.gstRatePercent}%
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/35 flex flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-outline">
                  <Percent className="w-3.5 h-3.5 text-primary" />
                  Hospitality Charge
                </span>
                <span className="text-sm font-medium text-espresso-ink tabular-nums">
                  {profile.serviceChargePercent}%
                </span>
              </div>
            </div>
          )}

          {/* Workspace Reset Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline-variant/30">
            <span className="text-xs text-on-surface-variant">
              Reset menu, reservations, and service settings to seeded defaults.
            </span>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetWorkspace();
                    setConfirmReset(false);
                    setIsEditingIdentity(false);
                    setIsEditingConfig(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-error text-on-primary text-xs font-semibold"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/40 text-xs font-medium"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-xs font-medium text-on-surface-variant hover:text-espresso-ink transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Default Menu</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
