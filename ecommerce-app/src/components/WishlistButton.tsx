"use client";

import { Product } from "@/lib/data/products";
import { useWishlistStore } from "@/store/wishlistStore";
import { HeartIcon } from "@/components/Icons";

type Props = {
  product: Product;
};

export default function WishlistButton({ product }: Props) {
  const addToWishlist = useWishlistStore(
    (state) => state.addToWishlist
  );

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist
  );

  const isInWishlist = useWishlistStore(
    (state) => state.isInWishlist
  );

  const saved = isInWishlist(product.id);

  return (
    <button
      onClick={() =>
        saved
          ? removeFromWishlist(product.id)
          : addToWishlist(product)
      }
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-6 py-4 font-semibold transition hover:bg-gray-100"
    >
      <HeartIcon
        filled={saved}
        className={`h-5 w-5 ${saved ? "text-red-500" : "text-gray-700"}`}
      />
      <span>{saved ? "Remove from Wishlist" : "Add to Wishlist"}</span>
    </button>
  );
}
