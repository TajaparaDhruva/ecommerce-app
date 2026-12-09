"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getProductImage } from "@/lib/data/products";
import { useCartStore } from "@/store/cartStore";
import { CheckoutFormValues, checkoutSchema } from "@/lib/validations";
import {
  CartIcon,
  CreditCardIcon,
  MapPinIcon,
  TruckIcon,
  UserIcon,
} from "@/components/Icons";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, cartId, loading, loadCart } = useCartStore();

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  useEffect(() => {
    loadCart(Boolean(session?.user));
  }, [loadCart, session?.user]);

  useEffect(() => {
    if (session?.user?.name && !getValues("name")) {
      setValue("name", session.user.name);
    }
    if (session?.user?.email && !getValues("email")) {
      setValue("email", session.user.email);
    }
  }, [session?.user, getValues, setValue]);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  const onSubmit = async (values: CheckoutFormValues) => {
    setServerError("");

    if (items.length === 0) {
      setServerError("Your cart is empty.");
      return;
    }

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cartId,
          customer: {
            name: values.name,
            email: values.email,
            phone: values.phone,
          },
          shippingAddress: {
            address: values.address,
            city: values.city,
            state: values.state,
            pincode: values.pincode,
          },
          paymentMethod: "COD",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to place your order.");
      }

      await loadCart(true);

      router.push(
        `/orders/success?orderNumber=${encodeURIComponent(data.order.orderNumber)}`
      );
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Something went wrong."
      );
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
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-orange-500">
          <CartIcon className="h-8 w-8" />
        </div>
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
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2"
          >
            <section>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <UserIcon className="h-5 w-5" />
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
                <div>
                  <input
                    {...register("name")}
                    placeholder="Full Name"
                    className={inputClass}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    type="email"
                    {...register("email")}
                    placeholder="Email Address"
                    className={inputClass}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <input
                    type="tel"
                    {...register("phone")}
                    placeholder="10-digit Phone Number"
                    maxLength={10}
                    className={inputClass}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <div className="border-t border-gray-100" />

            <section>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <MapPinIcon className="h-5 w-5" />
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
                <div className="sm:col-span-2">
                  <input
                    {...register("address")}
                    placeholder="House No. / Street Address"
                    className={inputClass}
                  />
                  {errors.address && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.address.message}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    {...register("city")}
                    placeholder="City"
                    className={inputClass}
                  />
                  {errors.city && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    {...register("state")}
                    placeholder="State"
                    className={inputClass}
                  />
                  {errors.state && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.state.message}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    {...register("pincode")}
                    placeholder="6-digit Pincode"
                    maxLength={6}
                    className={inputClass}
                  />
                  {errors.pincode && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.pincode.message}
                    </p>
                  )}
                </div>
              </div>
            </section>

            <div className="border-t border-gray-100" />

            <section>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <CreditCardIcon className="h-5 w-5" />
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

            {serverError && (
              <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-orange-500 px-6 py-4 font-bold text-white shadow-lg shadow-orange-100 transition hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Placing Your Order..." : "Place Order →"}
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
                      className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl ${item.color}`}
                    >
                      <img
                        src={getProductImage(item)}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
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
              <p className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                <TruckIcon className="h-4 w-4 text-orange-500" />
                <span>Free Shipping</span>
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
