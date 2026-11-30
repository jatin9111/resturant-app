import { useMemo, useState } from 'react';
import { Mic, Plus, Search, Sparkles, Sprout, Utensils, X } from 'lucide-react';
import { COURSE_CATEGORIES } from '../data/initialData';
import { CourseCategory, Dish } from '../types';
import { DietaryMark } from './DietaryMark';
import { DishCard } from './DishCard';

interface MenuViewProps {
  dishes: Dish[];
  acceptingOrders: boolean;
  onToggleAcceptingOrders: () => void;
  onOpenAddDish: () => void;
  onEditDish: (dish: Dish) => void;
  onDeleteDish: (id: string) => void;
  onToggleDishStatus: (id: string) => void;
  onPublishDraft: (id: string) => void;
}

type CategoryFilter = 'All' | CourseCategory | 'Drafts';
type DietaryFilter = 'Pure Veg' | 'Non-Veg' | 'Jain Friendly' | 'Chef Recommends';

export function MenuView({
  dishes,
  acceptingOrders,
  onToggleAcceptingOrders,
  onOpenAddDish,
  onEditDish,
  onDeleteDish,
  onToggleDishStatus,
  onPublishDraft,
}: MenuViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [activeDietaryFilters, setActiveDietaryFilters] = useState<DietaryFilter[]>([]);
  const [voiceHintVisible, setVoiceHintVisible] = useState(false);

  const toggleDietaryFilter = (filter: DietaryFilter) => {
    setActiveDietaryFilters((prev) => {
      if (prev.includes(filter)) {
        return prev.filter((item) => item !== filter);
      }
      if (filter === 'Pure Veg') {
        return [...prev.filter((item) => item !== 'Non-Veg'), 'Pure Veg'];
      }
      if (filter === 'Non-Veg') {
        return [...prev.filter((item) => item !== 'Pure Veg' && item !== 'Jain Friendly'), 'Non-Veg'];
      }
      return [...prev, filter];
    });
  };

  const activeInServiceCount = useMemo(
    () => dishes.filter((d) => d.status === 'available').length,
    [dishes]
  );

  const draftCount = useMemo(
    () => dishes.filter((d) => d.status === 'draft').length,
    [dishes]
  );

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dishes.filter((dish) => {
      if (activeCategory === 'Drafts') {
        if (dish.status !== 'draft') return false;
      } else if (activeCategory !== 'All') {
        if (dish.category !== activeCategory) return false;
      }

      if (activeDietaryFilters.includes('Pure Veg') && dish.dietary !== 'Pure Veg') {
        return false;
      }
      if (activeDietaryFilters.includes('Non-Veg') && dish.dietary !== 'Non-Veg') {
        return false;
      }
      if (activeDietaryFilters.includes('Jain Friendly') && !dish.jainFriendly) {
        return false;
      }
      if (activeDietaryFilters.includes('Chef Recommends') && !dish.chefRecommended) {
        return false;
      }

      if (q) {
        const haystack = [
          dish.name,
          dish.description,
          dish.sommelierPairing,
          dish.category,
          dish.allergens,
          dish.highlightNote,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [dishes, activeCategory, activeDietaryFilters, searchQuery]);

  const handleVoicePrompt = () => {
    setVoiceHintVisible((prev) => !prev);
  };

  return (
    <div className="flex flex-col w-full pb-10">
      {/* Editorial Header & Search Banner */}
      <div className="px-4 sm:px-6 pt-3 pb-4">
        <div className="flex flex-col gap-1.5 mb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
              Owner Portal &bull; Live Menu Management
            </span>
            <button
              type="button"
              onClick={onToggleAcceptingOrders}
              className={`px-2.5 py-1 rounded-full border text-[10px] font-semibold tracking-wider uppercase transition-colors ${
                acceptingOrders
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-error-container text-on-error-container border-error/30 hover:opacity-90'
              }`}
            >
              {acceptingOrders ? 'Live · Accepting Orders' : 'Service Paused'}
            </button>
          </div>

          <div className="flex items-baseline justify-between gap-4 mt-0.5">
            <h1 className="font-serif text-[30px] sm:text-[36px] leading-tight font-semibold text-espresso-ink tracking-[-0.01em]">
              Carte Gastronomique
            </h1>
            <span className="text-xs font-semibold text-primary tracking-wide whitespace-nowrap shrink-0">
              INR (₹)
            </span>
          </div>

          <p className="text-xs sm:text-sm text-on-surface-variant max-w-2xl">
            Curate courses, manage live inventory, and set pairings for your seasonal dining room.
          </p>
        </div>

        {/* Search & Seasonal Revisions Toolbar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="relative flex items-center bg-surface-container-lowest border border-outline-variant/60 rounded-full px-4 py-2.5 shadow-xs focus-within:border-primary/60 transition-colors">
              <Search className="w-4 h-4 text-outline mr-2.5 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search plates, vintages, or flavor profiles..."
                aria-label="Search menu items"
                className="w-full bg-transparent text-sm text-on-surface placeholder:text-outline focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="p-1 text-outline hover:text-espresso-ink transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleVoicePrompt}
                aria-label="Quick Flavor Filter"
                className={`flex items-center justify-center p-1.5 rounded-full transition-colors ${
                  voiceHintVisible
                    ? 'text-primary bg-primary/10'
                    : 'text-outline hover:text-primary'
                }`}
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>

            {voiceHintVisible && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 px-2">
                <span className="text-[11px] text-outline">Quick search:</span>
                {['Truffle', 'Saffron', 'Lobster', 'Viognier'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setSearchQuery(term);
                      setVoiceHintVisible(false);
                    }}
                    className="px-2.5 py-1 rounded-full bg-surface-container-low border border-outline-variant/40 text-[11px] font-medium text-on-surface-variant hover:text-primary hover:border-primary/40 transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Seasonal Revisions Card */}
          <div className="lg:col-span-6 flex items-center justify-between gap-3 p-3.5 bg-gradient-to-r from-warm-linen to-surface-container-low border border-primary/30 rounded-xl shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-sm shrink-0">
                <Utensils className="w-4 h-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-serif text-[15px] font-medium text-espresso-ink truncate">
                  Seasonal Revisions
                </span>
                <span className="text-xs text-on-surface-variant tabular-nums">
                  {activeInServiceCount} {activeInServiceCount === 1 ? 'item' : 'items'} active in tonight&apos;s service
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenAddDish}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold tracking-wide hover:bg-primary-container transition-all shadow-[0_4px_16px_rgba(120,86,0,0.2)] active:scale-95 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              <span>Add Dish</span>
            </button>
          </div>
        </div>
      </div>

      {/* Course Category Filter Bar */}
      <div className="w-full overflow-x-auto no-scrollbar px-4 sm:px-6 mb-2.5">
        <div className="flex items-center gap-2 w-max py-1">
          <button
            type="button"
            onClick={() => setActiveCategory('All')}
            className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide border transition-colors whitespace-nowrap shrink-0 min-h-[38px] tabular-nums ${
              activeCategory === 'All'
                ? 'bg-primary/10 text-primary border-primary/30'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:text-espresso-ink'
            }`}
          >
            All ({dishes.length})
          </button>

          {COURSE_CATEGORIES.map((category) => {
            const count = dishes.filter((d) => d.category === category).length;
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide border transition-colors whitespace-nowrap shrink-0 min-h-[38px] tabular-nums ${
                  isActive
                    ? 'bg-primary/10 text-primary border-primary/30'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:text-espresso-ink'
                }`}
              >
                {category}
                {count > 0 ? ` (${count})` : ''}
              </button>
            );
          })}

          {draftCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveCategory('Drafts')}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wide border transition-colors whitespace-nowrap shrink-0 min-h-[38px] tabular-nums ${
                activeCategory === 'Drafts'
                  ? 'bg-primary/10 text-primary border-primary/30'
                  : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:text-espresso-ink'
              }`}
            >
              Drafts ({draftCount})
            </button>
          )}
        </div>
      </div>

      {/* Dietary & Preference Filters */}
      <div className="w-full overflow-x-auto no-scrollbar px-4 sm:px-6 mb-5">
        <div className="flex items-center gap-2 w-max py-0.5">
          <button
            type="button"
            onClick={() => toggleDietaryFilter('Pure Veg')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
              activeDietaryFilters.includes('Pure Veg')
                ? 'bg-secondary-container/50 text-on-secondary-container border-secondary/35'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:bg-surface-container'
            }`}
          >
            <DietaryMark dietary="Pure Veg" />
            <span>Pure Veg</span>
          </button>

          <button
            type="button"
            onClick={() => toggleDietaryFilter('Non-Veg')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
              activeDietaryFilters.includes('Non-Veg')
                ? 'bg-secondary-container/50 text-on-secondary-container border-secondary/35'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:bg-surface-container'
            }`}
          >
            <DietaryMark dietary="Non-Veg" />
            <span>Non-Veg</span>
          </button>

          <button
            type="button"
            onClick={() => toggleDietaryFilter('Jain Friendly')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
              activeDietaryFilters.includes('Jain Friendly')
                ? 'bg-secondary-container/50 text-on-secondary-container border-secondary/35'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:bg-surface-container'
            }`}
          >
            <Sprout className="w-3.5 h-3.5 text-secondary" />
            <span>Jain Friendly</span>
          </button>

          <button
            type="button"
            onClick={() => toggleDietaryFilter('Chef Recommends')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
              activeDietaryFilters.includes('Chef Recommends')
                ? 'bg-secondary-container/50 text-on-secondary-container border-secondary/35'
                : 'bg-surface-container-low text-on-surface-variant border-outline-variant/40 hover:bg-surface-container'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-secondary" />
            <span>Chef Recommends</span>
          </button>
        </div>
      </div>

      {/* Curated Menu Grid */}
      <div className="px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filteredDishes.map((dish) => (
          <DishCard
            key={dish.id}
            dish={dish}
            onEdit={onEditDish}
            onDelete={onDeleteDish}
            onToggleStatus={onToggleDishStatus}
            onPublishDraft={onPublishDraft}
          />
        ))}

        {filteredDishes.length === 0 && (
          <div className="lg:col-span-2 flex flex-col items-center justify-center p-8 rounded-xl border border-outline-variant/50 bg-surface-container-lowest text-center gap-2">
            <span className="font-serif text-xl text-espresso-ink">
              No dishes match the current filter
            </span>
            <p className="text-xs text-on-surface-variant max-w-sm">
              Try clearing your search query or dietary filters, or compose a new dish for this course.
            </p>
            <div className="flex items-center gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                  setActiveDietaryFilters([]);
                }}
                className="px-4 py-2 rounded-xl bg-surface-container-low border border-outline-variant/50 text-xs font-semibold text-espresso-ink hover:bg-surface-container transition-colors"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={onOpenAddDish}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors"
              >
                + New Dish
              </button>
            </div>
          </div>
        )}

        {/* Add More Curated Creations Slot */}
        <div
          role="button"
          tabIndex={0}
          onClick={onOpenAddDish}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenAddDish();
            }
          }}
          className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-outline-variant/60 bg-surface-container-low/50 text-center gap-2 hover:border-primary/50 hover:bg-surface-container-low transition-colors cursor-pointer min-h-[220px]"
        >
          <div className="w-11 h-11 rounded-full bg-surface-container-highest flex items-center justify-center text-primary">
            <Plus className="w-5 h-5" />
          </div>
          <span className="font-serif text-[18px] font-medium text-espresso-ink">
            Add more curated creations
          </span>
          <p className="text-xs text-on-surface-variant max-w-xs">
            Add artisanal kebabs, biryanis, or seasonal desserts to your spring dining card.
          </p>
          <span className="mt-1 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold tracking-wide shadow-xs">
            + New Dish
          </span>
        </div>
      </div>
    </div>
  );
}
