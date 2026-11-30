// Central booking provider registry (Stage 3 prep).
// Resolves configured provider adapters without coupling Worker routes to one vendor.

import { createCalcomAdapter } from './calcom.js';
import { assertBookingAdapter } from './booking-contract.js';
import { createMockBookingAdapter } from './mock-booking-adapter.js';

export class BookingProviderNotConfiguredError extends Error {
  constructor(provider) {
    const label = provider || '(none)';
    super(`Booking provider "${label}" is not configured.`);
    this.name = 'BookingProviderNotConfiguredError';
    this.provider = provider || null;
  }
}

/**
 * Instantiate the configured booking adapter and validate its contract.
 * @param {Record<string, unknown>} [bookingConfig]
 * @param {Record<string, unknown>} [env]
 * @param {{now?: () => Date}} [options]
 */
export function createBookingAdapter(bookingConfig = {}, env = {}, options = {}) {
  const provider = String(bookingConfig?.provider || '').trim().toLowerCase();

  if (provider === 'calcom' && env.CALCOM_API_KEY) {
    return assertBookingAdapter(createCalcomAdapter(bookingConfig, env.CALCOM_API_KEY, options));
  }

  if (provider === 'mock') {
    return assertBookingAdapter(createMockBookingAdapter({
      timezone: typeof bookingConfig?.timezone === 'string' ? bookingConfig.timezone : undefined,
      durationMinutes: Number.isFinite(Number(bookingConfig?.duration_minutes))
        ? Number(bookingConfig.duration_minutes)
        : undefined,
      now: options.now,
    }));
  }

  throw new BookingProviderNotConfiguredError(provider);
}
