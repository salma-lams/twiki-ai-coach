// supabase/functions/stripe-checkout/index.ts
// Deploy: supabase functions deploy stripe-checkout
// Set keys:
//   supabase secrets set STRIPE_SECRET_KEY=sk_live_...
//   supabase secrets set APP_URL=https://yourapp.com

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@14.0.0?target=deno';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  try {
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
      apiVersion: '2023-10-16',
    });

    const { action, userId, email, sessionId } = await req.json();

    // ── CREATE CHECKOUT SESSION ──────────────────
    if (action === 'create_checkout') {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'subscription',
        customer_email: email,
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Twiki Pro',
              description: 'Unlimited AI coaching, journal analysis & premium features',
              images: ['https://yourapp.com/icon.png'], // replace with your icon URL
            },
            unit_amount: 500, // $5.00
            recurring: { interval: 'month' },
          },
          quantity: 1,
        }],
        subscription_data: {
          trial_period_days: 7, // 7-day free trial
          metadata: { userId },
        },
        metadata: { userId },
        success_url: `${Deno.env.get('APP_URL')}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${Deno.env.get('APP_URL')}/payment-cancel`,
      });

      return new Response(JSON.stringify({ url: session.url, sessionId: session.id }), {
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    // ── VERIFY PAYMENT ───────────────────────────
    if (action === 'verify_session') {
      const session = await stripe.checkout.sessions.retrieve(sessionId, {
        expand: ['subscription'],
      });

      const isActive = session.payment_status === 'paid' ||
        (session.subscription as any)?.status === 'trialing';

      return new Response(JSON.stringify({
        success: isActive,
        userId: session.metadata?.userId,
        subscriptionId: (session.subscription as any)?.id,
        status: (session.subscription as any)?.status,
      }), {
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    // ── CANCEL SUBSCRIPTION ──────────────────────
    if (action === 'cancel_subscription') {
      const { subscriptionId } = await req.json();
      await stripe.subscriptions.cancel(subscriptionId);
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: 'Unknown action' }), {
      status: 400, headers: { ...cors, 'Content-Type': 'application/json' },
    });

  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...cors, 'Content-Type': 'application/json' },
    });
  }
});
