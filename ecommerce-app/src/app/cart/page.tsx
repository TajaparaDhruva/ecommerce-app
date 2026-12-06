
"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

export default function CartPage() {
  const {
    items,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  } = useCartStore();

  const totalPrice = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  if (items.length === 0) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center px-6">
        <span className="text-7xl">🛒</span>

        <h1 className="mt-6 text-3xl font-bold">
          Your Cart is Empty
        </h1>

        <p className="mt-3 text-gray-500">
          You haven't added any products yet.
        </p>

        <Link
          href="/products"
          className="mt-6 rounded-xl bg-orange-500 px-8 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Start Shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">

        <h1 className="text-3xl font-extrabold">
          Shopping Cart
        </h1>

        <p className="mt-2 text-gray-500">
          {items.length} different product(s) in your cart
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-3">

          {/* Cart Items */}
          <div className="space-y-5 lg:col-span-2">

            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div
                  className={`flex h-28 w-full items-center justify-center rounded-xl text-5xl sm:w-28 ${item.color}`}
                >
                  {item.emoji}
                </div>

                <div className="flex-1">
                  <p className="text-sm text-gray-400">
                    {item.category}
                  </p>

                  <h2 className="mt-1 text-lg font-bold">
                    {item.name}
                  </h2>

                  <p className="mt-2 font-semibold">
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>

                  <div className="mt-4 flex items-center gap-3">
                    <button
                      onClick={() => decreaseQuantity(item.id)}
                      className="h-8 w-8 rounded-lg border hover:bg-gray-100"
                    >
                      -
                    </button>

                    <span className="font-semibold">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() => increaseQuantity(item.id)}
                      className="h-8 w-8 rounded-lg border hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex flex-row items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="font-bold">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-sm font-medium text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}

          </div>

          {/* Order Summary */}
          <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">
              Order Summary
            </h2>

            <div className="mt-6 flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>₹{totalPrice.toLocaleString("en-IN")}</span>
            </div>

            <div className="mt-4 flex justify-between text-gray-500">
              <span>Shipping</span>
              <span className="font-semibold text-green-600">
                Free
              </span>
            </div>

            <div className="my-6 border-t" />

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>
                ₹{totalPrice.toLocaleString("en-IN")}
              </span>
            </div>

            <button
              onClick={() => alert("Checkout will be implemented next.")}
              className="mt-7 w-full rounded-xl bg-orange-500 py-4 font-semibold text-white hover:bg-orange-600"
            >
              Proceed to Checkout
            </button>

            <button
              onClick={clearCart}
              className="mt-3 w-full rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-500 hover:bg-red-50"
            >
              Clear Cart
            </button>

            <Link
              href="/products"
              className="mt-5 block text-center text-sm text-gray-500 hover:text-orange-500"
            >
              Continue Shopping
            </Link>
          </aside>

        </div>
      </div>
    </main>
  );
}
