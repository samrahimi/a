'use client';

import { useState, FormEvent, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { getSite, updateSiteOrigins, updateSiteStyle } from '@/lib/actions';
import type { Site } from '@/types';

export default function EditSitePage() {
  const router = useRouter();
  const params = useParams();
  const siteId = params.siteId as string;

  const [site, setSite] = useState<Site | null>(null);
  const [originWhitelist, setOriginWhitelist] = useState('');
  const [allowAll, setAllowAll] = useState(false);
  const [stylePrompt, setStylePrompt] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSite();
  }, [siteId]);

  const loadSite = async () => {
    const result = await getSite(siteId);
    
    if (!result.success || !result.data) {
      setError('Failed to load site');
      setIsLoading(false);
      return;
    }

    const siteData = result.data;
    setSite(siteData);
    setOriginWhitelist(siteData.origin_whitelist || '');
    setAllowAll(siteData.origin_whitelist === '*' || !siteData.origin_whitelist);
    setStylePrompt(siteData.style_prompt || '');
    setIsLoading(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSaving(true);

    try {
      const origins = allowAll ? '*' : originWhitelist.trim();
      
      // Update origins
      const originsResult = await updateSiteOrigins(siteId, origins || '*');
      if (!originsResult.success) {
        setError(originsResult.error || 'Failed to update origins');
        setIsSaving(false);
        return;
      }

      // Update style
      const styleResult = await updateSiteStyle(siteId, stylePrompt.trim() || '');
      if (!styleResult.success) {
        setError(styleResult.error || 'Failed to update style');
        setIsSaving(false);
        return;
      }

      setSuccess('Site updated successfully');
      setIsSaving(false);
      
      // Refresh the site data
      await loadSite();
    } catch (err) {
      setError('An error occurred. Please try again.');
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 p-4 rounded-md">
          <p className="text-red-800">Site not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Edit Site</h1>
        <p className="mt-2 text-gray-600">
          Site ID: <span className="font-mono font-medium">{site.site_id}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white shadow rounded-lg p-6">
        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <div className="text-sm text-red-800">{error}</div>
          </div>
        )}

        {success && (
          <div className="rounded-md bg-green-50 p-4">
            <div className="text-sm text-green-800">{success}</div>
          </div>
        )}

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
                Comma-separated list of allowed origins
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
            Back to Sites
          </Link>
          <Link
            href={`/sites/${siteId}/images`}
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            View Images
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}