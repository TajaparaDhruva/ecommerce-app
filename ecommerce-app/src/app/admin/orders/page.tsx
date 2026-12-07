"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type OrderStatus =
  | "Placed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Return Requested"
  | "Returned";

interface OrderItem {
  name: string;
  price: number;
  quantity: number;
}

interface OrderRecord {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: OrderItem[];
  subtotal: number;
  shippingCharge: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: OrderStatus;
  createdAt: string;
}

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  Placed: ["Processing", "Cancelled"],
  Processing: ["Shipped", "Cancelled"],
  Shipped: ["Delivered"],
  Delivered: ["Return Requested"],
  Cancelled: [],
  "Return Requested": ["Returned"],
  Returned: [],
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState("");
  const [expandedOrder, setExpandedOrder] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/orders");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch orders");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateOrderStatus = async (
    orderNumber: string,
    orderStatus: OrderStatus
  ) => {
    try {
      setUpdatingOrder(orderNumber);
      setError("");
      setMessage("");

      const response = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderNumber)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ orderStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update order");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.orderNumber === orderNumber
            ? { ...order, orderStatus: data.order.orderStatus }
            : order
        )
      );

      setMessage(`Order ${orderNumber} updated successfully.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setUpdatingOrder("");
    }
  };

  const getStatusStyle = (status: OrderStatus) => {
    switch (status) {
      case "Delivered":
      case "Returned":
        return "bg-green-100 text-green-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      case "Return Requested":
        return "bg-purple-100 text-purple-700";
      case "Shipped":
        return "bg-blue-100 text-blue-700";
      case "Processing":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-orange-100 text-orange-700";
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/admin"
              className="mb-3 inline-block text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="text-3xl font-bold text-gray-900">
              Order Management
            </h1>

            <p className="mt-2 text-gray-500">
              View customer orders and manage their status.
            </p>
          </div>

          <button
            onClick={fetchOrders}
            disabled={loading}
            className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
          >
            Refresh Orders
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: "Total Orders", value: orders.length },
            {
              label: "Placed",
              value: orders.filter((order) => order.orderStatus === "Placed").length,
            },
            {
              label: "Processing",
              value: orders.filter((order) => order.orderStatus === "Processing").length,
            },
            {
              label: "Delivered",
              value: orders.filter((order) => order.orderStatus === "Delivered").length,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-gray-900">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {message && (
          <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-700">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-gray-500">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center">
            <h2 className="text-xl font-bold text-gray-900">
              No orders found
            </h2>
            <p className="mt-2 text-gray-500">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const nextStatuses =
                allowedTransitions[order.orderStatus] || [];

              const isExpanded = expandedOrder === order.orderNumber;

              return (
                <div
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                >
                  <div className="flex flex-col gap-5 p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Order Number
                      </p>

                      <h2 className="mt-1 break-all text-lg font-bold text-gray-900">
                        {order.orderNumber}
                      </h2>

                      <p className="mt-2 text-sm text-gray-500">
                        {order.customer.name} · {formatDate(order.createdAt)}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-gray-800">
                        ₹{order.totalAmount.toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <span
                        className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>

                      <select
                        value=""
                        disabled={
                          nextStatuses.length === 0 ||
                          updatingOrder === order.orderNumber
                        }
                        onChange={(event) => {
                          const nextStatus = event.target.value as OrderStatus;

                          if (nextStatus) {
                            updateOrderStatus(order.orderNumber, nextStatus);
                          }
                        }}
                        className="rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-700 outline-none focus:border-orange-500 disabled:cursor-not-allowed disabled:bg-gray-100"
                      >
                        <option value="">
                          {updatingOrder === order.orderNumber
                            ? "Updating..."
                            : nextStatuses.length
                              ? "Update Status"
                              : "No Actions Available"}
                        </option>

                        {nextStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() =>
                          setExpandedOrder(isExpanded ? "" : order.orderNumber)
                        }
                        className="rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-700"
                      >
                        {isExpanded ? "Hide Details" : "View Details"}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-gray-100 bg-gray-50 p-5">
                      <div className="grid gap-6 md:grid-cols-2">
                        <div>
                          <h3 className="mb-3 font-bold text-gray-900">
                            Customer Details
                          </h3>

                          <div className="space-y-2 text-sm text-gray-600">
                            <p>Name: {order.customer.name}</p>
                            <p>Email: {order.customer.email}</p>
                            <p>Phone: {order.customer.phone}</p>
                          </div>
                        </div>

                        <div>
                          <h3 className="mb-3 font-bold text-gray-900">
                            Shipping Address
                          </h3>

                          <p className="text-sm leading-6 text-gray-600">
                            {order.shippingAddress.address},{" "}
                            {order.shippingAddress.city},{" "}
                            {order.shippingAddress.state} -{" "}
                            {order.shippingAddress.pincode}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6">
                        <h3 className="mb-3 font-bold text-gray-900">
                          Ordered Products
                        </h3>

                        <div className="space-y-3">
                          {order.items.map((item, index) => (
                            <div
                              key={`${order._id}-${index}`}
                              className="flex flex-col justify-between gap-2 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center"
                            >
                              <div>
                                <p className="font-semibold text-gray-900">
                                  {item.name}
                                </p>
                                <p className="text-sm text-gray-500">
                                  Quantity: {item.quantity}
                                </p>
                              </div>

                              <p className="font-semibold text-gray-800">
                                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-6 grid gap-3 border-t border-gray-200 pt-5 text-sm sm:grid-cols-3">
                        <p className="text-gray-600">
                          Payment:{" "}
                          <span className="font-semibold text-gray-900">
                            {order.paymentMethod}
                          </span>
                        </p>

                        <p className="text-gray-600">
                          Payment Status:{" "}
                          <span className="font-semibold text-gray-900">
                            {order.paymentStatus}
                          </span>
                        </p>

                        <p className="text-gray-600">
                          Subtotal:{" "}
                          <span className="font-semibold text-gray-900">
                            ₹{order.subtotal.toLocaleString("en-IN")}
                          </span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}