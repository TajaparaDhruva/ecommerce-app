"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { PackageIcon } from "@/components/Icons";

type OrderItem = {
  name: string;
  price: number;
  quantity: number;
};

type StatusHistoryItem = {
  status: string;
  changedAt: string;
  reason?: string;
};

type CustomerOrder = {
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: OrderItem[];
  subtotal: number;
  shippingCharge: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  statusHistory?: StatusHistoryItem[];
  cancelReason?: string;
  returnReason?: string;
  deliveredAt?: string;
  updatedAt?: string;
  createdAt: string;
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function checkReturnEligible(order: CustomerOrder | null) {
  if (!order || order.orderStatus !== "Delivered") {
    return false;
  }

  const returnReferenceDate =
    order.deliveredAt || order.updatedAt || order.createdAt;

  return (
    Date.now() - new Date(returnReferenceDate).getTime() <= SEVEN_DAYS_MS
  );
}

export default function OrderDetailsPage() {
  const params = useParams<{ orderNumber: string }>();

  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [canReturnWithinWindow, setCanReturnWithinWindow] = useState(false);
  const [loading, setLoading] = useState(Boolean(params.orderNumber));
  const [error, setError] = useState("");

  const [reason, setReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  useEffect(() => {
    if (!params.orderNumber) {
      return;
    }

    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/orders/${encodeURIComponent(params.orderNumber)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch order.");
        }

        setOrder(data.order);
        setCanReturnWithinWindow(checkReturnEligible(data.order));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [params.orderNumber]);

  const handleDownloadInvoice = () => {
    if (!order) return;

    try {
      setInvoiceLoading(true);

      const doc = new jsPDF();
      const formattedDate = new Date(order.createdAt).toLocaleDateString(
        "en-IN"
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(24);
      doc.text("ShopEase", 14, 20);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("Your Everyday Shopping Destination", 14, 27);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(19);
      doc.text("INVOICE", 196, 20, { align: "right" });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Invoice No: ${order.orderNumber}`, 196, 28, {
        align: "right",
      });
      doc.text(`Order Date: ${formattedDate}`, 196, 34, {
        align: "right",
      });
      doc.text(`Order Status: ${order.orderStatus}`, 196, 40, {
        align: "right",
      });

      doc.setDrawColor(220, 220, 220);
      doc.line(14, 46, 196, 46);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text("BILL TO", 14, 57);
      doc.text("SHIPPING ADDRESS", 110, 57);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);

      doc.text(order.customer.name, 14, 65);
      doc.text(order.customer.email, 14, 72);
      doc.text(order.customer.phone, 14, 79);

      const addressLines = doc.splitTextToSize(
        `${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}`,
        80
      );

      doc.text(order.customer.name, 110, 65);
      doc.text(addressLines, 110, 72);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("ORDER ITEMS", 14, 94);

      autoTable(doc, {
        startY: 100,
        head: [["Product", "Unit Price", "Quantity", "Total"]],
        body: order.items.map((item) => [
          item.name,
          `Rs. ${item.price.toLocaleString("en-IN")}`,
          String(item.quantity),
          `Rs. ${(item.price * item.quantity).toLocaleString("en-IN")}`,
        ]),
        theme: "grid",
        headStyles: {
          fillColor: [249, 115, 22],
          textColor: 255,
          fontStyle: "bold",
        },
        styles: {
          font: "helvetica",
          fontSize: 9,
          cellPadding: 4,
        },
        columnStyles: {
          0: { cellWidth: 85 },
          1: { cellWidth: 32 },
          2: { cellWidth: 25, halign: "center" },
          3: { cellWidth: 40, halign: "right" },
        },
      });

      const finalY =
        (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
          .finalY;

      autoTable(doc, {
        startY: finalY + 10,
        margin: { left: 105, right: 14 },
        body: [
          ["Subtotal", `Rs. ${order.subtotal.toLocaleString("en-IN")}`],
          [
            "Shipping",
            order.shippingCharge === 0
              ? "Free"
              : `Rs. ${order.shippingCharge.toLocaleString("en-IN")}`,
          ],
          [
            "Total Amount",
            `Rs. ${order.totalAmount.toLocaleString("en-IN")}`,
          ],
        ],
        theme: "plain",
        styles: {
          font: "helvetica",
          fontSize: 10,
          cellPadding: 4,
        },
        columnStyles: {
          0: { fontStyle: "bold" },
          1: { halign: "right" },
        },
        didParseCell(data) {
          if (data.row.index === 2) {
            data.cell.styles.fontStyle = "bold";
            data.cell.styles.fontSize = 12;
          }
        },
      });

      const summaryFinalY =
        (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable
          .finalY;

      const paymentY = summaryFinalY + 15;

      if (paymentY > 260) {
        doc.addPage();
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text("PAYMENT INFORMATION", 14, 20);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text(`Payment Method: ${order.paymentMethod}`, 14, 28);
        doc.text(`Payment Status: ${order.paymentStatus}`, 14, 35);
        doc.text("Thank you for shopping with ShopEase!", 14, 55);
      } else {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text("PAYMENT INFORMATION", 14, paymentY);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text(
          `Payment Method: ${order.paymentMethod}`,
          14,
          paymentY + 8
        );
        doc.text(
          `Payment Status: ${order.paymentStatus}`,
          14,
          paymentY + 15
        );

        doc.setFont("helvetica", "italic");
        doc.text(
          "Thank you for shopping with ShopEase!",
          14,
          paymentY + 30
        );
      }

      const safeOrderNumber = order.orderNumber.replace(
        /[^a-zA-Z0-9-_]/g,
        "-"
      );

      doc.save(`ShopEase-Invoice-${safeOrderNumber}.pdf`);
    } catch {
      window.alert("Unable to generate invoice. Please try again.");
    } finally {
      setInvoiceLoading(false);
    }
  };

  const handleOrderAction = async (action: "cancel" | "return") => {
    if (!order) return;

    const cleanReason = reason.trim();

    if (cleanReason.length < 3) {
      setActionError(
        action === "cancel"
          ? "Please enter a cancellation reason (at least 3 characters)."
          : "Please enter a return reason (at least 3 characters)."
      );
      return;
    }

    const confirmed = window.confirm(
      action === "cancel"
        ? "Are you sure you want to cancel this order?"
        : "Are you sure you want to request a return?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setActionMessage("");
      setActionError("");

      const response = await fetch(
        `/api/orders/${encodeURIComponent(order.orderNumber)}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action,
            reason: cleanReason,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to process request.");
      }

      setOrder(data.order);
      setCanReturnWithinWindow(checkReturnEligible(data.order));
      setReason("");
      setActionMessage(data.message);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="font-semibold text-gray-600">
          Loading order details...
        </p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-500">
            <PackageIcon className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Order Not Found
          </h1>
          <p className="mt-2 text-gray-500">
            {error || "This order could not be found."}
          </p>
          <Link
            href="/orders"
            className="mt-6 inline-block rounded-xl bg-orange-500 px-6 py-3 font-bold text-white hover:bg-orange-600"
          >
            Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  const canCancel = ["Placed", "Processing"].includes(order.orderStatus);

  const historyList =
    order.statusHistory && order.statusHistory.length > 0
      ? order.statusHistory
      : [
          {
            status: order.orderStatus,
            changedAt: order.createdAt,
          },
        ];

  return (
    <main className="min-h-screen bg-[#f8f9fc] px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/orders"
          className="text-sm font-semibold text-gray-500 hover:text-orange-500"
        >
          ← Back to My Orders
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Order Details
            </h1>
            <p className="mt-2 break-all text-sm text-gray-500">
              Order #{order.orderNumber}
            </p>
          </div>

          <span className="w-fit rounded-full bg-orange-50 px-5 py-2 text-sm font-bold text-orange-700">
            {order.orderStatus}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={handleDownloadInvoice}
            disabled={invoiceLoading}
            className="rounded-xl bg-gray-900 px-6 py-3 font-bold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {invoiceLoading ? "Generating Invoice..." : "↓ Download PDF Invoice"}
          </button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Customer Information
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-sm text-gray-500">Full Name</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {order.customer.name}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="mt-1 break-all font-semibold text-gray-900">
                  {order.customer.email}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {order.customer.phone}
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Shipping Address
            </h2>

            <div className="mt-5 space-y-2 text-gray-700">
              <p className="font-semibold">{order.customer.name}</p>
              <p>{order.shippingAddress.address}</p>
              <p>
                {order.shippingAddress.city},{" "}
                {order.shippingAddress.state}
              </p>
              <p>PIN: {order.shippingAddress.pincode}</p>
            </div>
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Ordered Products
          </h2>

          <div className="mt-6 divide-y divide-gray-100">
            {order.items.map((item, index) => (
              <div
                key={`${order.orderNumber}-${index}`}
                className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-bold text-gray-900">{item.name}</p>
                  <p className="mt-1 text-sm text-gray-500">
                    ₹{item.price.toLocaleString("en-IN")} × {item.quantity}
                  </p>
                </div>

                <p className="font-bold text-gray-900">
                  ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Payment Information
            </h2>

            <div className="mt-5 space-y-4">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Payment Method</span>
                <span className="font-semibold text-gray-900">
                  {order.paymentMethod}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Payment Status</span>
                <span className="font-semibold text-orange-600">
                  {order.paymentStatus}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">Order Date</span>
                <span className="text-right font-semibold text-gray-900">
                  {new Date(order.createdAt).toLocaleDateString("en-IN")}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900">
              Price Summary
            </h2>

            <div className="mt-5 space-y-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>
                  ₹{order.subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>
                  {order.shippingCharge === 0
                    ? "Free"
                    : `₹${order.shippingCharge.toLocaleString("en-IN")}`}
                </span>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <div className="flex justify-between text-lg font-extrabold text-gray-900">
                  <span>Total</span>
                  <span className="text-orange-500">
                    ₹{order.totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Order Status History
          </h2>

          <div className="mt-5 space-y-3">
            {historyList.map((entry, index) => (
              <div
                key={`${entry.status}-${index}`}
                className="flex flex-col justify-between gap-2 rounded-xl border border-gray-100 bg-gray-50 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-gray-900">{entry.status}</p>
                  {entry.reason && (
                    <p className="mt-1 text-sm text-gray-600">
                      Reason: {entry.reason}
                    </p>
                  )}
                </div>

                <p className="text-xs text-gray-500">
                  {new Date(entry.changedAt).toLocaleString("en-IN", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Order Actions
          </h2>

          {order.cancelReason && (
            <p className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
              <span className="font-semibold">Cancellation Reason:</span>{" "}
              {order.cancelReason}
            </p>
          )}

          {order.returnReason && (
            <p className="mt-4 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
              <span className="font-semibold">Return Reason:</span>{" "}
              {order.returnReason}
            </p>
          )}

          {actionMessage && (
            <p className="mt-4 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-700">
              {actionMessage}
            </p>
          )}

          {actionError && (
            <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm font-medium text-red-600">
              {actionError}
            </p>
          )}

          {(canCancel || canReturnWithinWindow) && (
            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="order-action-reason"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  {canCancel ? "Cancellation Reason" : "Return Reason"}
                </label>

                <textarea
                  id="order-action-reason"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder={
                    canCancel
                      ? "Please explain why you want to cancel this order..."
                      : "Please explain why you want to return this order (eligible within 7 days of delivery)..."
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              {canCancel && (
                <button
                  onClick={() => handleOrderAction("cancel")}
                  disabled={actionLoading}
                  className="rounded-xl bg-red-500 px-6 py-3 font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading ? "Please wait..." : "Cancel Order"}
                </button>
              )}

              {canReturnWithinWindow && (
                <button
                  onClick={() => handleOrderAction("return")}
                  disabled={actionLoading}
                  className="rounded-xl bg-orange-500 px-6 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading ? "Please wait..." : "Request Return"}
                </button>
              )}
            </div>
          )}

          {order.orderStatus === "Delivered" && !canReturnWithinWindow && (
            <p className="mt-4 text-sm text-gray-500">
              The 7-day return window for this order has expired.
            </p>
          )}

          {["Shipped", "Cancelled", "Return Requested", "Returned"].includes(
            order.orderStatus
          ) && (
            <p className="mt-4 text-sm text-gray-500">
              No further actions are available for this order.
            </p>
          )}
        </section>

        <div className="mt-8 text-center">
          <Link
            href="/products"
            className="inline-block rounded-xl bg-orange-500 px-8 py-4 font-bold text-white transition hover:bg-orange-600"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}
