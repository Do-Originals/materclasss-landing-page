import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";

export const runtime = "nodejs";

const ALLOWED_PRICES = [99900, 49900, 29900, 9900];
const DEFAULT_AMOUNT = 9900;

function sanitizeNote(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, 255) : undefined;
}

export async function POST(req: NextRequest) {
  try {
    const keyId =
      process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: "Razorpay configuration error." },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => ({}));

    let amount = DEFAULT_AMOUNT;
    if (body.amount !== undefined && body.amount !== null) {
      const requestedAmount = Number(body.amount);
      if (
        Number.isInteger(requestedAmount) &&
        ALLOWED_PRICES.includes(requestedAmount)
      ) {
        amount = requestedAmount;
      }
    }

    const notes: Record<string, string> = {};
    const course = sanitizeNote(body.course);
    const name = sanitizeNote(body.name);
    const email = sanitizeNote(body.email);
    const phone = sanitizeNote(body.phone);
    const reference = sanitizeNote(body.reference);

    if (course) notes.course = course;
    if (name) notes.name = name;
    if (email) notes.email = email;
    if (phone) notes.phone = phone;
    if (reference) notes.reference = reference;

    const currency = "INR";
    const receipt = `receipt_${Date.now()}`;

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt,
      ...(Object.keys(notes).length > 0 ? { notes } : {}),
    });

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId,
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("Error creating Razorpay order:", error);

    const description =
      typeof error?.error?.description === "string"
        ? error.error.description.toLowerCase()
        : "";

    if (
      error?.statusCode === 401 ||
      (error?.error?.code === "BAD_REQUEST_ERROR" &&
        description.includes("authenticat"))
    ) {
      return NextResponse.json(
        { error: "Authentication failed." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: "An error occurred while creating the order." },
      { status: 500 }
    );
  }
}
