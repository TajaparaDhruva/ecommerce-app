import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import RevenueEntry from "@/models/RevenueEntry";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Unauthorized access" },
        { status: 403 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "12m";

    const now = new Date();
    const startDate = new Date(now);

    if (period === "7d") {
      startDate.setDate(now.getDate() - 7);
    } else if (period === "30d") {
      startDate.setDate(now.getDate() - 30);
    } else if (period === "12m") {
      startDate.setMonth(now.getMonth() - 12);
    } else if (period !== "all") {
      return NextResponse.json(
        { message: "Invalid reporting period" },
        { status: 400 }
      );
    }

    const match: Record<string, unknown> = {};

    if (period !== "all") {
      match.createdAt = {
        $gte: startDate,
        $lte: now,
      };
    }

    const [summaryResult, chartResult] = await Promise.all([
      RevenueEntry.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$amount" },
            totalOrders: {
              $sum: {
                $cond: [{ $eq: ["$type", "SALE"] }, 1, 0],
              },
            },
          },
        },
      ]),
      RevenueEntry.aggregate([
        { $match: match },
        {
          $group: {
            _id: {
              $dateToString: {
                format:
                  period === "7d" || period === "30d"
                    ? "%Y-%m-%d"
                    : "%Y-%m",
                date: "$createdAt",
                timezone: "Asia/Kolkata",
              },
            },
            revenue: { $sum: "$amount" },
            orders: {
              $sum: {
                $cond: [{ $eq: ["$type", "SALE"] }, 1, 0],
              },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const rawSummary = summaryResult[0] || {
      totalRevenue: 0,
      totalOrders: 0,
    };

    const summary = {
      totalRevenue: rawSummary.totalRevenue,
      totalOrders: rawSummary.totalOrders,
      averageOrderValue:
        rawSummary.totalOrders > 0
          ? Math.round(rawSummary.totalRevenue / rawSummary.totalOrders)
          : 0,
    };

    const chartData = chartResult.map((item) => ({
      label: item._id,
      revenue: item.revenue,
      orders: item.orders,
    }));

    return NextResponse.json({
      period,
      summary,
      chartData,
    });
  } catch (error) {
    console.error("Revenue report error:", error);

    return NextResponse.json(
      { message: "Failed to generate revenue report" },
      { status: 500 }
    );
  }
}
