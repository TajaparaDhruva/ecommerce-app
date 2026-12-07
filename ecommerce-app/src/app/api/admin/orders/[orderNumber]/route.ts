import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Order from "@/models/Order";

type OrderStatus =
  | "Placed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Return Requested"
  | "Returned";

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  Placed: ["Processing", "Cancelled"],
  Processing: ["Shipped", "Cancelled"],
  Shipped: ["Delivered"],
  Delivered: ["Return Requested"],
  Cancelled: [],
  "Return Requested": ["Returned"],
  Returned: [],
};

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json(
        { message: "Unauthorized access" },
        { status: 403 }
      );
    }

    const { orderNumber } = await params;
    const { orderStatus } = await request.json();

    await connectDB();

    const order = await Order.findOne({ orderNumber });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    const currentStatus = order.orderStatus as OrderStatus;

    if (
      !Object.prototype.hasOwnProperty.call(allowedTransitions, orderStatus) ||
      !allowedTransitions[currentStatus]?.includes(orderStatus)
    ) {
      return NextResponse.json(
        { message: "This order status change is not allowed" },
        { status: 400 }
      );
    }

    order.orderStatus = orderStatus;
    await order.save();

    return NextResponse.json({
      message: "Order status updated successfully",
      order,
    });
  } catch {
    return NextResponse.json(
      { message: "Failed to update order status" },
      { status: 500 }
    );
  }
}