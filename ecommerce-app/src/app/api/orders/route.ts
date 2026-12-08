
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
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

    if (
      !cartId ||
      typeof cartId !== "string" ||
      !customer ||
      typeof customer !== "object" ||
      !shippingAddress ||
      typeof shippingAddress !== "object"
    ) {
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

    const session = await mongoose.startSession();

    let createdOrder: any = null;

    try {
      await session.withTransaction(async () => {
        const cart = await Cart.findOne({ cartId })
          .session(session)
          .populate("items.product");

        if (!cart || cart.items.length === 0) {
          throw new Error("EMPTY_CART");
        }

        const orderItems = [];

        for (const item of cart.items as any[]) {
          const product = item.product;
          const quantity = Number(item.quantity);

          if (!product) {
            throw new Error("PRODUCT_NOT_FOUND");
          }

          if (!Number.isInteger(quantity) || quantity <= 0) {
            throw new Error("INVALID_QUANTITY");
          }

          const stockUpdate = await Product.updateOne(
            {
              _id: product._id,
              stock: { $gte: quantity },
            },
            {
              $inc: { stock: -quantity },
            },
            { session }
          );

          if (stockUpdate.modifiedCount !== 1) {
            throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
          }

          orderItems.push({
            product: product._id,
            name: product.name,
            price: product.price,
            quantity,
          });
        }

        const subtotal = orderItems.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );

        const shippingCharge = 0;
        const totalAmount = subtotal + shippingCharge;

        const orderNumber = `ORD-${Date.now()}-${Math.floor(
          Math.random() * 1000
        )}`;

        const orders = await Order.create(
          [
            {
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
            },
          ],
          { session }
        );

        createdOrder = orders[0];

        cart.items = [];
        await cart.save({ session });
      });
    } finally {
      await session.endSession();
    }

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully",
        order: createdOrder,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create order error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "";

    if (errorMessage === "EMPTY_CART") {
      return NextResponse.json(
        {
          success: false,
          message: "Your cart is empty",
        },
        { status: 400 }
      );
    }

    if (errorMessage === "PRODUCT_NOT_FOUND") {
      return NextResponse.json(
        {
          success: false,
          message: "A product in your cart no longer exists",
        },
        { status: 404 }
      );
    }

    if (errorMessage === "INVALID_QUANTITY") {
      return NextResponse.json(
        {
          success: false,
          message: "Your cart contains an invalid product quantity",
        },
        { status: 400 }
      );
    }

    if (errorMessage.startsWith("INSUFFICIENT_STOCK:")) {
      const productName = errorMessage.split(":")[1];

      return NextResponse.json(
        {
          success: false,
          message: `Insufficient stock for ${productName}. Please update your cart.`,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Failed to place order",
      },
      { status: 500 }
    );
  }
}
