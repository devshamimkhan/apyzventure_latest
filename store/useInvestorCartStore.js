'use client';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const MIN_DEFAULT = 1000;

const useInvestorCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addToCart: (project, quantity = 1) => {
        const numericQty = Number(quantity || 1);
        const minAmount = Number(project?.minInvestment || MIN_DEFAULT);
        const safeQty = Number.isFinite(numericQty) && numericQty >= 1 ? Math.floor(numericQty) : 1;
        const safeAmount = safeQty * minAmount;

        set((state) => {
          const exists = state.items.some((item) => item.projectId === String(project._id));
          if (exists) {
            return {
              items: state.items.map((item) => (
                item.projectId === String(project._id)
                  ? { ...item, quantity: safeQty, amount: safeAmount }
                  : item
              )),
            };
          }
          return {
            items: [
              ...state.items,
              {
                projectId: String(project._id),
                title: project.title,
                projectType: project.projectType,
                minInvestment: Number(project.minInvestment || MIN_DEFAULT),
                profitPercent: Number(project.profitPercent || 0),
                duration: Number(project.duration || 0),
                quantity: safeQty,
                amount: safeAmount,
              },
            ],
          };
        });
      },
      removeFromCart: (projectId) => {
        set((state) => ({ items: state.items.filter((item) => item.projectId !== String(projectId)) }));
      },
      updateQuantity: (projectId, quantity) => {
        const numericQty = Number(quantity || 1);
        set((state) => ({
          items: state.items.map((item) => {
            if (item.projectId !== String(projectId)) return item;
            const safeQty = Number.isFinite(numericQty) && numericQty >= 1 ? Math.floor(numericQty) : 1;
            return { ...item, quantity: safeQty, amount: safeQty * Number(item.minInvestment || MIN_DEFAULT) };
          }),
        }));
      },
      increaseQuantity: (projectId) => {
        set((state) => ({
          items: state.items.map((item) => {
            if (item.projectId !== String(projectId)) return item;
            const quantity = Number(item.quantity || 1) + 1;
            return { ...item, quantity, amount: quantity * Number(item.minInvestment || MIN_DEFAULT) };
          }),
        }));
      },
      decreaseQuantity: (projectId) => {
        set((state) => ({
          items: state.items.map((item) => {
            if (item.projectId !== String(projectId)) return item;
            const quantity = Math.max(1, Number(item.quantity || 1) - 1);
            return { ...item, quantity, amount: quantity * Number(item.minInvestment || MIN_DEFAULT) };
          }),
        }));
      },
      clearCart: () => set({ items: [] }),
      totalItems: () => get().items.length,
      totalAmount: () => get().items.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    }),
    {
      name: 'investor-project-cart-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);

export default useInvestorCartStore;
