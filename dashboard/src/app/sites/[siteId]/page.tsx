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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Edit Site</h1>
        <p className="mt-2 text-gray-600">
          Site ID: <span className="font-mono font-medium">{site.site_id}</span>
        </p>
      </div>

      {/* Integration Code Snippets */}
      <div className="mb-8 space-y-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Integration Code</h2>
          <p className="text-sm text-gray-600 mb-4">
            Add the following code to your HTML pages to start using Nanify:
          </p>

          {/* Snippet 1: Library Import */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-700">1. Add the Nanify library to your page</h3>
              <button
                type="button"
                onClick={() => {
                  const code = `<script src="https://cdn.nanify.io/nanify.min.js" data-site-id="${site.site_id}"></script>`;
                  navigator.clipboard.writeText(code);
                  setSuccess('Code copied to clipboard!');
                  setTimeout(() => setSuccess(''), 2000);
                }}
                className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded border border-gray-300"
              >
                Copy
              </button>
            </div>
            <pre className="bg-gray-50 border border-gray-200 rounded-lg p-4 overflow-x-auto">
              <code className="text-sm text-gray-800 font-mono">
{`<script src="https://cdn.nanify.io/nanify.min.js" data-site-id="${site.site_id}"></script>`}
              </code>
            </pre>
            <p className="mt-2 text-xs text-gray-500">
              Place this in your HTML <code className="bg-gray-100 px-1 rounded">&lt;head&gt;</code> or before the closing <code className="bg-gray-100 px-1 rounded">&lt;/body&gt;</code> tag.
            </p>
          </div>

          {/* Snippet 2: Sample Image Tag */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-700">2. Use AI-generated images in your HTML</h3>
              <button
                type="button"
                onClick={() => {
                  const code = `<img type="prompt" prompt="a serene mountain landscape at sunset" alt="Mountain sunset" width="800" height="600" />`;
                  navigator.clipboard.writeText(code);
                  setSuccess('Code copied to clipboard!');
                  setTimeout(() => setSuccess(''), 2000);
                }}
                className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded border border-gray-300"
              >
                Copy
              </button>
            </div>
            <pre className="bg-gray-50 border border-gray-200 rounded-lg p-4 overflow-x-auto">
              <code className="text-sm text-gray-800 font-mono">
{`<img
  type="prompt"
  prompt="a serene mountain landscape at sunset"
  alt="Mountain sunset"
  width="800"
  height="600"
/>`}
              </code>
            </pre>
            <p className="mt-2 text-xs text-gray-500">
              No need to include <code className="bg-gray-100 px-1 rounded">site_id</code> attribute - it's set globally! Just add your image with <code className="bg-gray-100 px-1 rounded">type="prompt"</code> and a prompt, and the library will handle the rest.
            </p>
          </div>
        </div>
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