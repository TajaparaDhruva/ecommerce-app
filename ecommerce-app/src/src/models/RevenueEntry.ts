
import mongoose, { Schema, models, model } from "mongoose";

const revenueEntrySchema = new Schema(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    orderNumber: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

revenueEntrySchema.index(
  { order: 1, type: 1 },
  { unique: true }
);

const RevenueEntry =
  models.RevenueEntry || model("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;
