import type { ServiceCategory, ContactServiceOption, DashboardRow } from '../components/data';

export interface ContactFormPayload {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  service: ContactServiceOption;
  message: string;
}

export type ContactFormErrors = Partial<Record<keyof ContactFormPayload, string>>;

/**
 * Filter service categories by a search query. Matches against both
 * category titles/summaries and individual service names.
 */
export function filterServiceCategories(
  categories: ServiceCategory[],
  rawQuery: string
): {
  categories: ServiceCategory[];
  totalMatches: number;
} {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    const totalMatches = categories.reduce(
      (sum, category) => sum + category.services.length,
      0
    );
    return { categories, totalMatches };
  }

  const filtered: ServiceCategory[] = [];
  let totalMatches = 0;

  for (const category of categories) {
    const categoryMatches = category.title.toLowerCase().includes(query);
    const matchingServices = categoryMatches
      ? category.services
      : category.services.filter((service) =>
          service.name.toLowerCase().includes(query)
        );

    if (matchingServices.length > 0) {
      filtered.push({
        ...category,
        services: matchingServices,
      });
      totalMatches += matchingServices.length;
    }
  }

  return { categories: filtered, totalMatches };
}

/**
 * Determine whether a review should display a "Read more" toggle
 * and return the preview text trimmed on a word boundary.
 */
export function getReviewPreview(
  text: string,
  maxLength = 210
): { isLong: boolean; preview: string } {
  if (text.length <= maxLength) {
    return { isLong: false, preview: text };
  }

  const slice = text.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(' ');
  const cutoff = lastSpace > maxLength * 0.65 ? lastSpace : maxLength;
  return {
    isLong: true,
    preview: `${slice.slice(0, cutoff).trimEnd()}…`,
  };
}

/**
 * Compute up to two uppercase initials from a full name.
 */
export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

/**
 * Validate contact form inputs before calling the submission API function.
 */
export function validateContactForm(payload: ContactFormPayload): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (!payload.firstName.trim()) {
    errors.firstName = 'Enter your first name.';
  }
  if (!payload.lastName.trim()) {
    errors.lastName = 'Enter your last name.';
  }

  const phoneDigits = payload.phone.replace(/\D/g, '');
  if (!phoneDigits) {
    errors.phone = 'Enter your phone number.';
  } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.phone = 'Enter a valid phone number.';
  }

  const email = payload.email.trim();
  if (!email) {
    errors.email = 'Enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!payload.service) {
    errors.service = 'Select a service.';
  }

  return errors;
}

/**
 * Compute the logo slice displayed for a given flip cycle across visible slots.
 */
export function getLogoForSlot(slotIndex: number, cycle: number, totalSlots: number, totalLogos: number): number {
  return (slotIndex + cycle * totalSlots) % totalLogos;
}

/**
 * Compute horizontal translateX and active card index so scrolling moves a card
 * track from the first card centered in the viewport to the last card centered.
 */
export function computeCenteredTrackPosition(
  viewportWidth: number,
  cardCenters: number[],
  rawProgress: number
): { x: number; activeIndex: number } {
  if (cardCenters.length === 0) {
    return { x: 0, activeIndex: 0 };
  }

  const progress = Math.max(0, Math.min(1, rawProgress));
  const viewportCenter = viewportWidth / 2;
  const startX = viewportCenter - cardCenters[0];
  const endX = viewportCenter - cardCenters[cardCenters.length - 1];
  const x = startX + (endX - startX) * progress;

  let activeIndex = 0;
  let minDistance = Number.POSITIVE_INFINITY;
  for (let i = 0; i < cardCenters.length; i++) {
    const dist = Math.abs(cardCenters[i] + x - viewportCenter);
    if (dist < minDistance) {
      minDistance = dist;
      activeIndex = i;
    }
  }

  return { x, activeIndex };
}

/**
 * Filter hero dashboard rows by selected category tab and optional status card.
 */
export function filterDashboardRows(
  rows: DashboardRow[],
  category: string,
  status: DashboardRow['status'] | 'All' = 'All'
): DashboardRow[] {
  return rows.filter((row) => {
    const matchesCategory = category === 'All filings' || row.category === category;
    const matchesStatus = status === 'All' || row.status === status;
    return matchesCategory && matchesStatus;
  });
}
