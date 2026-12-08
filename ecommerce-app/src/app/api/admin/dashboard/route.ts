import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Order from "@/models/Order";
import User from "@/models/User";
import RevenueEntry from "@/models/RevenueEntry";

function getIndiaDateRanges() {
  const now = new Date();

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const date = Number(parts.find((part) => part.type === "day")?.value);

  const indiaMidnightUtc = Date.UTC(year, month - 1, date) - 330 * 60 * 1000;

  const todayStart = new Date(indiaMidnightUtc);
  const yesterdayStart = new Date(indiaMidnightUtc - 24 * 60 * 60 * 1000);
  const tomorrowStart = new Date(indiaMidnightUtc + 24 * 60 * 60 * 1000);

  const dayOfWeek = new Date(Date.UTC(year, month - 1, date)).getUTCDay();
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  const thisWeekStart = new Date(
    indiaMidnightUtc - daysSinceMonday * 24 * 60 * 60 * 1000
  );

  const lastWeekStart = new Date(
    thisWeekStart.getTime() - 7 * 24 * 60 * 60 * 1000
  );

  return {
    now,
    todayStart,
    yesterdayStart,
    tomorrowStart,
    thisWeekStart,
    lastWeekStart,
  };
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json(
        { message: "Unauthorized access" },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    await connectDB();

    const {
      now,
      todayStart,
      yesterdayStart,
      thisWeekStart,
      lastWeekStart,
    } = getIndiaDateRanges();

    const [
      totalProducts,
      totalOrders,
      totalCustomers,
      revenueSummary,
      recentOrders,
      stockAlerts,
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments({ role: "customer" }),
      RevenueEntry.aggregate([
        {
          $facet: {
            allTime: [
              {
                $group: {
                  _id: null,
                                    total: { $sum: "$amount" },
                },
              },
            ],
            today: [
              {
                $match: {
                  createdAt: { $gte: todayStart, $lte: now },
                },
              },
              {
                $group: {
                  _id: null,
                  total: { $sum: "$amount" },
                },
              },
            ],
            yesterday: [
              {
                $match: {
                  createdAt: {
                    $gte: yesterdayStart,
                    $lt: todayStart,
                  },
                },
              },
              {
                $group: {
                  _id: null,
                  total: { $sum: "$amount" },
                },
              },
            ],
            thisWeek: [
              {
                $match: {
                  createdAt: { $gte: thisWeekStart, $lte: now },
                },
              },
              {
                $group: {
                  _id: null,
                  total: { $sum: "$amount" },
                },
              },
            ],
            lastWeek: [
              {
                $match: {
                  createdAt: {
                    $gte: lastWeekStart,
                    $lt: thisWeekStart,
                  },
                },
              },
              {
                $group: {
                  _id: null,
                  total: { $sum: "$amount" },
                },
              },
            ],
          },
        },
      ]),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("orderNumber customer.name totalAmount orderStatus createdAt")
        .lean(),
      Product.find({ stock: { $lte: 5 } })
        .select("id name category stock")
        .sort({ stock: 1, name: 1 })
        .lean(),
    ]);

    const revenue = revenueSummary[0] || {};

    return NextResponse.json({
      stats: {
        totalProducts,
        totalOrders,
        totalCustomers,
        deliveredRevenue: revenue.allTime?.[0]?.total || 0,
      },
      revenueSummary: {
        today: revenue.today?.[0]?.total || 0,
        yesterday: revenue.yesterday?.[0]?.total || 0,
        thisWeek: revenue.thisWeek?.[0]?.total || 0,
        lastWeek: revenue.lastWeek?.[0]?.total || 0,
      },
      recentOrders,
      stockAlerts,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return NextResponse.json(
      { message: "Failed to load dashboard data" },
      { status: 500 }
    );
  }
}
