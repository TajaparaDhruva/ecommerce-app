
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";

type RouteContext = {
  params: Promise<{
    orderNumber: string;
  }>;
};

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    await connectDB();

    const { orderNumber } = await params;
    const cartId = request.nextUrl.searchParams.get("cartId");

    if (!cartId) {
      return NextResponse.json(
        { message: "Cart ID is required." },
        { status: 400 }
      );
    }

    const order = await Order.findOne({
      orderNumber,
      cartId,
    }).lean();

    if (!order) {
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    console.error("Get order details error:", error);

    return NextResponse.json(
      { message: "Unable to fetch order details." },
      { status: 500 }
    );
  }
}
