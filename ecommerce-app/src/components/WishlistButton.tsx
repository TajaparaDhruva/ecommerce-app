
"use client";

import { Product } from "@/lib/data/products";
import { useWishlistStore } from "@/store/wishlistStore";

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
      className="rounded-xl border border-gray-300 px-6 py-4 font-semibold transition hover:bg-gray-100"
    >
      {saved ? "❤️ Remove from Wishlist" : "♡ Add to Wishlist"}
    </button>
  );
}
