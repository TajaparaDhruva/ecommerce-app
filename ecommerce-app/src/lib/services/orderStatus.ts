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

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export class OrderStatusError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "OrderStatusError";
    this.statusCode = statusCode;
  }
}

export function isReturnEligible(order: {
  orderStatus: string;
  deliveredAt?: Date | string | null;
  updatedAt?: Date | string | null;
  createdAt?: Date | string | null;
}) {
  if (order.orderStatus !== "Delivered") {
    return false;
  }

  const referenceDate =
    order.deliveredAt || order.updatedAt || order.createdAt;

  if (!referenceDate) {
    return false;
  }

  return Date.now() - new Date(referenceDate).getTime() <= SEVEN_DAYS_MS;
}

export async function updateOrderStatus(
  filter: Record<string, unknown>,
  nextStatus: OrderStatus,
  options?: { reason?: string }
) {
  const session = await mongoose.startSession();
  const cleanReason = options?.reason?.trim() || "";

  try {
    let updatedOrder: unknown = null;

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

      if (nextStatus === "Return Requested" && !isReturnEligible(order)) {
        throw new OrderStatusError(
          "Return window has expired. Returns are only allowed within 7 days of delivery.",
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
        order.deliveredAt = new Date();

        if (order.paymentMethod === "COD") {
          order.paymentStatus = "Paid";
        }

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

      if (nextStatus === "Cancelled" && cleanReason) {
        order.cancelReason = cleanReason;
      }

      if (nextStatus === "Return Requested" && cleanReason) {
        order.returnReason = cleanReason;
      }

      if (!Array.isArray(order.statusHistory) || order.statusHistory.length === 0) {
        order.statusHistory = [
          {
            status: currentStatus,
            changedAt: order.createdAt || new Date(),
          },
        ];
      }

      order.statusHistory.push({
        status: nextStatus,
        changedAt: new Date(),
        ...(cleanReason ? { reason: cleanReason } : {}),
      });

      order.orderStatus = nextStatus;
      await order.save({ session });

      updatedOrder = order;
    });

    return updatedOrder;
  } finally {
    await session.endSession();
  }
}
