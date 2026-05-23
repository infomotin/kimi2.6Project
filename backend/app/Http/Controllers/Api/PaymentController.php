<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Stripe\Checkout\Session;
use Stripe\Stripe;

class PaymentController extends Controller
{
    public function createCheckoutSession(Request $request): JsonResponse
    {
        $request->validate([
            'tenant_id' => 'required|exists:tenants,id',
            'plan' => 'required|in:basic,premium',
        ]);

        Stripe::setApiKey(env('STRIPE_SECRET'));

        $tenant = Tenant::findOrFail($request->tenant_id);
        $plans = [
            'basic' => ['price' => 2999, 'name' => 'Basic Plan'],
            'premium' => ['price' => 9999, 'name' => 'Premium Plan'],
        ];

        $plan = $plans[$request->plan];

        $checkoutSession = Session::create([
            'payment_method_types' => ['card'],
            'line_items' => [[
                'price_data' => [
                    'currency' => 'usd',
                    'product_data' => [
                        'name' => $plan['name'] . ' - ' . $tenant->name,
                    ],
                    'unit_amount' => $plan['price'],
                    'recurring' => ['interval' => 'month'],
                ],
                'quantity' => 1,
            ]],
            'mode' => 'subscription',
            'success_url' => env('FRONTEND_URL') . '/payment/success?session_id={CHECKOUT_SESSION_ID}',
            'cancel_url' => env('FRONTEND_URL') . '/payment/cancel',
            'metadata' => [
                'tenant_id' => $tenant->id,
                'plan' => $request->plan,
            ],
        ]);

        return response()->json([
            'url' => $checkoutSession->url,
            'session_id' => $checkoutSession->id,
        ]);
    }

    public function handleWebhook(Request $request): JsonResponse
    {
        Stripe::setApiKey(env('STRIPE_SECRET'));
        $endpointSecret = env('STRIPE_WEBHOOK_SECRET');

        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');

        try {
            $event = \Stripe\Webhook::constructEvent($payload, $sigHeader, $endpointSecret);
        } catch (\UnexpectedValueException $e) {
            return response()->json(['error' => 'Invalid payload'], 400);
        } catch (\Stripe\Exception\SignatureVerificationException $e) {
            return response()->json(['error' => 'Invalid signature'], 400);
        }

        switch ($event->type) {
            case 'checkout.session.completed':
                $session = $event->data->object;
                $tenant = Tenant::find($session->metadata->tenant_id);
                if ($tenant) {
                    $tenant->update([
                        'is_active' => true,
                        'subscription_plan' => $session->metadata->plan,
                        'subscription_expires_at' => now()->addMonth(),
                        'stripe_customer_id' => $session->customer,
                    ]);
                }
                break;

            case 'invoice.payment_succeeded':
                $invoice = $event->data->object;
                $tenant = Tenant::where('stripe_customer_id', $invoice->customer)->first();
                if ($tenant) {
                    $tenant->update([
                        'subscription_expires_at' => now()->addMonth(),
                    ]);
                }
                break;

            case 'customer.subscription.deleted':
                $subscription = $event->data->object;
                $tenant = Tenant::where('stripe_customer_id', $subscription->customer)->first();
                if ($tenant) {
                    $tenant->update([
                        'is_active' => false,
                        'subscription_plan' => 'free',
                    ]);
                }
                break;
        }

        return response()->json(['message' => 'Webhook handled']);
    }
}
