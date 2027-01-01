'use client';

import { useState } from 'react';
import { Share2, Check } from 'lucide-react';

type ShareVehicleButtonProps = {
  listingId: string;
  title: string;
  price: string;
  description?: string;
  compact?: boolean;
};

export function ShareVehicleButton({
  listingId,
  title,
  price,
  description,
  compact = false,
}: ShareVehicleButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = new URL(`/vehicles/${listingId}`, window.location.origin).toString();
    const text = [title, `Price: ${price}`, description, `View vehicle: ${url}`]
      .filter(Boolean)
      .join('\n\n');

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
        return;
      }

      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={copied ? 'Advertisement copied' : `Share ${title}`}
      title={copied ? 'Advertisement copied' : 'Share vehicle'}
      className={compact
        ? 'inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur transition hover:bg-black/70'
        : 'inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-500 hover:bg-slate-50'}
    >
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      {!compact && (copied ? 'Copied' : 'Share')}
    </button>
  );
}
