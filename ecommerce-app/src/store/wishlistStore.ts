
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product } from "@/lib/data/products";

type WishlistState = {
  wishlist: Product[];
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (id: number) => void;
  isInWishlist: (id: number) => boolean;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      wishlist: [],

      addToWishlist: (product) => {
        const exists = get().wishlist.some(
          (item) => item.id === product.id
        );

        if (!exists) {
          set((state) => ({
            wishlist: [...state.wishlist, product],
          }));
        }
      },

      removeFromWishlist: (id) => {
        set((state) => ({
          wishlist: state.wishlist.filter(
            (item) => item.id !== id
          ),
        }));
      },

      isInWishlist: (id) => {
        return get().wishlist.some(
          (item) => item.id === id
        );
      },
    }),
    {
      name: "wishlist-storage",
    }
  )
);
