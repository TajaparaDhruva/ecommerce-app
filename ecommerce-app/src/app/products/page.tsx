
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Product } from "@/lib/data/products";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/products");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load products");
        }

        setProducts(data.products);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-semibold text-gray-600">
          Loading products...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-lg font-semibold text-red-500">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white"
        >
          Try Again
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">

        <div className="mb-10">
          <p className="font-semibold uppercase tracking-wider text-orange-500">
            Our Collection
          </p>

          <h1 className="mt-2 text-4xl font-extrabold text-gray-900">
            Explore Products
          </h1>

          <p className="mt-3 text-gray-500">
            Discover products selected just for you.
          </p>
        </div>

        <p className="mb-6 text-sm text-gray-500">
          {products.length} products found
        </p>

        {products.length === 0 ? (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <p className="text-5xl">📦</p>

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              No Products Available
            </h2>

            <p className="mt-2 text-gray-500">
              Products will appear here once they are added.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {products.map((product) => (
              <div
                key={product._id || product.id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className={`flex h-56 items-center justify-center ${product.color}`}
                >
                  <span className="text-8xl">
                    {product.emoji}
                  </span>
                </div>

                <div className="p-5">

                  <p className="text-sm font-semibold text-orange-500">
                    {product.category}
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-gray-900">
                    {product.name}
                  </h2>

                  <p className="mt-2 text-yellow-500">
                    ★ {product.rating} / 5
                  </p>

                  <div className="mt-4 flex items-center gap-3">
                    <span className="text-xl font-bold text-gray-900">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>

                    <span className="text-sm text-gray-400 line-through">
                      ₹{product.oldPrice.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <Link
                    href={`/products/${product.id}`}
                    className="mt-5 block rounded-xl bg-orange-500 px-4 py-3 text-center font-semibold text-white transition hover:bg-orange-600"
                  >
                    View Product
                  </Link>

                </div>
              </div>
            ))}

          </div>
        )}
      </div>
    </main>
  );
}
