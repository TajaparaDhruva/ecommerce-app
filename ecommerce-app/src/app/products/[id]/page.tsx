"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Product } from "@/lib/data/products";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";

export default function ProductDetails() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/products/${params.id}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Product not found"
          );
        }

        setProduct(data.product);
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

    if (params.id) {
      fetchProduct();
    }
  }, [params.id]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-semibold text-gray-600">
          Loading product details...
        </p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900">
          Product Not Found
        </h1>

        <p className="text-gray-500">
          {error || "This product does not exist."}
        </p>

        <Link
          href="/products"
          className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Back to Products
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/products"
          className="font-medium text-orange-500 hover:underline"
        >
          ← Back to Products
        </Link>

        <div className="mt-8 grid gap-12 rounded-3xl bg-white p-8 shadow-sm md:grid-cols-2">

          <div
            className={`flex min-h-100px items-center justify-center rounded-2xl ${product.color}`}
          >
            <span className="text-[150px]">
              {product.emoji}
            </span>
          </div>

          <div className="flex flex-col justify-center">

            <p className="font-semibold uppercase text-orange-500">
              {product.category}
            </p>

            <h1 className="mt-4 text-4xl font-extrabold text-gray-900">
              {product.name}
            </h1>

            <p className="mt-4 text-yellow-500">
              ★ {product.rating} / 5
            </p>

            <div className="mt-6 flex items-center gap-4">
              <span className="text-3xl font-bold text-gray-900">
                ₹{product.price.toLocaleString("en-IN")}
              </span>

              <span className="text-xl text-gray-400 line-through">
                ₹{product.oldPrice.toLocaleString("en-IN")}
              </span>
            </div>

            <p className="mt-6 leading-7 text-gray-600">
              {product.description}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <AddToCartButton product={product} />

              <WishlistButton product={product} />
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
