// src/services/stripe.js
// Handles Stripe checkout via Supabase Edge Function + WebBrowser

import { Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';

export const stripeService = {
  // ── Open Stripe Checkout ────────────────────────
  startCheckout: async (userId, email, session) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/stripe-checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          action: 'create_checkout',
          userId,
          email,
        }),
      });

      const data = await res.json();
      if (!data.url) throw new Error('No checkout URL');

      // Open Stripe Checkout in browser
      const result = await WebBrowser.openBrowserAsync(data.url, {
        dismissButtonStyle: 'cancel',
        presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
      });

      return { sessionId: data.sessionId, result };
    } catch (e) {
      console.error('Stripe checkout error:', e);
      throw e;
    }
  },

  // ── Verify Payment After Return ─────────────────
  verifyPayment: async (sessionId, session) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/stripe-checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          action: 'verify_session',
          sessionId,
        }),
      });

      const data = await res.json();
      return data.success;
    } catch (e) {
      console.error('Stripe verify error:', e);
      return false;
    }
  },

  // ── Cancel Subscription ─────────────────────────
  cancelSubscription: async (subscriptionId, session) => {
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/stripe-checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          action: 'cancel_subscription',
          subscriptionId,
        }),
      });

      const data = await res.json();
      return data.success;
    } catch (e) {
      console.error('Stripe cancel error:', e);
      return false;
    }
  },
};
