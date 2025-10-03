'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteSite } from '@/lib/actions';

interface DeleteSiteButtonProps {
  siteId: string;
}

export default function DeleteSiteButton({ siteId }: DeleteSiteButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);

    const result = await deleteSite(siteId);

    if (result.success) {
      router.refresh();
    } else {
      alert(result.error || 'Failed to delete site');
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  if (!showConfirm) {
    return (
      <button
        onClick={() => setShowConfirm(true)}
        className="inline-flex items-center px-3 py-2 border border-red-300 shadow-sm text-sm leading-4 font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
      >
        Delete
      </button>
    );
  }

  return (
    <div className="inline-flex items-center space-x-2">
      <span className="text-sm text-red-600">Delete?</span>
      <button
        onClick={handleDelete}
        disabled={isDeleting}
        className="inline-flex items-center px-2 py-1 border border-red-300 text-xs font-medium rounded text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
      >
        {isDeleting ? 'Deleting...' : 'Yes'}
      </button>
      <button
        onClick={() => setShowConfirm(false)}
        disabled={isDeleting}
        className="inline-flex items-center px-2 py-1 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
      >
        No
      </button>
    </div>
  );
}