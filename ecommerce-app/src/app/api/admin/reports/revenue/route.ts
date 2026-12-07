import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Order from "@/models/Order";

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

    const match: Record<string, unknown> = {
      orderStatus: "Delivered",
    };

    if (period !== "all") {
      match.createdAt = {
        $gte: startDate,
        $lte: now,
      };
    }

    const [summaryResult, chartResult] = await Promise.all([
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$totalAmount" },
            totalOrders: { $sum: 1 },
            averageOrderValue: { $avg: "$totalAmount" },
          },
        },
      ]),
      Order.aggregate([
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
            revenue: { $sum: "$totalAmount" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const summary = summaryResult[0] || {
      totalRevenue: 0,
      totalOrders: 0,
      averageOrderValue: 0,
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