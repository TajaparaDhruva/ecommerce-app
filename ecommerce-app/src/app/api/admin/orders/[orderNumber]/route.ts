
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import {
  OrderStatus,
  OrderStatusError,
  updateOrderStatus,
} from "@/lib/services/orderStatus";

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
    const body = await request.json();
    const orderStatus = body.orderStatus as OrderStatus;

    const validStatuses: OrderStatus[] = [
      "Placed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
      "Return Requested",
      "Returned",
    ];

    if (!validStatuses.includes(orderStatus)) {
      return NextResponse.json(
        { message: "Invalid order status." },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await updateOrderStatus(
      { orderNumber },
      orderStatus
    );

    return NextResponse.json({
      message: "Order status updated successfully",
      order,
    });
  } catch (error) {
    if (error instanceof OrderStatusError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("Admin order status update error:", error);

    return NextResponse.json(
      { message: "Failed to update order status" },
      { status: 500 }
    );
  }
}
