
"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "@/lib/data/products";

export type CartItem = Product & {
  quantity: number;
};

type CartState = {
  cartId: string;
  items: CartItem[];
  loading: boolean;
  addToCart: (product: Product) => Promise<void>;
  loadCart: () => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  clearCart: () => Promise<void>;
};

type CartResponse = {
  success: boolean;
  message?: string;
  cart?: {
    items: {
      product: Product;
      quantity: number;
    }[];
  };
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cartId: "",
      items: [],
      loading: false,

      loadCart: async () => {
        const { cartId } = get();

        if (!cartId) return;

        set({ loading: true });

        try {
          const response = await fetch(
            `/api/cart?cartId=${encodeURIComponent(cartId)}`
          );

          const data: CartResponse = await response.json();

          if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to load cart");
          }

          const items = (data.cart?.items || []).map((item) => ({
            ...item.product,
            quantity: item.quantity,
          }));

          set({ items });
        } finally {
          set({ loading: false });
        }
      },

      addToCart: async (product) => {
        let { cartId } = get();

        if (!cartId) {
          cartId = crypto.randomUUID();
          set({ cartId });
        }

        const response = await fetch("/api/cart", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            cartId,
            productId: product.id,
            quantity: 1,
          }),
        });

        const data: CartResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to add product");
        }

        await get().loadCart();
      },

      updateQuantity: async (productId, quantity) => {
        const { cartId } = get();

        if (!cartId || quantity < 1) return;

        const response = await fetch("/api/cart", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            cartId,
            productId,
            quantity,
          }),
        });

        const data: CartResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to update cart");
        }

        await get().loadCart();
      },

      removeFromCart: async (productId) => {
        const { cartId } = get();

        if (!cartId) return;

        const response = await fetch("/api/cart", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            cartId,
            productId,
          }),
        });

        const data: CartResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to remove product");
        }

        await get().loadCart();
      },

      clearCart: async () => {
        const { cartId } = get();

        if (!cartId) return;

        const response = await fetch("/api/cart", {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ cartId }),
        });

        const data: CartResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to clear cart");
        }

        set({ items: [] });
      },
    }),
    {
      name: "cart-storage",
      partialize: (state) => ({
        cartId: state.cartId,
        items: state.items,
      }),
    }
  )
);
