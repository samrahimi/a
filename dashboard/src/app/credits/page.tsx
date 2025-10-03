'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { getUserCredits, getUserTransactions, createCheckoutSession } from '@/lib/actions';
import { loadStripe } from '@stripe/stripe-js';
import type { Transaction } from '@/types';

// Load pricing config
const CREDITS_PER_DOLLAR = 20;
const MIN_PURCHASE = 5;
const MAX_PURCHASE = 500;

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function CreditsPage() {
  const { data: session, update } = useSession();
  const searchParams = useSearchParams();

  const [credits, setCredits] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [amountUsd, setAmountUsd] = useState<number>(10);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);

  useEffect(() => {
    loadData();

    // Check for success/cancel messages
    if (searchParams.get('success') === 'true') {
      setError('');
      // Show success message and reload data
      setTimeout(() => {
        loadData();
        update(); // Update session to refresh credits in navbar
      }, 1000);
    } else if (searchParams.get('canceled') === 'true') {
      setError('Purchase was canceled');
    }
  }, [searchParams]);

  const loadData = async () => {
    if (!session?.user) return;

    const [creditsResult, transactionsResult] = await Promise.all([
      getUserCredits(session.user.id),
      getUserTransactions(session.user.id),
    ]);

    if (creditsResult.success && creditsResult.data !== undefined) {
      setCredits(creditsResult.data);
    }

    if (transactionsResult.success && transactionsResult.data) {
      setTransactions(transactionsResult.data);
    }

    setIsLoading(false);
  };

  const handlePurchase = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!session?.user) {
      setError('Not authenticated');
      return;
    }

    if (amountUsd < MIN_PURCHASE) {
      setError(`Minimum purchase amount is $${MIN_PURCHASE}`);
      return;
    }

    if (amountUsd > MAX_PURCHASE) {
      setError(`Maximum purchase amount is $${MAX_PURCHASE}`);
      return;
    }

    setIsPurchasing(true);

    try {
      const result = await createCheckoutSession(session.user.id, amountUsd);

      if (!result.success || !result.data) {
        setError(result.error || 'Failed to create checkout session');
        setIsPurchasing(false);
        return;
      }

      // Redirect to Stripe Checkout
      const stripe = await stripePromise;
      if (stripe) {
        await stripe.redirectToCheckout({
          sessionId: result.data.sessionId,
        });
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
      setIsPurchasing(false);
    }
  };

  const calculatedCredits = Math.floor(amountUsd * CREDITS_PER_DOLLAR);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Credits</h1>
        <p className="mt-2 text-gray-600">
          Purchase credits to generate images
        </p>
      </div>

      {searchParams.get('success') === 'true' && (
        <div className="mb-6 bg-green-50 p-4 rounded-md">
          <p className="text-green-800">
            Payment successful! Your credits have been added.
          </p>
        </div>
      )}

      {/* Current Balance */}
      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-2">
          Current Balance
        </h2>
        <div className="text-4xl font-bold text-blue-600">
          {credits !== null ? credits : '...'} credits
        </div>
        <p className="mt-2 text-sm text-gray-500">
          Each image generation costs 1 credit
        </p>
      </div>

      {/* Purchase Form */}
      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <h2 className="text-lg font-medium text-gray-900 mb-4">
          Purchase Credits
        </h2>

        <form onSubmit={handlePurchase} className="space-y-4">
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="text-sm text-red-800">{error}</div>
            </div>
          )}

          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
              Amount (USD)
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">$</span>
              </div>
              <input
                type="number"
                id="amount"
                min={MIN_PURCHASE}
                max={MAX_PURCHASE}
                step="1"
                value={amountUsd}
                onChange={(e) => setAmountUsd(Number(e.target.value))}
                className="block w-full pl-7 pr-12 border border-gray-300 rounded-md py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="10"
              />
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Min: ${MIN_PURCHASE}, Max: ${MAX_PURCHASE}
            </p>
          </div>

          <div className="bg-blue-50 p-4 rounded-md">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                You will receive:
              </span>
              <span className="text-2xl font-bold text-blue-600">
                {calculatedCredits} credits
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              ${CREDITS_PER_DOLLAR} credits per dollar
            </p>
          </div>

          <button
            type="submit"
            disabled={isPurchasing}
            className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPurchasing ? 'Processing...' : 'Purchase Credits'}
          </button>
        </form>
      </div>

      {/* Transaction History */}
      {transactions.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Transaction History
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Credits
                    </th>
                    <th className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(transaction.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${transaction.amount_usd.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {transaction.credits_added}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            transaction.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : transaction.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}