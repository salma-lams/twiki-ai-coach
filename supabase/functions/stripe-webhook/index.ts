// supabase/functions/stripe-webhook/index.ts
// Deploy: supabase functions deploy stripe-webhook
// Set: supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
// In Stripe Dashboard → Webhooks → Add endpoint:
//   URL: https://YOUR_PROJECT.supabase.co/functions/v1/stripe-webhook
//   Events: customer.subscription.created, updated, deleted

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import Stripe from 'https://esm.sh/stripe@14.0.0?target=deno';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', { apiVersion: '2023-10-16' });
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );

  const signature = req.headers.get('stripe-signature');
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature!, Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '');
  } catch (e) {
    return new Response(`Webhook Error: ${e.message}`, { status: 400 });
  }

  const subscription = event.data.object as Stripe.Subscription;
  const userId = subscription.metadata?.userId;

  switch (event.type) {
    // ── Pro activated (new subscription or trial) ──
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
      if (userId && ['active', 'trialing'].includes(subscription.status)) {
        await supabase.from('profiles').update({
          is_pro: true,
          pro_since: new Date().toISOString(),
          stripe_subscription_id: subscription.id,
          updated_at: new Date().toISOString(),
        }).eq('id', userId);
      }
      // Handle canceled/unpaid
      if (userId && ['canceled', 'unpaid', 'past_due'].includes(subscription.status)) {
        await supabase.from('profiles').update({
          is_pro: false,
          updated_at: new Date().toISOString(),
        }).eq('id', userId);
      }
      break;

    // ── Pro canceled ──────────────────────────────
    case 'customer.subscription.deleted':
      if (userId) {
        await supabase.from('profiles').update({
          is_pro: false,
          stripe_subscription_id: null,
          updated_at: new Date().toISOString(),
        }).eq('id', userId);
      }
      break;
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
