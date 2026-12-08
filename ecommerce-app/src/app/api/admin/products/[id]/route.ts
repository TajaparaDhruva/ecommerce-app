import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "admin";
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const productId = Number(id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    await connectDB();

    if (
      typeof body.isActive === "boolean" &&
      Object.keys(body).length === 1
    ) {
      const product = await Product.findOneAndUpdate(
        { id: productId },
        { isActive: body.isActive },
        { new: true, runValidators: true }
      );

      if (!product) {
        return NextResponse.json(
          { message: "Product not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        message: body.isActive
          ? "Product activated successfully"
          : "Product deactivated successfully",
        product,
      });
    }

    const {
      name,
      category,
      price,
      oldPrice,
      rating,
      stock,
      emoji,
      color,
      description,
      isActive,
    } = body;

    if (
      !name?.trim() ||
      !category?.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Number.isFinite(Number(oldPrice)) ||
      Number(oldPrice) < 0 ||
      !Number.isFinite(Number(rating)) ||
      Number(rating) < 0 ||
      Number(rating) > 5 ||
      stock === undefined ||
      stock === null ||
      stock === "" ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0 ||
      !emoji?.trim() ||
      !color?.trim() ||
      !description?.trim()
    ) {
      return NextResponse.json(
        { message: "Please provide valid product details" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {
      name: name.trim(),
      category: category.trim(),
      price: Number(price),
      oldPrice: Number(oldPrice),
      rating: Number(rating),
      stock: Number(stock),
      emoji: emoji.trim(),
      color: color.trim(),
      description: description.trim(),
    };

    if (typeof isActive === "boolean") {
      updateData.isActive = isActive;
    }

    const product = await Product.findOneAndUpdate(
      { id: productId },
      updateData,
      { new: true, runValidators: true }
    );

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Admin product PATCH error:", error);

    return NextResponse.json(
      { message: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { message: "Admin access required" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const productId = Number(id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await Product.findOneAndDelete({ id: productId });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Admin product DELETE error:", error);

    return NextResponse.json(
      { message: "Failed to delete product" },
      { status: 500 }
    );
  }
}
