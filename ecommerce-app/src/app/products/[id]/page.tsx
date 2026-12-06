
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { products } from "@/lib/data/products";
import AddToCartButton from "@/components/AddToCartButton";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function ProductContent({ params }: Props) {
  const { id } = await params;

  const product = products.find(
    (item) => item.id === Number(id)
  );

  if (!product) {
    notFound();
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

          {/* Product Image */}
          <div
            className={`flex min-h-[400px] items-center justify-center rounded-2xl ${product.color}`}
          >
            <span className="text-[150px]">
              {product.emoji}
            </span>
          </div>

          {/* Product Information */}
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

            {/* Price */}
            <div className="mt-6 flex items-center gap-4">

              <span className="text-3xl font-bold text-gray-900">
                ₹{product.price.toLocaleString("en-IN")}
              </span>

              <span className="text-xl text-gray-400 line-through">
                ₹{product.oldPrice.toLocaleString("en-IN")}
              </span>

            </div>

            {/* Description */}
            <p className="mt-6 leading-7 text-gray-600">
              {product.description}
            </p>

            {/* Add to Cart */}
            <div className="mt-8">
              <AddToCartButton product={product} />
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductDetails({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Loading product details...
        </div>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
