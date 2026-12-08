import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import mongoose from "mongoose";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Cart from "@/models/Cart";
import Product from "@/models/Product";

function guestCartFilter(cartId: string) {
  return {
    cartId,
    $or: [{ user: null }, { user: { $exists: false } }],
  };
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const cartId = request.nextUrl.searchParams.get("cartId")?.trim() || "";

    let cart = null;

    if (session?.user?.id) {
      cart = await Cart.findOne({ user: session.user.id }).populate(
        "items.product"
      );
    } else {
      if (!cartId) {
        return NextResponse.json(
          { success: false, message: "Cart ID is required" },
          { status: 400 }
        );
      }

      cart = await Cart.findOne(guestCartFilter(cartId)).populate(
        "items.product"
      );
    }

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

    const session = await getServerSession(authOptions);
    const { cartId, productId, quantity = 1 } = await request.json();

    if (
      !Number.isInteger(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      (!session?.user?.id && (typeof cartId !== "string" || !cartId.trim()))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid cart details" },
        { status: 400 }
      );
    }

    const product = await Product.findOne({
      id: productId,
      isActive: { $ne: false },
    });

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

    const cleanCartId =
      typeof cartId === "string" && cartId.trim()
        ? cartId.trim()
        : crypto.randomUUID();

    let cart = session?.user?.id
      ? await Cart.findOne({ user: session.user.id })
      : await Cart.findOne(guestCartFilter(cleanCartId));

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
      const existingById = await Cart.findOne({ cartId: cleanCartId });
      const newCartId = existingById ? crypto.randomUUID() : cleanCartId;

      cart = await Cart.create({
        cartId: newCartId,
        user: session?.user?.id || undefined,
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

    const populatedCart = await Cart.findById(cart._id).populate(
      "items.product"
    );

    return NextResponse.json(
      {
        success: true,
        message: "Product added to cart",
        cart: populatedCart,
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

    const session = await getServerSession(authOptions);
    const { cartId, productId, quantity } = await request.json();

    if (
      !Number.isInteger(productId) ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      (!session?.user?.id && (typeof cartId !== "string" || !cartId.trim()))
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid cart details" },
        { status: 400 }
      );
    }

    const product = await Product.findOne({
      id: productId,
      isActive: { $ne: false },
    });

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

    const cart = session?.user?.id
      ? await Cart.findOne({ user: session.user.id })
      : await Cart.findOne(guestCartFilter(cartId.trim()));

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

    const updatedCart = await Cart.findById(cart._id).populate(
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

    const session = await getServerSession(authOptions);
    const { cartId, productId } = await request.json();

    if (!session?.user?.id && (typeof cartId !== "string" || !cartId.trim())) {
      return NextResponse.json(
        { success: false, message: "Cart ID is required" },
        { status: 400 }
      );
    }

    const cart = session?.user?.id
      ? await Cart.findOne({ user: session.user.id })
      : await Cart.findOne(guestCartFilter(cartId.trim()));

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

    const updatedCart = await Cart.findById(cart._id).populate(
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
