"use client";

import { useEffect } from "react";
import Link from "next/link";
import { getProductImage } from "@/lib/data/products";
import { useCartStore } from "@/store/cartStore";
import { CartIcon } from "@/components/Icons";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const loading = useCartStore((state) => state.loading);
  const loadCart = useCartStore((state) => state.loadCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const clearCart = useCartStore((state) => state.clearCart);

  useEffect(() => {
    loadCart().catch((error) => {
      console.error("Cart loading error:", error);
    });
  }, [loadCart]);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const handleAction = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Cart operation failed");
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="font-semibold text-gray-600">Loading your cart...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-extrabold text-gray-900">Shopping Cart</h1>

        <p className="mt-2 text-gray-500">Review your selected products</p>

        {items.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-orange-500">
              <CartIcon className="h-8 w-8" />
            </div>

            <h2 className="mt-5 text-2xl font-bold">Your Cart is Empty</h2>

            <p className="mt-2 text-gray-500">
              Start shopping and add products to your cart.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-block rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <div
                    className={`h-32 w-full overflow-hidden rounded-xl sm:w-32 ${item.color}`}
                  >
                    <img
                      src={getProductImage(item)}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <p className="text-sm text-orange-500">{item.category}</p>

                    <h2 className="mt-1 text-lg font-bold">{item.name}</h2>

                    <p className="mt-2 font-semibold">
                      ₹{item.price.toLocaleString("en-IN")}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        onClick={() =>
                          handleAction(() =>
                            updateQuantity(item.id, item.quantity - 1),
                          )
                        }
                        disabled={item.quantity <= 1}
                        className="rounded-lg border px-3 py-1 disabled:opacity-40"
                      >
                        −
                      </button>

                      <span className="font-semibold">{item.quantity}</span>

                      <button
                        onClick={() =>
                          handleAction(() =>
                            updateQuantity(item.id, item.quantity + 1),
                          )
                        }
                        className="rounded-lg border px-3 py-1"
                      >
                        +
                      </button>

                      <button
                        onClick={() =>
                          handleAction(() => removeFromCart(item.id))
                        }
                        className="ml-2 text-sm font-semibold text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <p className="font-bold">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}

              <button
                onClick={() => handleAction(clearCart)}
                className="font-semibold text-red-500 hover:underline"
              >
                Clear Cart
              </button>
            </div>

            <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">Order Summary</h2>

              <div className="mt-6 flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>

              <div className="mt-4 flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="font-semibold text-green-600">Free</span>
              </div>

              <div className="my-6 border-t" />

              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>

              <Link
                href="/checkout"
                className="mt-7 block w-full rounded-xl bg-orange-500 px-6 py-4 text-center font-semibold text-white transition hover:bg-orange-600"
              >
                Proceed to Checkout
              </Link>

              <Link
                href="/products"
                className="mt-4 block text-center text-sm font-semibold text-orange-500 hover:underline"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
