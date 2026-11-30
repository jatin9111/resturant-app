import { useState } from 'react';
import { Check, Pencil, ToggleLeft, ToggleRight, Trash2, Utensils, Wine, X } from 'lucide-react';
import { Dish } from '../types';
import { formatInr } from '../utils/format';
import { DietaryMark } from './DietaryMark';

interface DishCardProps {
  dish: Dish;
  onEdit: (dish: Dish) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onPublishDraft: (id: string) => void;
}

export function DishCard({
  dish,
  onEdit,
  onDelete,
  onToggleStatus,
  onPublishDraft,
}: DishCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const is86d = dish.status === '86d';
  const isDraft = dish.status === 'draft';

  return (
    <article
      className={`relative flex flex-col bg-surface-container-lowest border rounded-xl overflow-hidden shadow-sm transition-all duration-200 ${
        is86d
          ? 'border-outline-variant/40 opacity-90'
          : 'border-outline-variant/50 hover:border-primary/40'
      }`}
    >
      {/* Dish Hero Image */}
      <div className="relative w-full h-52 sm:h-56 overflow-hidden bg-warm-linen">
        {!imgFailed && dish.imageUrl ? (
          <img
            src={dish.imageUrl}
            alt={dish.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-cover transition-transform duration-700 hover:scale-105 ${
              is86d ? 'grayscale-[45%] brightness-90' : ''
            }`}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-warm-linen via-surface-container to-surface-container-high flex flex-col items-center justify-center text-primary/70 gap-2 p-6 text-center">
            <Utensils className="w-8 h-8" strokeWidth={1.5} />
            <span className="font-serif text-base text-espresso-ink">{dish.name}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/10 to-transparent pointer-events-none" />

        {/* Top-left Dietary & Course Tag */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-lowest/92 backdrop-blur-md border border-outline-variant/30 shadow-xs">
          <DietaryMark dietary={dish.dietary} />
          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider whitespace-nowrap">
            {dish.dietary} &bull; {dish.subtitleTag || dish.category.split(' ')[0]}
          </span>
        </div>

        {/* Top-right Stock Status */}
        <div
          className={`absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-md border text-[11px] font-semibold tracking-wider uppercase whitespace-nowrap ${
            dish.status === 'available'
              ? 'bg-emerald-50/92 text-emerald-800 border-emerald-200'
              : dish.status === '86d'
              ? 'bg-error-container/95 text-on-error-container border-error/30'
              : 'bg-surface-container-high/95 text-on-surface-variant border-outline-variant/60'
          }`}
        >
          <span>
            {dish.status === 'available'
              ? 'Available (In Stock)'
              : dish.status === '86d'
              ? "86'd (Sold Out)"
              : 'Draft (Hidden)'}
          </span>
        </div>
      </div>

      {/* Dish Details */}
      <div className="p-4 flex flex-col gap-2.5 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-[19px] font-medium text-espresso-ink leading-snug">
              {dish.name}
            </h2>
            <p className="text-xs leading-relaxed text-on-surface-variant mt-1">
              {dish.description}
            </p>
          </div>
          <span className="font-serif text-[22px] font-medium text-primary tabular-nums whitespace-nowrap shrink-0">
            {formatInr(dish.priceInr)}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 pt-1 mt-auto">
          {dish.sommelierPairing && (
            <div className="flex items-center gap-2 p-2 rounded-lg bg-surface-container-low border border-outline-variant/30">
              <Wine className="w-4 h-4 text-tertiary shrink-0" strokeWidth={1.75} />
              <span className="text-xs text-on-surface-variant truncate">
                <strong className="text-secondary font-medium">Sommelier Pairing:</strong>{' '}
                {dish.sommelierPairing}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-outline px-1">
            <span className="truncate">
              {dish.allergens ? `Contains: ${dish.allergens}` : 'No Major Allergens'}
            </span>
            <span className="text-secondary whitespace-nowrap shrink-0">
              {dish.highlightNote || (dish.chefRecommended ? 'Chef Recommended' : dish.category)}
            </span>
          </div>
        </div>

        {/* Manager Actions */}
        <div className="flex items-center justify-between gap-2 pt-2.5 mt-1 border-t border-outline-variant/30">
          {confirmingDelete ? (
            <div className="flex items-center justify-between w-full gap-2">
              <span className="text-xs font-medium text-error">
                Remove from menu?
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-container-low text-on-surface border border-outline-variant/40 text-[11px] font-semibold hover:bg-surface-container transition-colors min-h-[36px]"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(dish.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-error text-on-primary text-[11px] font-semibold hover:opacity-90 transition-opacity min-h-[36px]"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Confirm</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(dish)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:text-primary transition-colors border border-outline-variant/40 text-[11px] font-semibold min-h-[36px] whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low text-error hover:bg-error-container/30 transition-colors border border-outline-variant/40 text-[11px] font-semibold min-h-[36px] whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              {isDraft ? (
                <button
                  type="button"
                  onClick={() => onPublishDraft(dish.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary text-[11px] font-semibold hover:bg-primary-container transition-colors active:scale-95 min-h-[36px] whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Publish Live</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onToggleStatus(dish.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-all active:scale-95 min-h-[36px] whitespace-nowrap ${
                    is86d
                      ? 'bg-surface-container-high text-espresso-ink border-outline-variant hover:bg-surface-container'
                      : 'bg-secondary-container/40 text-on-secondary-container border-secondary/30 hover:bg-secondary-container'
                  }`}
                >
                  {is86d ? (
                    <ToggleLeft className="w-4 h-4 text-outline" />
                  ) : (
                    <ToggleRight className="w-4 h-4 text-primary" />
                  )}
                  <span>{is86d ? 'Restore Stock' : "Toggle 86'd"}</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
