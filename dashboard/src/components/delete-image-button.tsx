'use client';

import { useState } from 'react';
import { deleteImage } from '@/lib/actions';

interface DeleteImageButtonProps {
  cacheKeyHash: string;
  onDeleted?: () => void;
}

export default function DeleteImageButton({ cacheKeyHash, onDeleted }: DeleteImageButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);

    const result = await deleteImage(cacheKeyHash);

    if (result.success) {
      if (onDeleted) {
        onDeleted();
      }
    } else {
      alert(result.error || 'Failed to delete image');
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  if (!showConfirm) {
    return (
      <button
        onClick={() => setShowConfirm(true)}
        className="w-full inline-flex justify-center items-center px-3 py-2 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
      >
        Delete
      </button>
    );
  }

  return (
    <div className="flex items-center space-x-2">
      <span className="text-sm text-red-600">Delete?</span>
      <button
        onClick={handleDelete}
        disabled={isDeleting}
        className="flex-1 inline-flex justify-center items-center px-2 py-1 border border-red-300 text-xs font-medium rounded text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
      >
        {isDeleting ? 'Deleting...' : 'Yes'}
      </button>
      <button
        onClick={() => setShowConfirm(false)}
        disabled={isDeleting}
        className="flex-1 inline-flex justify-center items-center px-2 py-1 border border-gray-300 text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
      >
        No
      </button>
    </div>
  );
}