'use client';

import { Toaster } from 'react-hot-toast';

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          border: '1px solid #dbeafe',
          color: '#103456',
          background: '#ffffff',
          borderRadius: '12px',
        },
      }}
    />
  );
}
