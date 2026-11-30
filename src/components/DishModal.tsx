import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { ImagePlus, Sparkles, Sprout, X } from 'lucide-react';
import { ASSET_IMAGES, COURSE_CATEGORIES } from '../data/initialData';
import { CourseCategory, DietaryClass, Dish, DishStatus } from '../types';
import { DietaryMark } from './DietaryMark';

interface DishModalProps {
  isOpen: boolean;
  editingDish: Dish | null;
  onClose: () => void;
  onSave: (dishData: Omit<Dish, 'id' | 'ordersTonight'>, status: DishStatus, existingId?: string) => void;
}

const PRESET_PHOTOS = [
  { label: 'Lobster', url: ASSET_IMAGES.tandooriMalaiLobster },
  { label: 'Kofta', url: ASSET_IMAGES.truffleMalaiKofta },
  { label: 'Nihari', url: ASSET_IMAGES.awadhiNalliNihari },
  { label: 'Mille-Feuille', url: ASSET_IMAGES.zafraniMilleFeuille },
];

export function DishModal({ isOpen, editingDish, onClose, onSave }: DishModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CourseCategory>('Plats Principaux (Mains)');
  const [priceInr, setPriceInr] = useState('1450');
  const [dietary, setDietary] = useState<DietaryClass>('Non-Veg');
  const [jainFriendly, setJainFriendly] = useState(false);
  const [chefRecommended, setChefRecommended] = useState(true);
  const [description, setDescription] = useState('');
  const [sommelierPairing, setSommelierPairing] = useState('');
  const [allergens, setAllergens] = useState('');
  const [highlightNote, setHighlightNote] = useState('');
  const [imageUrl, setImageUrl] = useState<string>(ASSET_IMAGES.tandooriMalaiLobster);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFormError('');
    if (editingDish) {
      setName(editingDish.name);
      setCategory(editingDish.category);
      setPriceInr(String(editingDish.priceInr));
      setDietary(editingDish.dietary);
      setJainFriendly(editingDish.jainFriendly);
      setChefRecommended(editingDish.chefRecommended);
      setDescription(editingDish.description);
      setSommelierPairing(editingDish.sommelierPairing);
      setAllergens(editingDish.allergens);
      setHighlightNote(editingDish.highlightNote);
      setImageUrl(editingDish.imageUrl || ASSET_IMAGES.tandooriMalaiLobster);
    } else {
      setName('Tandoori Malai Lobster');
      setCategory('Plats Principaux (Mains)');
      setPriceInr('1450');
      setDietary('Non-Veg');
      setJainFriendly(false);
      setChefRecommended(true);
      setDescription(
        'Char-grilled Bay of Bengal rock lobster marinated in clotted cream, green cardamom, saffron glaze and tempered stone-ground mustard.'
      );
      setSommelierPairing('2020 Louis Jadot Meursault');
      setAllergens('Shellfish, Dairy, Mustard');
      setHighlightNote('Chef Recommended');
      setImageUrl(ASSET_IMAGES.tandooriMalaiLobster);
    }
  }, [isOpen, editingDish]);

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const buildPayload = (): Omit<Dish, 'id' | 'ordersTonight'> | null => {
    const trimmedName = name.trim();
    const numericPrice = Number(priceInr);
    if (!trimmedName) {
      setFormError('Please enter a dish name.');
      return null;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError('Please enter a valid price in INR.');
      return null;
    }

    const subtitleFromCategory =
      category === 'Starters & Chaat'
        ? 'Starter'
        : category === 'Plats Principaux (Mains)'
        ? 'Mains'
        : category === 'Dum & Biryani'
        ? 'Dum'
        : category === 'Artisanal Desserts'
        ? 'Dessert'
        : 'Reserve';

    return {
      name: trimmedName,
      subtitleTag: subtitleFromCategory,
      category,
      priceInr: Math.round(numericPrice),
      dietary,
      jainFriendly: dietary === 'Pure Veg' ? jainFriendly : false,
      chefRecommended,
      description: description.trim() || 'Seasonal chef creation crafted for evening service.',
      sommelierPairing: sommelierPairing.trim(),
      allergens: allergens.trim(),
      highlightNote:
        highlightNote.trim() || (chefRecommended ? 'Chef Recommended' : subtitleFromCategory),
      imageUrl,
      status: editingDish?.status ?? 'available',
    };
  };

  const handleSubmit = (status: DishStatus, e?: FormEvent) => {
    if (e) e.preventDefault();
    const payload = buildPayload();
    if (!payload) return;
    onSave(payload, status, editingDish?.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
      onClick={onClose}
    >
      <form
        onSubmit={(e) => handleSubmit('available', e)}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-surface-container-lowest border border-outline-variant/50 rounded-t-2xl sm:rounded-2xl p-5 flex flex-col gap-4 max-h-[88vh] overflow-y-auto shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-outline-variant/30">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">
              Live Catalog Management
            </span>
            <h3
              id="dish-modal-title"
              className="font-serif text-[20px] font-medium text-espresso-ink"
            >
              {editingDish ? 'Edit Culinary Creation' : 'Add Culinary Creation'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-surface-container-low border border-outline-variant/40 flex items-center justify-center text-on-surface-variant hover:text-espresso-ink transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {formError && (
          <div className="px-3.5 py-2.5 rounded-xl bg-error-container text-on-error-container text-xs font-medium">
            {formError}
          </div>
        )}

        {/* Dish Name */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="dish-name-input"
            className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
          >
            Dish Name
          </label>
          <input
            id="dish-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tandoori Malai Lobster or Dum Pukht Biryani"
            className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
          />
        </div>

        {/* Category & Price */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="dish-category-select"
              className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
            >
              Course Category
            </label>
            <select
              id="dish-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value as CourseCategory)}
              className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
            >
              {COURSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="dish-price-input"
              className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
            >
              Price (INR ₹)
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 font-serif text-base text-secondary">₹</span>
              <input
                id="dish-price-input"
                type="number"
                min={1}
                step={10}
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
                placeholder="1450"
                className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl pl-8 pr-3 py-2.5 text-sm text-on-surface tabular-nums focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        </div>

        {/* Dietary Classification */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-espresso-ink uppercase tracking-wider">
            Dietary Classification
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDietary('Pure Veg')}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs text-left transition-colors ${
                dietary === 'Pure Veg'
                  ? 'border-primary/40 bg-primary/10 text-primary font-semibold'
                  : 'border-outline-variant/40 bg-surface-container-low text-on-surface-variant hover:text-espresso-ink'
              }`}
            >
              <DietaryMark dietary="Pure Veg" />
              <span>Pure Vegetarian</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDietary('Non-Veg');
                setJainFriendly(false);
              }}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs text-left transition-colors ${
                dietary === 'Non-Veg'
                  ? 'border-primary/40 bg-primary/10 text-primary font-semibold'
                  : 'border-outline-variant/40 bg-surface-container-low text-on-surface-variant hover:text-espresso-ink'
              }`}
            >
              <DietaryMark dietary="Non-Veg" />
              <span>Non-Vegetarian</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              disabled={dietary === 'Non-Veg'}
              onClick={() => setJainFriendly((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-colors ${
                dietary === 'Non-Veg'
                  ? 'opacity-40 cursor-not-allowed bg-surface-container-low border-outline-variant/30 text-outline'
                  : jainFriendly
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40'
              }`}
            >
              <Sprout className="w-3.5 h-3.5" />
              <span>Jain Friendly</span>
            </button>

            <button
              type="button"
              onClick={() => setChefRecommended((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-semibold transition-colors ${
                chefRecommended
                  ? 'bg-secondary-container/45 text-on-secondary-container border-secondary/30'
                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Chef Recommends</span>
            </button>
          </div>
        </div>

        {/* Chef's Description */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="dish-desc-input"
            className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
          >
            Chef&apos;s Description
          </label>
          <textarea
            id="dish-desc-input"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe terroir, smoking techniques, spices, allergens..."
            className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl p-3 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary resize-none"
          />
        </div>

        {/* Sommelier Pairing */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="dish-pairing-input"
            className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
          >
            Sommelier Pairing Suggestion
          </label>
          <input
            id="dish-pairing-input"
            type="text"
            value={sommelierPairing}
            onChange={(e) => setSommelierPairing(e.target.value)}
            placeholder="e.g. 2021 Chablis Grand Cru"
            className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
          />
        </div>

        {/* Allergens & Highlight */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="dish-allergens-input"
              className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
            >
              Allergens
            </label>
            <input
              id="dish-allergens-input"
              type="text"
              value={allergens}
              onChange={(e) => setAllergens(e.target.value)}
              placeholder="e.g. Tree Nuts, Dairy"
              className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="dish-highlight-input"
              className="text-xs font-semibold text-espresso-ink uppercase tracking-wider"
            >
              Editorial Note
            </label>
            <input
              id="dish-highlight-input"
              type="text"
              value={highlightNote}
              onChange={(e) => setHighlightNote(e.target.value)}
              placeholder="e.g. 16-Hour Braise"
              className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-3.5 py-2 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Dish Photo Upload & Presets */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-espresso-ink uppercase tracking-wider">
            Dish Photo
          </span>
          <label className="flex items-center gap-3 p-3 border-2 border-dashed border-outline-variant/50 rounded-xl bg-surface-container-low/60 hover:bg-surface-container-low transition-colors cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Dish preview"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-lg object-cover border border-outline-variant/40 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary shrink-0">
                <ImagePlus className="w-5 h-5" />
              </div>
            )}
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] font-medium text-espresso-ink">
                Upload high-resolution plate photography
              </span>
              <span className="text-[11px] text-on-surface-variant">
                JPG, PNG or WEBP up to 10MB
              </span>
            </div>
          </label>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
            <span className="text-[11px] text-outline whitespace-nowrap">Or select plate:</span>
            {PRESET_PHOTOS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setImageUrl(preset.url)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium whitespace-nowrap transition-colors ${
                  imageUrl === preset.url
                    ? 'bg-primary/10 text-primary border-primary/40 font-semibold'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:text-espresso-ink'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => handleSubmit('draft')}
            className="flex-1 py-3 rounded-xl bg-surface-container-high text-on-surface text-xs uppercase tracking-wider font-semibold border border-outline-variant/40 hover:bg-surface-container transition-all active:scale-[0.98]"
          >
            Save Draft
          </button>
          <button
            type="submit"
            className="flex-1 py-3 rounded-xl bg-primary text-on-primary text-xs uppercase tracking-wider font-semibold shadow-[0_4px_20px_rgba(120,86,0,0.2)] hover:bg-primary-container transition-all active:scale-[0.98]"
          >
            {editingDish ? 'Update & Publish' : 'Publish to Menu'}
          </button>
        </div>
      </form>
    </div>
  );
}
