
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, cartId, loading, loadCart } = useCartStore();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!cartId || items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.phone)) {
      setError("Phone number must contain 10 digits.");
      return;
    }

    if (!/^[0-9]{6}$/.test(form.pincode)) {
      setError("Pincode must contain 6 digits.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cartId,
          customer: {
            name: form.name,
            email: form.email,
            phone: form.phone,
          },
          shippingAddress: {
            address: form.address,
            city: form.city,
            state: form.state,
            pincode: form.pincode,
          },
          paymentMethod: "COD",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to place your order.");
      }

      router.push(
        `/orders/success?orderNumber=${encodeURIComponent(data.order.orderNumber)}`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="font-semibold text-gray-700">Loading checkout...</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50">
        <span className="text-6xl">🛒</span>
        <h1 className="text-2xl font-bold text-gray-900">
          Your cart is empty
        </h1>
        <Link
          href="/products"
          className="rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
        >
          Browse Products
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f9fc] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-orange-500"
          >
            ← Back to Cart
          </Link>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Checkout
          </h1>

          <p className="mt-2 text-gray-500">
            Complete your details to place your order.
          </p>
        </div>

        <div className="grid items-start gap-7 lg:grid-cols-3">
          <form
            onSubmit={handleSubmit}
            className="space-y-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2"
          >
            <section>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-lg">
                  👤
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Customer Information
                  </h2>
                  <p className="text-sm text-gray-500">
                    Enter your contact details
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                  required
                  className={inputClass}
                />

                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email Address"
                  required
                  className={inputClass}
                />

                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit Phone Number"
                  maxLength={10}
                  required
                  className={`${inputClass} sm:col-span-2`}
                />
              </div>
            </section>

            <div className="border-t border-gray-100" />

            <section>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-lg">
                  📍
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Shipping Address
                  </h2>
                  <p className="text-sm text-gray-500">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House No. / Street Address"
                  required
                  className={`${inputClass} sm:col-span-2`}
                />

                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="City"
                  required
                  className={inputClass}
                />

                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="State"
                  required
                  className={inputClass}
                />

                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="6-digit Pincode"
                  maxLength={6}
                  required
                  className={inputClass}
                />
              </div>
            </section>

            <div className="border-t border-gray-100" />

            <section>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-lg">
                  💳
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Payment Method
                  </h2>
                  <p className="text-sm text-gray-500">
                    Choose how you want to pay
                  </p>
                </div>
              </div>

              <div className="rounded-xl border-2 border-orange-400 bg-orange-50/50 p-5">
                <div className="flex items-center gap-4">
                  <input
                    type="radio"
                    checked
                    readOnly
                    className="h-5 w-5 accent-orange-500"
                  />

                  <div className="flex-1">
                    <p className="font-bold text-gray-900">
                      Cash on Delivery
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      Pay when your order arrives.
                    </p>
                  </div>

                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                    Available
                  </span>
                </div>
              </div>
            </section>

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-orange-500 px-6 py-4 font-bold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Placing Your Order..." : "Place Order →"}
            </button>

            <p className="text-center text-xs text-gray-400">
              Your order will be placed securely with Cash on Delivery.
            </p>
          </form>

          <aside className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm lg:sticky lg:top-8">
            <h2 className="text-xl font-bold text-gray-900">
              Order Summary
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {items.length} product(s) in your cart
            </p>

            <div className="mt-6 space-y-5">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-2xl ${item.color}`}
                    >
                      {item.emoji}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                  </div>

                  <p className="shrink-0 text-sm font-bold text-gray-900">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>

            <div className="my-6 border-t border-gray-100" />

            <div className="space-y-4 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className="font-semibold text-green-600">
                  Free
                </span>
              </div>
            </div>

            <div className="my-6 border-t border-gray-100" />

            <div className="flex items-center justify-between">
              <span className="text-lg font-bold text-gray-900">
                Total
              </span>
              <span className="text-2xl font-extrabold text-orange-500">
                ₹{subtotal.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="mt-6 rounded-xl bg-gray-50 p-4">
              <p className="text-sm font-semibold text-gray-800">
                🚚 Free Shipping
              </p>
              <p className="mt-1 text-xs text-gray-500">
                No additional delivery charges.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
