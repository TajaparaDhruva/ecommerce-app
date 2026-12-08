"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Period = "7d" | "30d" | "12m" | "all";

interface RevenueSummary {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
}

interface RevenueChartItem {
  label: string;
  revenue: number;
  orders: number;
}

interface RevenueResponse {
  period: Period;
  summary: RevenueSummary;
  chartData: RevenueChartItem[];
}

const formatCurrency = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;

const formatLabel = (label: string, period: Period) => {
  if (period === "7d" || period === "30d") {
    return new Date(`${label}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  }

  const [year, month] = label.split("-");

  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
    "en-IN",
    {
      month: "short",
      year: "2-digit",
    }
  );
};

export default function AdminRevenuePage() {
  const [period, setPeriod] = useState<Period>("12m");
  const [report, setReport] = useState<RevenueResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/admin/revenue?period=${period}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load revenue report");
      }

      setReport(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const chartData =
    report?.chartData.map((item) => ({
      ...item,
      displayLabel: formatLabel(item.label, period),
    })) || [];

  const maxRevenue = Math.max(
    ...chartData.map((item) => Math.max(item.revenue, 0)),
    1
  );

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
              Revenue Analytics
            </h1>

            <p className="mt-2 text-gray-500">
              Track revenue generated from delivered orders.
            </p>
          </div>

          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value as Period)}
            className="rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-700 outline-none focus:border-orange-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="12m">Last 12 months</option>
            <option value="all">All time</option>
          </select>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-gray-500">
            Loading revenue report...
          </div>
        ) : report ? (
          <>
            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Total Revenue
                </p>
                <p className="mt-3 text-3xl font-bold text-gray-900">
                  {formatCurrency(report.summary.totalRevenue)}
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  From delivered orders
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Delivered Orders
                </p>
                <p className="mt-3 text-3xl font-bold text-gray-900">
                  {report.summary.totalOrders.toLocaleString("en-IN")}
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  Orders included in this report
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Average Order Value
                </p>
                <p className="mt-3 text-3xl font-bold text-gray-900">
                  {formatCurrency(report.summary.averageOrderValue)}
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  Average per delivered order
                </p>
              </div>
            </div>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Revenue Overview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Revenue grouped by{" "}
                  {period === "7d" || period === "30d"
                    ? "day"
                    : "month"}
                </p>
              </div>

              {chartData.length === 0 ? (
                <div className="flex min-h-72 items-center justify-center text-center text-sm text-gray-500">
                  No delivered-order revenue found for this period.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <div className="flex h-72 min-w-full items-end gap-3 border-b border-l border-gray-200 px-3 pb-2 pt-4">
                    {chartData.map((item) => {
                      const height = Math.max(
                        (Math.max(item.revenue, 0) / maxRevenue) * 100,
                        2
                      );

                      return (
                        <div
                          key={item.label}
                          className="group flex h-full min-w-10 flex-1 flex-col items-center justify-end"
                        >
                          <div className="relative flex h-full w-full items-end justify-center">
                            <div
                              title={`${item.displayLabel}: ${formatCurrency(item.revenue)} · ${item.orders} orders`}
                              style={{ height: `${height}%` }}
                              className="w-full max-w-14 rounded-t-lg bg-orange-500 transition hover:bg-orange-600"
                            />
                          </div>

                          <span className="mt-3 whitespace-nowrap text-xs text-gray-500">
                            {item.displayLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            <section className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-100 p-5">
                <h2 className="text-lg font-bold text-gray-900">
                  Revenue Breakdown
                </h2>
              </div>

              {chartData.length === 0 ? (
                <p className="p-6 text-sm text-gray-500">
                  No revenue records to display.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-125 text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Period</th>
                        <th className="px-5 py-4 font-semibold">
                          Delivered Orders
                        </th>
                        <th className="px-5 py-4 text-right font-semibold">
                          Revenue
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {chartData.map((item) => (
                        <tr
                          key={item.label}
                          className="border-t border-gray-100"
                        >
                          <td className="px-5 py-4 font-medium text-gray-900">
                            {item.displayLabel}
                          </td>
                          <td className="px-5 py-4 text-gray-600">
                            {item.orders}
                          </td>
                          <td className="px-5 py-4 text-right font-semibold text-gray-900">
                            {formatCurrency(item.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
