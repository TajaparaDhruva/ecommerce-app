
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Cart from "@/models/Cart";
import Order from "@/models/Order";
import Product from "@/models/Product";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const {
      cartId,
      customer,
      shippingAddress,
      paymentMethod,
    } = body;

    if (!cartId || !customer || !shippingAddress) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all checkout details",
        },
        { status: 400 }
      );
    }

    const requiredCustomerFields = [
      customer.name,
      customer.email,
      customer.phone,
    ];

    const requiredAddressFields = [
      shippingAddress.address,
      shippingAddress.city,
      shippingAddress.state,
      shippingAddress.pincode,
    ];

    if (
      [...requiredCustomerFields, ...requiredAddressFields].some(
        (value) => typeof value !== "string" || !value.trim()
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "All customer and address fields are required",
        },
        { status: 400 }
      );
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) ||
      !/^\d{10}$/.test(customer.phone) ||
      !/^\d{6}$/.test(shippingAddress.pincode)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide valid email, phone and pincode",
        },
        { status: 400 }
      );
    }

    if (paymentMethod !== "COD") {
      return NextResponse.json(
        {
          success: false,
          message: "Only Cash on Delivery is available",
        },
        { status: 400 }
      );
    }

    const cart = await Cart.findOne({ cartId }).populate(
      "items.product"
    );

    if (!cart || cart.items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Your cart is empty",
        },
        { status: 400 }
      );
    }

    const orderItems = cart.items.map((item: any) => {
      const product = item.product;

      if (!product) {
        throw new Error("A product in your cart no longer exists");
      }

      return {
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      };
    });

    const subtotal = orderItems.reduce(
      (total: number, item: any) =>
        total + item.price * item.quantity,
      0
    );

    const shippingCharge = 0;
    const totalAmount = subtotal + shippingCharge;

    const orderNumber = `ORD-${Date.now()}-${Math.floor(
      Math.random() * 1000
    )}`;

    const order = await Order.create({
      orderNumber,
      cartId,
      customer,
      shippingAddress,
      items: orderItems,
      subtotal,
      shippingCharge,
      totalAmount,
      paymentMethod: "COD",
      paymentStatus: "Pending",
      orderStatus: "Placed",
    });

    cart.items = [];
    await cart.save();

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully",
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create order error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to place order",
      },
      { status: 500 }
    );
  }
}
