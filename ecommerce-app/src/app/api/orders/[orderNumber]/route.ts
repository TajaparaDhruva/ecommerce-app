
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import {
  OrderStatusError,
  updateOrderStatus,
} from "@/lib/services/orderStatus";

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

export async function POST(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    await connectDB();

    const { orderNumber } = await params;
    const body = await request.json();

    const { cartId, action } = body;

    if (
      typeof cartId !== "string" ||
      !cartId.trim() ||
      !["cancel", "return"].includes(action)
    ) {
      return NextResponse.json(
        { message: "Invalid request." },
        { status: 400 }
      );
    }

    const nextStatus =
      action === "cancel" ? "Cancelled" : "Return Requested";

    const order = await updateOrderStatus(
      { orderNumber, cartId },
      nextStatus
    );

    return NextResponse.json(
      {
        message:
          action === "cancel"
            ? "Order cancelled successfully."
            : "Return request submitted successfully.",
        order,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof OrderStatusError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("Order action error:", error);

    return NextResponse.json(
      { message: "Unable to process your request." },
      { status: 500 }
    );
  }
}
