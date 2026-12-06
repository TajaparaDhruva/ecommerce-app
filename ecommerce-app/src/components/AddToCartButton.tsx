
"use client";

import { useCartStore } from "@/store/cartStore";
import type { Product } from "@/lib/data/products";

type Props = {
  product: Product;
};

export default function AddToCartButton({ product }: Props) {
  const addToCart = useCartStore((state) => state.addToCart);

  return (
    <button
      onClick={() => addToCart(product)}
      className="flex-1 rounded-xl bg-orange-500 px-6 py-4 font-semibold text-white transition hover:bg-orange-600"
    >
      Add to Cart
    </button>
  );
}
