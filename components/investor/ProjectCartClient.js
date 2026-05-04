'use client';
import Icon from '@/components/Icon';
import Link from 'next/link';
import toast from 'react-hot-toast';
import useInvestorCartStore from '@/store/useInvestorCartStore';

export default function ProjectCartClient() {
  const items = useInvestorCartStore((state) => state.items);
  const updateQuantity = useInvestorCartStore((state) => state.updateQuantity);
  const increaseQuantity = useInvestorCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useInvestorCartStore((state) => state.decreaseQuantity);
  const removeFromCart = useInvestorCartStore((state) => state.removeFromCart);
  const clearCart = useInvestorCartStore((state) => state.clearCart);
  const normalizedItems = items.map((item) => {
    const sharePrice = Number(item.minInvestment || 0);
    const quantity = Math.max(1, Math.floor(Number(item.quantity || (Number(item.amount || 0) / Math.max(1, sharePrice)) || 1)));
    const amount = sharePrice * quantity;
    return { ...item, quantity, amount, sharePrice };
  });
  const totalAmount = normalizedItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#103456]">Project Cart</h1>
          <p className="text-sm text-blue-400 mt-1">Review selected projects and set amounts before checkout.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/investor/investment-projects" className="btn-outline">
            <Icon className="fas fa-arrow-left"></Icon> Add More Projects
          </Link>
          <button
            type="button"
            className="action-btn action-delete"
            disabled={!items.length}
            onClick={() => {
              clearCart();
              toast.success('Cart cleared');
            }}
          >
            <Icon className="fas fa-trash"></Icon> Clear Cart
          </button>
        </div>
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-blue-100">
          <h3 className="font-semibold text-[#1a304c]">Selected Projects</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Type</th>
                <th>Profit %</th>
                <th>Duration</th>
                <th>Share Price</th>
                <th>Shares</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-gray-400 py-10">Cart is empty. Add projects to continue.</td>
                </tr>
              )}
              {normalizedItems.map((item) => (
                <tr key={item.projectId}>
                  <td className="font-medium">{item.title}</td>
                  <td>{item.projectType}</td>
                  <td>{item.projectType === 'Murabaha' ? `${Number(item.profitPercent || 0)}%` : 'At Maturity'}</td>
                  <td>{Number(item.duration || 0)} months</td>
                  <td>৳{Number(item.sharePrice || 0).toLocaleString()}</td>
                  <td className="w-[220px]">
                    <div className="flex items-center gap-2">
                      <button type="button" className="action-btn bg-slate-100 text-slate-700" onClick={() => decreaseQuantity(item.projectId)}>
                        <Icon className="fas fa-minus"></Icon>
                      </button>
                      <input
                        type="number"
                        className="form-input text-center"
                        min={1}
                        step={1}
                        value={Number(item.quantity || 1)}
                        onChange={(event) => updateQuantity(item.projectId, Number(event.target.value || 1))}
                      />
                      <button type="button" className="action-btn bg-slate-100 text-slate-700" onClick={() => increaseQuantity(item.projectId)}>
                        <Icon className="fas fa-plus"></Icon>
                      </button>
                    </div>
                  </td>
                  <td className="font-semibold text-blue-700">৳{Number(item.amount || 0).toLocaleString()}</td>
                  <td>
                    <button type="button" className="action-btn action-delete" onClick={() => removeFromCart(item.projectId)}>
                      <Icon className="fas fa-trash"></Icon> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-blue-500">Total Projects: {items.length}</p>
          <p className="text-xl font-semibold text-[#103456]">Total Amount: ৳{totalAmount.toLocaleString()}</p>
        </div>
        <Link
          href={items.length ? '/investor/checkout' : '/investor/investment-projects'}
          className={`btn-primary ${items.length ? '' : 'opacity-60 pointer-events-none'}`}
        >
          <Icon className="fas fa-check-circle"></Icon> Proceed to Checkout
        </Link>
      </div>
    </div>
  );
}
