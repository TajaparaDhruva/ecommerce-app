
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Period = "7d" | "30d" | "12m" | "all";

interface RevenueSummary {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
}

interface ChartItem {
  label: string;
  revenue: number;
  orders: number;
}

interface RevenueReport {
  period: Period;
  summary: RevenueSummary;
  chartData: ChartItem[];
}

const periods: { label: string; value: Period }[] = [
  { label: "Last 7 Days", value: "7d" },
  { label: "Last 30 Days", value: "30d" },
  { label: "Last 12 Months", value: "12m" },
  { label: "All Time", value: "all" },
];

export default function AdminRevenueReportsPage() {
  const [period, setPeriod] = useState<Period>("12m");
  const [report, setReport] = useState<RevenueReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/admin/reports/revenue?period=${period}`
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
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const formatLabel = (label: string) => {
    if (label.length === 7) {
      const [year, month] = label.split("-");

      return new Date(Number(year), Number(month) - 1).toLocaleDateString(
        "en-IN",
        { month: "short", year: "2-digit" }
      );
    }

    const date = new Date(`${label}T00:00:00`);

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  const escapeCSV = (value: string | number) => {
    const text = String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };

  const handleExportCSV = () => {
    if (!report) return;

    const periodName =
      periods.find((item) => item.value === period)?.label || period;

    const rows: (string | number)[][] = [
      ["ShopEase Revenue Report"],
      ["Reporting Period", periodName],
      ["Generated On", new Date().toLocaleString("en-IN")],
      [],
      ["Revenue Summary"],
      ["Total Revenue (INR)", report.summary.totalRevenue],
      ["Delivered Orders", report.summary.totalOrders],
      ["Average Order Value (INR)", report.summary.averageOrderValue],
      [],
      ["Period", "Revenue (INR)", "Delivered Orders"],
      ...report.chartData.map((item) => [
        formatLabel(item.label),
        item.revenue,
        item.orders,
      ]),
    ];

    const csvContent = rows
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `shopease-revenue-report-${period}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const maxRevenue = Math.max(
    ...(report?.chartData.map((item) => item.revenue) || [0]),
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
              Revenue Reports
            </h1>

            <p className="mt-2 text-gray-500">
              Track your store revenue and delivered orders.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={fetchReport}
              disabled={loading}
              className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-50"
            >
              Refresh Report
            </button>

            <button
              onClick={handleExportCSV}
              disabled={loading || !report}
              className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ↓ Download CSV
            </button>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {periods.map((item) => (
            <button
              key={item.value}
              onClick={() => setPeriod(item.value)}
              className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
                period === item.value
                  ? "bg-orange-500 text-white shadow-sm"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-16 text-center text-gray-500">
            Loading revenue report...
          </div>
        ) : report ? (
          <>
            <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Total Revenue
                </p>

                <p className="mt-3 text-3xl font-bold text-gray-900">
                  {formatCurrency(report.summary.totalRevenue)}
                </p>

                <p className="mt-2 text-sm text-gray-400">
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

                <p className="mt-2 text-sm text-gray-400">
                  Successfully delivered
                </p>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Average Order Value
                </p>

                <p className="mt-3 text-3xl font-bold text-gray-900">
                  {formatCurrency(report.summary.averageOrderValue)}
                </p>

                <p className="mt-2 text-sm text-gray-400">
                  Average per delivered order
                </p>
              </div>
            </div>

            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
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

                <span className="text-sm font-semibold text-orange-600">
                  {periods.find((item) => item.value === period)?.label}
                </span>
              </div>

              {report.chartData.length === 0 ? (
                <div className="flex min-h-64 items-center justify-center text-center text-gray-500">
                  No delivered-order revenue found for this period.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <div className="flex h-72 min-w-full items-end gap-3 border-b border-l border-gray-200 px-3 pb-2 pt-4">
                    {report.chartData.map((item) => {
                      const height = Math.max(
                        (item.revenue / maxRevenue) * 100,
                        2
                      );

                      return (
                        <div
                          key={item.label}
                          className="group flex h-full min-w-10 flex-1 flex-col items-center justify-end"
                        >
                          <div className="relative flex h-full w-full items-end justify-center">
                            <div
                              title={`${formatLabel(item.label)}: ${formatCurrency(item.revenue)} · ${item.orders} orders`}
                              style={{ height: `${height}%` }}
                              className="w-full max-w-14 rounded-t-lg bg-orange-500 transition hover:bg-orange-600"
                            />
                          </div>

                          <span className="mt-3 whitespace-nowrap text-xs text-gray-500">
                            {formatLabel(item.label)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center gap-2 text-sm text-gray-500">
                <span className="h-3 w-3 rounded-sm bg-orange-500" />
                Delivered-order revenue
              </div>
            </section>

            <section className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div className="border-b border-gray-100 p-5 sm:p-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Revenue Breakdown
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Revenue and delivered orders for each period.
                </p>
              </div>

              {report.chartData.length === 0 ? (
                <p className="p-8 text-center text-gray-500">
                  No revenue data available.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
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

                    <tbody className="divide-y divide-gray-100">
                      {report.chartData.map((item) => (
                        <tr key={item.label} className="hover:bg-gray-50">
                          <td className="px-5 py-4 font-medium text-gray-900">
                            {formatLabel(item.label)}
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
