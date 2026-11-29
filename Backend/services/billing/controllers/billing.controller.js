import axios from "axios"
import { PLANS } from "../config/Plans.js"
import razorpay from "../config/razorpay.js"
import Payment from "../models/payment.model.js"
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto"

export const createOrder = async (req, res) => {
    try {
        const plan = req.body?.plan
        const userId = req.headers["x-user-id"]
        if (!userId) {
            return res.status(401).json({ message: "Sign in before starting checkout." })
        }
        const selectedPlan = typeof plan === "string" && Object.hasOwn(PLANS, plan)
            ? PLANS[plan]
            : null

        if (!selectedPlan || selectedPlan.amount <= 0 || selectedPlan.credits <= 0) {
            return res.status(400).json({message: "Select a valid paid plan."})
        }

        const order = await razorpay.orders.create({
            amount: selectedPlan.amount * 100,
            currency: "INR",
            receipt: `ctx-${randomUUID().replace(/-/g, "").slice(0, 32)}`
        })

        await Payment.create({
            userId,
            orderId: order.id,
            amount: selectedPlan.amount,
            credits: selectedPlan.credits,
            plan: selectedPlan.id,
            currency: order.currency,
            status: "created"
        })

        return res.status(200).json({order, plan: selectedPlan})
    } catch (error) {
        console.error("Failed to create payment order:", error?.message)
        return res.status(500).json({message: "Unable to start checkout. Please try again."})
    }
}

export const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body || {}
        const userId = req.headers["x-user-id"]
        if (!userId || typeof razorpay_order_id !== "string" ||
            typeof razorpay_payment_id !== "string" ||
            typeof razorpay_signature !== "string" ||
            !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ message: "Payment verification details are incomplete." })
        }
        if (!process.env.RAZORPAY_KEY_SECRET) {
            console.error("Payment verification is unavailable: Razorpay secret is not configured.")
            return res.status(503).json({ message: "Payment verification is temporarily unavailable." })
        }

        const expectedSignature = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest()
        const providedSignature = Buffer.from(razorpay_signature, "hex")
        
        if (providedSignature.length !== expectedSignature.length ||
            !timingSafeEqual(expectedSignature, providedSignature)) {
            return res.status(400).json({message: "Payment verification failed."})
        }

        const payment = await Payment.findOne({orderId: razorpay_order_id})
        if(!payment) {
            return res.status(404).json({message: "Payment not found."})
        }
        if (payment.userId !== userId) {
            return res.status(403).json({ message: "This payment does not belong to your account." })
        }
        if (payment.status === "paid") {
            if (payment.paymentId !== razorpay_payment_id) {
                return res.status(409).json({ message: "This order was already verified with a different payment." })
            }
            return res.status(200).json({message: "Payment verified successfully"})
        }
        if (payment.status !== "created") {
            return res.status(409).json({ message: "This payment cannot be verified in its current state." })
        }

        await axios.post(`${process.env.AUTH_SERVICE}/update-plan`, {
            userId: payment.userId,
            plan: payment.plan,
            credits: payment.credits,
            orderId: payment.orderId
        })

        const updatedPayment = await Payment.findOneAndUpdate(
            { orderId: razorpay_order_id, status: "created" },
            { $set: { status: "paid", paymentId: razorpay_payment_id } },
            { returnDocument: "after" }
        )
        if (!updatedPayment) {
            const currentPayment = await Payment.findOne({ orderId: razorpay_order_id })
            if (currentPayment?.status !== "paid" || currentPayment.paymentId !== razorpay_payment_id) {
                return res.status(409).json({ message: "Payment verification is already in progress." })
            }
        }

        return res.status(200).json({message: "Payment verified successfully"})
    } catch (error) {
        console.error("Failed to verify payment:", error?.message)
        return res.status(500).json({message: "Payment verification could not be completed. Please contact support if you were charged."})
    }
}