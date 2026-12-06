
import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "@/lib/data/products";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProductDetails({ params }: Props) {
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

          <div
            className={`flex min-h-100px items-center justify-center rounded-2xl ${product.color}`}
          >
            <span className="text-[150px]">
              {product.emoji}
            </span>
          </div>

          <div className="flex flex-col justify-center">

            <p className="font-semibold uppercase tracking-wider text-orange-500">
              {product.category}
            </p>

            <h1 className="mt-4 text-4xl font-extrabold">
              {product.name}
            </h1>

            <p className="mt-4 text-yellow-500">
              ★ {product.rating} / 5
            </p>

            <div className="mt-6 flex items-center gap-4">
              <span className="text-3xl font-bold">
                ₹{product.price.toLocaleString("en-IN")}
              </span>

              <span className="text-xl text-gray-400 line-through">
                ₹{product.oldPrice.toLocaleString("en-IN")}
              </span>
            </div>

            <p className="mt-6 leading-7 text-gray-600">
              {product.description}
            </p>

            <div className="mt-8 flex gap-4">
              <button className="flex-1 rounded-xl bg-orange-500 px-6 py-4 font-semibold text-white hover:bg-orange-600">
                Add to Cart
              </button>

              <button className="rounded-xl border border-gray-300 px-6 py-4 text-xl hover:bg-gray-100">
                ♡
              </button>
            </div>

            <div className="mt-8 space-y-3 border-t pt-6 text-sm text-gray-500">
              <p>✓ Quality checked product</p>
              <p>✓ Secure shopping experience</p>
              <p>✓ Customer support available</p>
            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
