'use client';

import { useState, useTransition } from 'react';
import toast from 'react-hot-toast';
import Icon from '@/components/Icon';

export default function RejectInvestmentWithCommentButton({ action, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [isPending, startTransition] = useTransition();

  function close() {
    setOpen(false);
    setReason('');
  }

  return (
    <>
      <button
        type="button"
        className="action-btn action-reject"
        disabled={disabled}
        onClick={() => setOpen(true)}
      >
        Reject
      </button>

      {open ? (
        <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="modal-box">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#103456]">Reject Investment</h3>
              <button onClick={close} className="text-gray-400 hover:text-gray-600">
                <Icon className="fas fa-times text-lg"></Icon>
              </button>
            </div>

            <form
              action={(formData) => {
                startTransition(async () => {
                  try {
                    const message = String(formData.get('reason') || '').trim();
                    if (!message) {
                      toast.error('Rejection comment is required');
                      return;
                    }
                    const result = await action(formData);
                    if (result?.error) {
                      toast.error(result.error);
                      return;
                    }
                    toast.success('Investment rejected');
                    close();
                  } catch (err) {
                    toast.error(err?.message || 'Failed to reject investment');
                  }
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="settings-label">Rejection Comment *</label>
                <textarea
                  name="reason"
                  className="form-input min-h-[110px]"
                  placeholder="Explain what needs to be corrected (required)"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                />
                <p className="mt-1 text-xs text-blue-400">
                  This comment will be visible to the investor and they can edit and reapply.
                </p>
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={isPending} className="cursor-pointer flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-medium">
                  {isPending ? 'Rejecting...' : 'Reject'}
                </button>
                <button type="button" onClick={close} className="btn-outline flex-1 justify-center">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
