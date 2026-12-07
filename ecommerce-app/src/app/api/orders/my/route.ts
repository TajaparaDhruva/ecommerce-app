
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const cartId = request.nextUrl.searchParams.get("cartId");

    if (!cartId) {
      return NextResponse.json(
        { message: "Cart ID is required." },
        { status: 400 }
      );
    }

    const orders = await Order.find({ cartId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    console.error("Get customer orders error:", error);

    return NextResponse.json(
      { message: "Unable to fetch orders." },
      { status: 500 }
    );
  }
}
