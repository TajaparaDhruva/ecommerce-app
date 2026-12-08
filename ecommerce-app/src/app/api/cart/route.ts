
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Cart from "@/models/Cart";
import Product from "@/models/Product";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const cartId = request.nextUrl.searchParams.get("cartId");

    if (!cartId) {
      return NextResponse.json(
        { success: false, message: "Cart ID is required" },
        { status: 400 }
      );
    }

    const cart = await Cart.findOne({ cartId }).populate("items.product");

    return NextResponse.json({
      success: true,
      cart: cart || { cartId, items: [] },
    });
  } catch (error) {
    console.error("Get cart error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const { cartId, productId, quantity = 1 } = await request.json();

    if (
      typeof cartId !== "string" ||
      !cartId.trim() ||
      !Number.isInteger(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid cart details" },
        { status: 400 }
      );
    }

    const product = await Product.findOne({ id: productId });

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    const availableStock = Number(product.stock ?? 0);

    if (availableStock <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: `${product.name} is out of stock`,
        },
        { status: 409 }
      );
    }

    let cart = await Cart.findOne({ cartId });

    const existingItem = cart?.items.find(
      (item: { product: mongoose.Types.ObjectId }) =>
        item.product.toString() === product._id.toString()
    );

    const currentQuantity = existingItem ? existingItem.quantity : 0;
    const requestedQuantity = currentQuantity + quantity;

    if (requestedQuantity > availableStock) {
      return NextResponse.json(
        {
          success: false,
          message: `Only ${availableStock} units of ${product.name} are available. You already have ${currentQuantity} in your cart.`,
        },
        { status: 409 }
      );
    }

    if (!cart) {
      cart = await Cart.create({
        cartId,
        items: [{ product: product._id, quantity }],
      });
    } else {
      if (existingItem) {
        existingItem.quantity = requestedQuantity;
      } else {
        cart.items.push({
          product: product._id,
          quantity,
        });
      }

      await cart.save();
    }

    cart = await Cart.findOne({ cartId }).populate("items.product");

    return NextResponse.json(
      {
        success: true,
        message: "Product added to cart",
        cart,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add to cart error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to add product to cart" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connectDB();

    const { cartId, productId, quantity } = await request.json();

    if (
      typeof cartId !== "string" ||
      !cartId.trim() ||
      !Number.isInteger(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid cart details" },
        { status: 400 }
      );
    }

    const product = await Product.findOne({ id: productId });

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    const availableStock = Number(product.stock ?? 0);

    if (quantity > availableStock) {
      return NextResponse.json(
        {
          success: false,
          message:
            availableStock <= 0
              ? `${product.name} is out of stock`
              : `Only ${availableStock} units of ${product.name} are available`,
        },
        { status: 409 }
      );
    }

    const cart = await Cart.findOne({ cartId });

    if (!cart) {
      return NextResponse.json(
        { success: false, message: "Cart not found" },
        { status: 404 }
      );
    }

    const item = cart.items.find(
      (entry: { product: mongoose.Types.ObjectId }) =>
        entry.product.toString() === product._id.toString()
    );

    if (!item) {
      return NextResponse.json(
        { success: false, message: "Product not found in cart" },
        { status: 404 }
      );
    }

    item.quantity = quantity;
    await cart.save();

    const updatedCart = await Cart.findOne({ cartId }).populate(
      "items.product"
    );

    return NextResponse.json({
      success: true,
      message: "Cart updated successfully",
      cart: updatedCart,
    });
  } catch (error) {
    console.error("Update cart error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update cart" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    const { cartId, productId } = await request.json();

    if (typeof cartId !== "string" || !cartId.trim()) {
      return NextResponse.json(
        { success: false, message: "Cart ID is required" },
        { status: 400 }
      );
    }

    const cart = await Cart.findOne({ cartId });

    if (!cart) {
      return NextResponse.json(
        { success: false, message: "Cart not found" },
        { status: 404 }
      );
    }

    if (productId === undefined) {
      cart.items = [];
    } else {
      if (!Number.isInteger(productId)) {
        return NextResponse.json(
          { success: false, message: "Invalid product ID" },
          { status: 400 }
        );
      }

      const product = await Product.findOne({ id: productId });

      if (!product) {
        return NextResponse.json(
          { success: false, message: "Product not found" },
          { status: 404 }
        );
      }

      cart.items = cart.items.filter(
        (item: { product: mongoose.Types.ObjectId }) =>
          item.product.toString() !== product._id.toString()
      );
    }

    await cart.save();

    const updatedCart = await Cart.findOne({ cartId }).populate(
      "items.product"
    );

    return NextResponse.json({
      success: true,
      message: "Cart updated successfully",
      cart: updatedCart,
    });
  } catch (error) {
    console.error("Delete cart item error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to remove cart item" },
      { status: 500 }
    );
  }
}
