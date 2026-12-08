
import mongoose from "mongoose";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";

export type OrderStatus =
  | "Placed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Return Requested"
  | "Returned";

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  Placed: ["Processing", "Cancelled"],
  Processing: ["Shipped", "Cancelled"],
  Shipped: ["Delivered"],
  Delivered: ["Return Requested"],
  Cancelled: [],
  "Return Requested": ["Returned"],
  Returned: [],
};

export class OrderStatusError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "OrderStatusError";
    this.statusCode = statusCode;
  }
}

export async function updateOrderStatus(
  filter: Record<string, unknown>,
  nextStatus: OrderStatus
) {
  const session = await mongoose.startSession();

  try {
    let updatedOrder: any = null;

    await session.withTransaction(async () => {
      const order = await Order.findOne(filter).session(session);

      if (!order) {
        throw new OrderStatusError("Order not found.", 404);
      }

      const currentStatus = order.orderStatus as OrderStatus;

      if (!allowedTransitions[currentStatus]?.includes(nextStatus)) {
        throw new OrderStatusError(
          "This order status change is not allowed.",
          400
        );
      }

      const shouldRestoreStock =
        nextStatus === "Cancelled" || nextStatus === "Returned";

      if (shouldRestoreStock && !order.stockRestored) {
        for (const item of order.items) {
          const result = await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );

          if (result.matchedCount !== 1) {
            throw new OrderStatusError(
              `Product not found while restoring stock: ${item.name}`,
              409
            );
          }
        }

        order.stockRestored = true;
      }

      if (nextStatus === "Delivered") {
        await RevenueEntry.create(
          [
            {
              order: order._id,
              orderNumber: order.orderNumber,
              type: "SALE",
              amount: order.totalAmount,
            },
          ],
          { session }
        );
      }

      if (nextStatus === "Returned") {
        await RevenueEntry.create(
          [
            {
              order: order._id,
              orderNumber: order.orderNumber,
              type: "REFUND",
              amount: -order.totalAmount,
            },
          ],
          { session }
        );
      }

      order.orderStatus = nextStatus;
      await order.save({ session });

      updatedOrder = order;
    });

    return updatedOrder;
  } finally {
    await session.endSession();
  }
}
