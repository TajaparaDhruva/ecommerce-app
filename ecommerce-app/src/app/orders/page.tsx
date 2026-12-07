
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

type OrderItem = {
  name: string;
  price: number;
  quantity: number;
};

type CustomerOrder = {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  shippingCharge: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
};

export default function OrdersPage() {
  const cartId = useCartStore((state) => state.cartId);

  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!cartId) {
      setOrders([]);
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/orders/my?cartId=${encodeURIComponent(cartId)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch orders.");
        }

        setOrders(data.orders || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [cartId]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="font-semibold text-gray-600">
          Loading your orders...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f9fc] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            href="/"
            className="text-sm font-semibold text-gray-500 hover:text-orange-500"
          >
            ← Back to Home
          </Link>

          <h1 className="mt-5 text-3xl font-extrabold text-gray-900">
            My Orders
          </h1>

          <p className="mt-2 text-gray-500">
            View and track your previous purchases.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        {!error && orders.length === 0 && (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="text-6xl">📦</div>

            <h2 className="mt-5 text-2xl font-bold text-gray-900">
              No Orders Yet
            </h2>

            <p className="mt-2 text-gray-500">
              Your orders will appear here after you make a purchase.
            </p>

            <Link
              href="/products"
              className="mt-7 inline-block rounded-xl bg-orange-500 px-6 py-3 font-bold text-white hover:bg-orange-600"
            >
              Start Shopping
            </Link>
          </div>
        )}

        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              <div className="flex flex-col gap-4 border-b border-gray-100 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Order Number
                  </p>

                  <h2 className="mt-1 break-all text-lg font-bold text-gray-900">
                    {order.orderNumber}
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    Placed on{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>

                  <Link
                    href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                    className="mt-3 inline-block text-sm font-bold text-orange-500 hover:text-orange-600 hover:underline"
                  >
                    View Order Details →
                  </Link>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-700">
                    {order.orderStatus}
                  </span>

                  <span className="rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-700">
                    {order.paymentMethod}
                  </span>
                </div>
              </div>

              <div className="space-y-4 p-6">
                {order.items.map((item, index) => (
                  <div
                    key={`${order._id}-${index}`}
                    className="flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-gray-900">
                        {item.name}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        ₹{item.price.toLocaleString("en-IN")} × {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 font-semibold text-gray-900">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 border-t border-gray-100 bg-gray-50 p-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-gray-500">
                  Payment Status:{" "}
                  <span className="font-semibold text-gray-800">
                    {order.paymentStatus}
                  </span>
                </p>

                <p className="text-lg font-extrabold text-gray-900">
                  Total: ₹{order.totalAmount.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
