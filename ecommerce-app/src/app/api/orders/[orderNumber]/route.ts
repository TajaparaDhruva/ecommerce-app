import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import {
  OrderStatusError,
  updateOrderStatus,
} from "@/lib/services/orderStatus";
import { orderActionSchema } from "@/lib/validations";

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
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please sign in to view order details." },
        { status: 401 }
      );
    }

    await connectDB();

    const { orderNumber } = await params;

    const order = await Order.findOne({
      orderNumber,
      user: session.user.id,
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
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Please sign in to manage your order." },
        { status: 401 }
      );
    }

    await connectDB();

    const { orderNumber } = await params;
    const body = await request.json();

    const parsed = orderActionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: parsed.error.issues[0]?.message || "Invalid request.",
        },
        { status: 400 }
      );
    }

    const { action, reason: cleanReason } = parsed.data;

    const nextStatus =
      action === "cancel" ? "Cancelled" : "Return Requested";

    const order = await updateOrderStatus(
      { orderNumber, user: session.user.id },
      nextStatus,
      { reason: cleanReason }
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
