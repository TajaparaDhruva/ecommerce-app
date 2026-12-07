
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    await connectDB();

    const { orderNumber } = await params;
    const body = await request.json();

    const { cartId, action } = body;

    if (!cartId || !["cancel", "return"].includes(action)) {
      return NextResponse.json(
        { message: "Invalid request." },
        { status: 400 }
      );
    }

    const order = await Order.findOne({ orderNumber, cartId });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found." },
        { status: 404 }
      );
    }

    if (action === "cancel") {
      if (!["Placed", "Processing"].includes(order.orderStatus)) {
        return NextResponse.json(
          { message: "This order can no longer be cancelled." },
          { status: 400 }
        );
      }

      order.orderStatus = "Cancelled";
    }

    if (action === "return") {
      if (order.orderStatus !== "Delivered") {
        return NextResponse.json(
          { message: "Only delivered orders can be returned." },
          { status: 400 }
        );
      }

      order.orderStatus = "Return Requested";
    }

    await order.save();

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
    console.error("Order action error:", error);

    return NextResponse.json(
      { message: "Unable to process your request." },
      { status: 500 }
    );
  }
}
