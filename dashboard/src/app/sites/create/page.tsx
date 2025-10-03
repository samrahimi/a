'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { createSite } from '@/lib/actions';

export default function CreateSitePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [siteId, setSiteId] = useState('');
  const [originWhitelist, setOriginWhitelist] = useState('');
  const [allowAll, setAllowAll] = useState(false);
  const [stylePrompt, setStylePrompt] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!session?.user) {
      setError('Not authenticated');
      return;
    }

    setIsLoading(true);

    try {
      const origins = allowAll ? '*' : originWhitelist.trim();
      
      const result = await createSite(
        session.user.id,
        siteId.trim(),
        origins || undefined,
        stylePrompt.trim() || undefined
      );

      if (!result.success) {
        setError(result.error || 'Failed to create site');
        setIsLoading(false);
        return;
      }

      router.push('/sites');
      router.refresh();
    } catch (err) {
      setError('An error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create New Site</h1>
        <p className="mt-2 text-gray-600">
          Register a new site to start generating images
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white shadow rounded-lg p-6">
        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <div className="text-sm text-red-800">{error}</div>
          </div>
        )}

        <div>
          <label htmlFor="siteId" className="block text-sm font-medium text-gray-700">
            Site ID *
          </label>
          <input
            type="text"
            id="siteId"
            required
            value={siteId}
            onChange={(e) => setSiteId(e.target.value)}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="mywebsite123"
          />
          <p className="mt-2 text-sm text-gray-500">
            A unique identifier for your site (min 3 characters)
          </p>
        </div>

        <div>
          <div className="flex items-center mb-2">
            <input
              type="checkbox"
              id="allowAll"
              checked={allowAll}
              onChange={(e) => setAllowAll(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="allowAll" className="ml-2 block text-sm font-medium text-gray-700">
              Allow all origins
            </label>
          </div>
          
          {!allowAll && (
            <>
              <label htmlFor="originWhitelist" className="block text-sm font-medium text-gray-700">
                Origin Whitelist
              </label>
              <textarea
                id="originWhitelist"
                value={originWhitelist}
                onChange={(e) => setOriginWhitelist(e.target.value)}
                rows={3}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="https://example.com, https://www.example.com"
              />
              <p className="mt-2 text-sm text-gray-500">
                Comma-separated list of allowed origins. Leave empty to allow all.
              </p>
            </>
          )}
        </div>

        <div>
          <label htmlFor="stylePrompt" className="block text-sm font-medium text-gray-700">
            Custom Style Prompt (Optional)
          </label>
          <textarea
            id="stylePrompt"
            value={stylePrompt}
            onChange={(e) => setStylePrompt(e.target.value)}
            rows={3}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            placeholder="modern, minimalist, vibrant colors"
          />
          <p className="mt-2 text-sm text-gray-500">
            Additional style instructions to apply to all images for this site
          </p>
        </div>

        <div className="flex justify-end space-x-3">
          <Link
            href="/sites"
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating...' : 'Create Site'}
          </button>
        </div>
      </form>
    </div>
  );
}