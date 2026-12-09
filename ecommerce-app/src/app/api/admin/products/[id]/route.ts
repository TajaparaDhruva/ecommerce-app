import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { productSchema } from "@/lib/validations";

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

    const parsed = productSchema.omit({ id: true }).safeParse({
      name: body.name,
      category: body.category,
      price: Number(body.price),
      oldPrice: Number(body.oldPrice),
      rating: Number(body.rating),
      stock: Number(body.stock),
      image: body.image,
      color: body.color,
      description: body.description,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message ||
            "Please provide valid product details",
        },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {
      ...parsed.data,
      image: parsed.data.image || "",
    };

    if (typeof body.isActive === "boolean") {
      updateData.isActive = body.isActive;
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
