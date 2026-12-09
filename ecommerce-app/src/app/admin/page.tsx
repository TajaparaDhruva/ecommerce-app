"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BagIcon,
  BanknoteIcon,
  ChartIcon,
  CheckCircleIcon,
  PackageIcon,
  UsersIcon,
} from "@/components/Icons";

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  deliveredRevenue: number;
}

interface RevenueSummary {
  today: number;
  yesterday: number;
  thisWeek: number;
  lastWeek: number;
}

interface RecentOrder {
  _id: string;
  orderNumber: string;
  customer?: {
    name?: string;
  };
  totalAmount: number;
  orderStatus: string;
  createdAt: string;
}

interface StockAlert {
  _id: string;
  id: number;
  name: string;
  category: string;
  stock: number;
}

interface DashboardData {
  stats: DashboardStats;
  revenueSummary: RevenueSummary;
  recentOrders: RecentOrder[];
  stockAlerts: StockAlert[];
}

const initialStats: DashboardStats = {
  totalProducts: 0,
  totalOrders: 0,
  totalCustomers: 0,
  deliveredRevenue: 0,
};

const initialRevenueSummary: RevenueSummary = {
  today: 0,
  yesterday: 0,
  thisWeek: 0,
  lastWeek: 0,
};

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData>({
    stats: initialStats,
    revenueSummary: initialRevenueSummary,
    recentOrders: [],
    stockAlerts: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await fetch("/api/admin/dashboard");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load dashboard");
        }

        setData({
          stats: result.stats || initialStats,
          revenueSummary: result.revenueSummary || initialRevenueSummary,
          recentOrders: result.recentOrders || [],
          stockAlerts: result.stockAlerts || [],
        });
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString("en-IN")}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-700";
      case "Cancelled":
      case "Returned":
        return "bg-red-100 text-red-700";
      case "Shipped":
        return "bg-blue-100 text-blue-700";
      case "Processing":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-orange-100 text-orange-700";
    }
  };

  const outOfStockProducts = data.stockAlerts.filter(
    (product) => product.stock <= 0
  );

  const lowStockProducts = data.stockAlerts.filter(
    (product) => product.stock > 0 && product.stock <= 5
  );

  const statCards = [
    {
      title: "Total Products",
      value: data.stats.totalProducts,
      icon: <PackageIcon className="h-6 w-6 text-blue-600" />,
      description: "Products in your store",
      color: "bg-blue-50",
    },
    {
      title: "Total Orders",
      value: data.stats.totalOrders,
      icon: <BagIcon className="h-6 w-6 text-purple-600" />,
      description: "Orders received",
      color: "bg-purple-50",
    },
    {
      title: "Total Customers",
      value: data.stats.totalCustomers,
      icon: <UsersIcon className="h-6 w-6 text-green-600" />,
      description: "Registered customers",
      color: "bg-green-50",
    },
    {
      title: "Net Revenue",
      value: formatCurrency(data.stats.deliveredRevenue),
      icon: <BanknoteIcon className="h-6 w-6 text-orange-600" />,
      description: "Delivered sales minus refunds",
      color: "bg-orange-50",
    },
  ];

  const revenueCards = [
    {
      title: "Today's Revenue",
      value: formatCurrency(data.revenueSummary.today),
      description: "Net revenue today",
    },
    {
      title: "Yesterday's Revenue",
      value: formatCurrency(data.revenueSummary.yesterday),
      description: "Net revenue yesterday",
    },
    {
      title: "This Week's Revenue",
      value: formatCurrency(data.revenueSummary.thisWeek),
      description: "Monday to today",
    },
    {
      title: "Last Week's Revenue",
      value: formatCurrency(data.revenueSummary.lastWeek),
      description: "Previous Monday to Sunday",
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
          <p className="mt-4 font-medium text-gray-600">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="font-semibold text-red-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-orange-500 px-5 py-2 text-white hover:bg-orange-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold uppercase tracking-wider text-orange-500">
              ShopEase Administration
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-gray-500">
              Manage your store and monitor its performance.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex w-fit items-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500"
          >
            ← Back to Store
          </Link>
        </div>

        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {card.title}
                </p>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${card.color}`}
                >
                  {card.icon}
                </div>
              </div>

              <h2 className="mt-5 text-3xl font-extrabold text-gray-900">
                {card.value}
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                {card.description}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              Revenue Summary
            </h2>
            <Link
              href="/admin/reports"
              className="text-sm font-semibold text-orange-500 hover:text-orange-600"
            >
              Full Reports →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {revenueCards.map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
              >
                <p className="text-sm font-medium text-gray-500">
                  {card.title}
                </p>
                <h3 className="mt-3 text-2xl font-extrabold text-gray-900">
                  {card.value}
                </h3>
                <p className="mt-2 text-xs text-gray-400">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-gray-900">
                  Stock Alerts
                </h2>

                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                  {data.stockAlerts.length} Products Need Attention
                </span>
              </div>

              <p className="mt-1 text-sm text-gray-500">
                Products with five or fewer units remaining
              </p>
            </div>

            <Link
              href="/admin/products"
              className="text-sm font-semibold text-orange-500 hover:text-orange-600"
            >
              Manage Stock →
            </Link>
          </div>

          <div className="grid gap-4 border-b border-gray-100 p-6 sm:grid-cols-2">
            <div className="rounded-xl bg-red-50 p-5">
              <p className="text-sm font-medium text-red-600">
                Out of Stock
              </p>

              <h3 className="mt-2 text-3xl font-extrabold text-red-700">
                {outOfStockProducts.length}
              </h3>

              <p className="mt-1 text-sm text-red-500">
                Products with zero available units
              </p>
            </div>

            <div className="rounded-xl bg-orange-50 p-5">
              <p className="text-sm font-medium text-orange-600">
                Low Stock
              </p>

              <h3 className="mt-2 text-3xl font-extrabold text-orange-700">
                {lowStockProducts.length}
              </h3>

              <p className="mt-1 text-sm text-orange-500">
                Products with one to five units
              </p>
            </div>
          </div>

          {data.stockAlerts.length === 0 ? (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600">
                <CheckCircleIcon className="h-7 w-7" />
              </div>

              <h3 className="mt-4 font-bold text-gray-800">
                All Products Are Well Stocked
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                No products currently need restocking.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-150 text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Product</th>
                    <th className="px-6 py-4 font-semibold">Category</th>
                    <th className="px-6 py-4 font-semibold">Available Stock</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {data.stockAlerts.map((product) => (
                    <tr
                      key={product._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 text-sm font-bold text-gray-800">
                        {product.name}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {product.category}
                      </td>

                      <td className="px-6 py-4 text-sm font-bold text-gray-800">
                        {product.stock}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            product.stock <= 0
                              ? "bg-red-100 text-red-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {product.stock <= 0 ? "Out of Stock" : "Low Stock"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <Link
                          href="/admin/products"
                          className="text-sm font-semibold text-orange-500 hover:underline"
                        >
                          Update Stock →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-10 rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Recent Orders
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Your latest five customer orders
              </p>
            </div>

            <Link
              href="/admin/orders"
              className="text-sm font-semibold text-orange-500 hover:text-orange-600"
            >
              Manage Orders →
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-500">
                <PackageIcon className="h-7 w-7" />
              </div>

              <h3 className="mt-4 font-bold text-gray-800">
                No orders yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                New customer orders will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-162.5 text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Order ID</th>
                    <th className="px-6 py-4 font-semibold">Customer</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Amount</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {data.recentOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-6 py-4 text-sm font-bold text-gray-800">
                        {order.orderNumber}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-600">
                        {order.customer?.name || "Customer"}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-6 py-4 text-sm font-bold text-gray-800">
                        {formatCurrency(order.totalAmount)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(order.orderStatus)}`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <Link
            href="/admin/products"
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <PackageIcon className="h-6 w-6" />
            </div>

            <h3 className="mt-4 text-lg font-bold text-gray-900">
              Manage Products
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Add, update, and manage your store products.
            </p>

            <p className="mt-4 text-sm font-semibold text-orange-500">
              Open Products →
            </p>
          </Link>

          <Link
            href="/admin/orders"
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <BagIcon className="h-6 w-6" />
            </div>

            <h3 className="mt-4 text-lg font-bold text-gray-900">
              Manage Orders
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Review customer orders and update their status.
            </p>

            <p className="mt-4 text-sm font-semibold text-orange-500">
              Open Orders →
            </p>
          </Link>

          <Link
            href="/admin/reports"
            className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <ChartIcon className="h-6 w-6" />
            </div>

            <h3 className="mt-4 text-lg font-bold text-gray-900">
              Revenue Reports
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Analyze revenue, delivered orders, and average order value.
            </p>

            <p className="mt-4 text-sm font-semibold text-orange-500">
              View Reports →
            </p>
          </Link>
        </section>
      </div>
    </main>
  );
}
