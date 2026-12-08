"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "@/lib/data/products";

export type CartItem = Product & {
  quantity: number;
};

type CartResponse = {
  success: boolean;
  message?: string;
  cart?: {
    cartId?: string;
    items: {
      product: Product | null;
      quantity: number;
    }[];
  };
};

type CartState = {
  cartId: string;
  items: CartItem[];
  loading: boolean;
  addToCart: (product: Product) => Promise<void>;
  loadCart: (isAuthenticated?: boolean) => Promise<void>;
  syncCart: () => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  resetLocalCart: () => void;
};

function mapCartItems(
  items?: { product: Product | null; quantity: number }[]
): CartItem[] {
  return (items || [])
    .filter(
      (item): item is { product: Product; quantity: number } =>
        Boolean(item.product)
    )
    .map((item) => ({
      ...item.product,
      quantity: item.quantity,
    }));
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cartId: "",
      items: [],
      loading: false,

      loadCart: async (isAuthenticated = false) => {
        const { cartId } = get();

        if (!cartId && !isAuthenticated) return;

        set({ loading: true });

        try {
          const query = cartId ? `?cartId=${encodeURIComponent(cartId)}` : "";
          const response = await fetch(`/api/cart${query}`);

          const data: CartResponse = await response.json();

          if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to load cart");
          }

          set({
            cartId: data.cart?.cartId || cartId,
            items: mapCartItems(data.cart?.items),
          });
        } finally {
          set({ loading: false });
        }
      },

      syncCart: async () => {
        const { cartId } = get();

        set({ loading: true });

        try {
          const response = await fetch("/api/cart/sync", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ cartId }),
          });

          const data: CartResponse = await response.json();

          if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to sync cart");
          }

          set({
            cartId: data.cart?.cartId || cartId,
            items: mapCartItems(data.cart?.items),
          });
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

        set({
          cartId: data.cart?.cartId || cartId,
          items: mapCartItems(data.cart?.items),
        });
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

        set({
          cartId: data.cart?.cartId || cartId,
          items: mapCartItems(data.cart?.items),
        });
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

        set({
          cartId: data.cart?.cartId || cartId,
          items: mapCartItems(data.cart?.items),
        });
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

      resetLocalCart: () => {
        set({ cartId: "", items: [] });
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
