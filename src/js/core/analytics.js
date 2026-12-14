/**
 * Vercel Web Analytics integration
 * 
 * This module initializes Vercel Web Analytics for tracking page views
 * and user interactions across the JavaScript Adventure application.
 */

import { inject } from '@vercel/analytics';

/**
 * Initialize Vercel Web Analytics
 * Should be called once when the application starts
 */
export function initAnalytics() {
  // Inject analytics script
  // This will automatically track page views and interactions
  inject({
    // Use development mode when running locally
    mode: import.meta.env.DEV ? 'development' : 'production',
  });
}
