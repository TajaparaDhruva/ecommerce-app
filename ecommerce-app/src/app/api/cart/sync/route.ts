import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Cart from "@/models/Cart";
import Product from "@/models/Product";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const body = await request.json().catch(() => ({}));
    const guestCartId =
      typeof body.cartId === "string" ? body.cartId.trim() : "";

    let userCart = await Cart.findOne({ user: session.user.id });

    const guestCart = guestCartId
      ? await Cart.findOne({
          cartId: guestCartId,
          $or: [{ user: null }, { user: { $exists: false } }],
        })
      : null;

    if (guestCart && guestCart.items.length > 0) {
      if (!userCart) {
        guestCart.user = new mongoose.Types.ObjectId(session.user.id);
        await guestCart.save();
        userCart = guestCart;
      } else {
        for (const guestItem of guestCart.items) {
          const product = await Product.findById(guestItem.product);

          if (!product || product.isActive === false) {
            continue;
          }

          const availableStock = Number(product.stock ?? 0);

          if (availableStock <= 0) {
            continue;
          }

          const existingItem = userCart.items.find(
            (item: { product: mongoose.Types.ObjectId }) =>
              item.product.toString() === guestItem.product.toString()
          );

          if (existingItem) {
            existingItem.quantity = Math.min(
              existingItem.quantity + guestItem.quantity,
              availableStock
            );
          } else {
            userCart.items.push({
              product: guestItem.product,
              quantity: Math.min(guestItem.quantity, availableStock),
            });
          }
        }

        await userCart.save();
        await Cart.deleteOne({ _id: guestCart._id });
      }
    } else if (!userCart) {
      userCart = await Cart.create({
        cartId: crypto.randomUUID(),
        user: session.user.id,
        items: [],
      });
    }

    const populatedCart = await Cart.findById(userCart._id).populate(
      "items.product"
    );

    return NextResponse.json({
      success: true,
      cart: populatedCart,
    });
  } catch (error) {
    console.error("Cart sync error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to sync cart" },
      { status: 500 }
    );
  }
}
