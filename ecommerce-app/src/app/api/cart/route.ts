
import { NextRequest, NextResponse } from "next/server";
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
      !cartId ||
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

    let cart = await Cart.findOne({ cartId });

    if (!cart) {
      cart = await Cart.create({
        cartId,
        items: [{ product: product._id, quantity }],
      });
    } else {
      const existingItem = cart.items.find(
        (item: { product: mongoose.Types.ObjectId }) =>
          item.product.toString() === product._id.toString()
      );

      if (existingItem) {
        existingItem.quantity += quantity;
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
      !cartId ||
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

    if (!cartId) {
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
