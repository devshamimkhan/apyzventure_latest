'use client';
import Icon from '@/components/Icon';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { createInvestor, updateInvestor, deleteInvestor, getInvestorInvestmentHistory } from '@/actions/investors';
import toast from 'react-hot-toast';

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-[#103456]">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><Icon className="fas fa-times text-lg"></Icon></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('en-GB', { timeZone: 'UTC' });
}

export default function InvestorsClient({ investors, total, page = 1, pages = 1, search = '' }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyData, setHistoryData] = useState({ records: [], totalAmount: 0 });
  const [searchValue, setSearchValue] = useState(search);
  const basePath = '/admin/investors';
  const hasSearch = Boolean(String(search || '').trim());
  const buildQuery = (pg, searchTerm = search) => {
    const q = new URLSearchParams();
    if (String(searchTerm || '').trim()) q.set('search', String(searchTerm));
    if (pg > 1) q.set('page', String(pg));
    const suffix = q.toString();
    return suffix ? `${basePath}?${suffix}` : basePath;
  };

  useEffect(() => {
    setSearchValue(search);
  }, [search]);

  useEffect(() => {
    const trimmed = String(searchValue || '').trim();
    const current = String(search || '').trim();
    if (trimmed === current) return;
    const timeout = setTimeout(() => {
      const nextUrl = buildQuery(1, trimmed);
      startTransition(() => {
        router.replace(nextUrl);
      });
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchValue, search, router]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = String(searchValue || '').trim();
    const nextUrl = buildQuery(1, trimmed);
    startTransition(() => {
      router.replace(nextUrl);
    });
  }

  function open(type, investor = null) {
    setSelected(investor);
    setModal(type);
  }

  function openHistory(investor) {
    setSelected(investor);
    setModal('history');
    setHistoryData({ records: [], totalAmount: 0 });
    setHistoryLoading(true);
    startTransition(async () => {
      const res = await getInvestorInvestmentHistory(investor._id);
      if (res?.error) {
        toast.error(res.error);
        setHistoryLoading(false);
        return;
      }
      setHistoryData({
        records: res.records || [],
        totalAmount: Number(res.totalAmount || 0),
      });
      setHistoryLoading(false);
    });
  }

  function close() {
    setModal(null);
    setSelected(null);
    setHistoryLoading(false);
    setHistoryData({ records: [], totalAmount: 0 });
  }

  function handleCreate(e) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createInvestor(new FormData(e.target));
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success('Investor created');
      close();
      window.location.reload();
    });
  }

  function handleEdit(e) {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateInvestor(selected._id, new FormData(e.target));
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success('Investor updated');
      close();
      window.location.reload();
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const res = await deleteInvestor(selected._id);
      if (res?.error) {
        toast.error(res.error);
        return;
      }
      toast.success('Investor deleted');
      close();
      window.location.reload();
    });
  }

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[#103456]">Investors</h1>
        <button onClick={() => open('create')} className="btn-primary">
          <Icon className="fas fa-plus-circle"></Icon> Add Investor
        </button>
      </div>

      <div className="card p-4 mb-6">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-blue-500 mb-1">Search</label>
            <div className="relative">
              <input
                name="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search by name, email, or phone..."
                className="form-input pl-9"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary h-[42px] px-5">
              <Icon className="fas fa-filter"></Icon> Search
            </button>
            <Link href={basePath} className="btn-outline h-[42px] px-5 flex items-center justify-center">
              <Icon className="fas fa-rotate-left"></Icon> Reset
            </Link>
          </div>
        </form>
        {hasSearch && (
          <div className="mt-3 pt-3 border-t border-blue-100 flex flex-wrap gap-2 text-xs">
            <span className="text-blue-500 font-semibold uppercase tracking-wide">Active Filters:</span>
            <span className="badge badge-upcoming">Search: {search}</span>
          </div>
        )}
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {investors.length === 0 && (
                <tr><td colSpan={5} className="text-center text-gray-400 py-10">No investors yet</td></tr>
              )}
              {investors.map((inv) => (
                <tr key={inv._id}>
                  <td className="font-medium">{inv.name}</td>
                  <td>{inv.phone || '—'}</td>
                  <td>{inv.address || '—'}</td>
                  <td>{formatDate(inv.createdAt)}</td>
                  <td>
                    <div className="flex items-center gap-1 flex-wrap">
                      <button onClick={() => open('view', inv)} className="action-btn action-view"><Icon className="fas fa-eye"></Icon> View</button>
                      <button onClick={() => open('edit', inv)} className="action-btn action-edit"><Icon className="fas fa-edit"></Icon> Edit</button>
                      <button onClick={() => openHistory(inv)} className="action-btn" style={{ background: '#e1f7e3', color: '#0f6e47' }}><Icon className="fas fa-clock"></Icon> History</button>
                      <button onClick={() => open('delete', inv)} className="action-btn action-delete"><Icon className="fas fa-trash"></Icon></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 border-t border-blue-100 flex items-center justify-between">
          <span className="text-sm text-gray-500">Showing {investors.length} of {total} investors</span>
          <div className="flex gap-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((pg) => (
              <Link key={pg} href={buildQuery(pg)}
                className={`px-3 py-1.5 rounded-xl text-sm border ${page === pg ? 'bg-blue-600 text-white border-blue-600' : 'border-blue-200 text-blue-700 hover:bg-blue-50'}`}>
                {pg}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <Modal open={modal === 'create'} onClose={close} title="Add New Investor">
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><label className="block text-xs text-blue-500 mb-1">Full Name *</label><input name="name" required className="form-input" /></div>
            <div><label className="block text-xs text-blue-500 mb-1">Email *</label><input name="email" type="email" required className="form-input" /></div>
            <div><label className="block text-xs text-blue-500 mb-1">Password *</label><input name="password" type="password" required className="form-input" /></div>
            <div><label className="block text-xs text-blue-500 mb-1">Phone</label><input name="phone" className="form-input" /></div>
            <div><label className="block text-xs text-blue-500 mb-1">Address</label><input name="address" className="form-input" /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={isPending} className="btn-primary flex-1 justify-center">{isPending ? 'Saving...' : 'Save Investor'}</button>
            <button type="button" onClick={close} className="btn-outline flex-1 justify-center">Cancel</button>
          </div>
        </form>
      </Modal>

      <Modal open={modal === 'edit'} onClose={close} title="Edit Investor">
        <form onSubmit={handleEdit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><label className="block text-xs text-blue-500 mb-1">Full Name</label><input name="name" defaultValue={selected?.name} required className="form-input" /></div>
            <div><label className="block text-xs text-blue-500 mb-1">Email</label><input name="email" type="email" defaultValue={selected?.email} required className="form-input" /></div>
            <div><label className="block text-xs text-blue-500 mb-1">New Password</label><input name="password" type="password" className="form-input" placeholder="Leave blank to keep" /></div>
            <div><label className="block text-xs text-blue-500 mb-1">Phone</label><input name="phone" defaultValue={selected?.phone} className="form-input" /></div>
            <div><label className="block text-xs text-blue-500 mb-1">Address</label><input name="address" defaultValue={selected?.address} className="form-input" /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={isPending} className="btn-primary flex-1 justify-center">Save</button>
            <button type="button" onClick={close} className="btn-outline flex-1 justify-center">Cancel</button>
          </div>
        </form>
      </Modal>

      <Modal open={modal === 'view'} onClose={close} title="Investor Profile">
        {selected && (
          <div className="space-y-3">
            <div className="flex items-center gap-4 pb-4 border-b border-blue-100">
              <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xl font-bold">
                {selected.name?.[0]?.toUpperCase()}
              </div>
              <div><h4 className="font-semibold text-lg">{selected.name}</h4><p className="text-xs text-blue-500">Investor</p></div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs text-blue-400">Phone</p><p className="font-medium">{selected.phone || '—'}</p></div>
              <div><p className="text-xs text-blue-400">Email</p><p className="font-medium">{selected.email}</p></div>
              <div className="col-span-2"><p className="text-xs text-blue-400">Address</p><p className="font-medium">{selected.address || '—'}</p></div>
              <div><p className="text-xs text-blue-400">Registered</p><p className="font-medium">{formatDate(selected.createdAt)}</p></div>
            </div>
            <button onClick={close} className="btn-primary w-full justify-center mt-4">Close</button>
          </div>
        )}
      </Modal>

      <Modal open={modal === 'history'} onClose={close} title={`${selected?.name} - Investment History`}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-blue-100 p-3">
              <p className="text-xs text-blue-500">Total Investments</p>
              <p className="text-xl font-semibold text-[#103456]">{historyData.records.length}</p>
            </div>
            <div className="rounded-xl border border-blue-100 p-3">
              <p className="text-xs text-blue-500">Total Amount</p>
              <p className="text-xl font-semibold text-[#103456]">৳{Number(historyData.totalAmount || 0).toLocaleString()}</p>
            </div>
          </div>

          <div className="max-h-[320px] overflow-auto border border-blue-100 rounded-xl">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {historyLoading && (
                  <tr><td colSpan={5} className="text-center text-gray-400 py-8">Loading investment history...</td></tr>
                )}
                {!historyLoading && historyData.records.length === 0 && (
                  <tr><td colSpan={5} className="text-center text-gray-400 py-8">No investment history found</td></tr>
                )}
                {!historyLoading && historyData.records.map((row) => (
                  <tr key={row._id}>
                    <td className="font-medium">{row.projectTitle}</td>
                    <td>{row.projectType}</td>
                    <td className="font-semibold text-blue-700">৳{Number(row.amount || 0).toLocaleString()}</td>
                    <td><span className={`badge badge-${String(row.status || '').toLowerCase()}`}>{row.status}</span></td>
                    <td>{formatDate(row.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button onClick={close} className="btn-primary w-full justify-center">Close</button>
        </div>
      </Modal>

      <Modal open={modal === 'delete'} onClose={close} title="Delete Investor">
        <div className="text-center py-2">
          <div className="h-14 w-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon className="fas fa-trash text-red-500 text-xl"></Icon>
          </div>
          <p className="text-gray-600 mb-6">Are you sure you want to deactivate <strong>{selected?.name}</strong>?</p>
          <div className="flex gap-3">
            <button onClick={handleDelete} disabled={isPending} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-medium">
              {isPending ? 'Deleting...' : 'Delete'}
            </button>
            <button onClick={close} className="btn-outline flex-1 justify-center">Cancel</button>
          </div>
        </div>
      </Modal>
    </>
  );
}

