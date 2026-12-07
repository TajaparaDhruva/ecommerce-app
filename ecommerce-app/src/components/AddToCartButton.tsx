
"use client";

import { useState } from "react";
import { Product } from "@/lib/data/products";
import { useCartStore } from "@/store/cartStore";

type Props = {
  product: Product;
};

export default function AddToCartButton({ product }: Props) {
  const addToCart = useCartStore((state) => state.addToCart);
  const [loading, setLoading] = useState(false);

  const handleAddToCart = async () => {
    try {
      setLoading(true);
      await addToCart(product);
      alert("Product added to cart successfully!");
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Unable to add product"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleAddToCart}
      disabled={loading}
      className="flex-1 rounded-xl bg-orange-500 px-6 py-4 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Adding..." : "Add to Cart"}
    </button>
  );
}
