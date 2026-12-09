"use client";

import Link from "next/link";
import { getProductImage } from "@/lib/data/products";
import { useWishlistStore } from "@/store/wishlistStore";
import { HeartIcon } from "@/components/Icons";

export default function WishlistPage() {
  const wishlist = useWishlistStore(
    (state) => state.wishlist
  );

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist
  );

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">

        <h1 className="flex items-center gap-3 text-3xl font-bold text-gray-900">
          <span>My Wishlist</span>
          <HeartIcon filled className="h-7 w-7 text-red-500" />
        </h1>

        <p className="mt-2 text-gray-500">
          Your saved favorite products
        </p>

        {wishlist.length === 0 ? (
          <div className="mt-12 rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <HeartIcon className="h-7 w-7" />
            </div>

            <h2 className="mt-4 text-xl font-bold">
              Your Wishlist is Empty
            </h2>

            <p className="mt-2 text-gray-500">
              Save products you love and find them here.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-block rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {wishlist.map((product) => (
              <div
                key={product.id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                <div
                  className={`h-56 overflow-hidden ${product.color}`}
                >
                  <img
                    src={getProductImage(product)}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="p-5">

                  <p className="text-sm font-medium text-orange-500">
                    {product.category}
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-gray-900">
                    {product.name}
                  </h2>

                  <p className="mt-3 text-xl font-bold">
                    ₹{product.price.toLocaleString("en-IN")}
                  </p>

                  <div className="mt-5 flex gap-3">

                    <Link
                      href={`/products/${product.id}`}
                      className="flex-1 rounded-lg bg-orange-500 px-4 py-3 text-center font-semibold text-white hover:bg-orange-600"
                    >
                      View Product
                    </Link>

                    <button
                      onClick={() =>
                        removeFromWishlist(product.id)
                      }
                      className="rounded-lg border border-red-200 px-4 py-3 font-semibold text-red-500 hover:bg-red-50"
                    >
                      Remove
                    </button>

                  </div>
                </div>
              </div>
            ))}

          </div>
        )}
      </div>
    </main>
  );
}
