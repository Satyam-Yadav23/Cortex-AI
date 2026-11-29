import { randomUUID } from "node:crypto"
import { isValidObjectId } from "mongoose"
import { getAuth } from "firebase-admin/auth"
import { app } from "../config/firebase.js"
import User from "../models/user.model.js"
import redis from "../../../shared/redis/redis.js";

const sessionLifetimeSeconds = 7 * 24 * 60 * 60

const sessionUser = (user) => ({
    userId: user._id,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    plan: user.plan,
    credits: user.credits,
    totalCredits: user.totalCredits,
    planExpiresAt: user.planExpiresAt
})

const refreshUserSession = async (user) => {
    const sessionId = await redis.get(`user-session-${user._id}`)
    if (sessionId) {
        await redis.set(
            `session-${sessionId}`,
            JSON.stringify(sessionUser(user)),
            "EX",
            sessionLifetimeSeconds
        )
    }
}

export const login = async (req, res) =>{
    try {
        const token = req.body?.token
        if (typeof token !== "string" || !token) {
            return res.status(400).json({ message: "A valid sign-in token is required." })
        }

        const decoded = await getAuth(app).verifyIdToken(token);
        let user = await User.findOne({firebaseUID: decoded.uid});

        if(!user) {
            user = await User.create({
                firebaseUID: decoded.uid,
                name: decoded.name,
                email: decoded.email,
                avatar: decoded.picture
            });
        }

        const sessionId = randomUUID()
        await redis.set(`user-session-${user?._id}`, 
            sessionId
        , "EX", sessionLifetimeSeconds)
        await redis.set(`session-${sessionId}`, JSON.stringify({
            ...sessionUser(user)
        }), "EX", sessionLifetimeSeconds);

        res.cookie("session", sessionId, {
            httpOnly: true,
            secure: true,
            sameSite: "none",
            maxAge: sessionLifetimeSeconds * 1000
        });

        return res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            plan: user.plan,
            credits: user.credits,
            totalCredits: user.totalCredits,
            planExpiresAt: user.planExpiresAt
        });
    } catch (error){
        console.error("Login failed:", error?.code || error?.message)
        if (["auth/argument-error", "auth/invalid-id-token", "auth/id-token-expired", "auth/id-token-revoked"].includes(error?.code)) {
            return res.status(401).json({ message: "Your sign-in session has expired. Please sign in again." })
        }
        return res.status(500).json({message: "Login failed"});
    }
}

export const logout = async (req, res) => {
    try{
        const sessionId = req.cookies?.session
        if (sessionId) {
            const session = await redis.get(`session-${sessionId}`)
            await redis.del(`session-${sessionId}`)
            if (session) {
                const { userId } = JSON.parse(session)
                const currentSessionId = await redis.get(`user-session-${userId}`)
                if (currentSessionId === sessionId) {
                    await redis.del(`user-session-${userId}`)
                }
            }
        }

        res.clearCookie("session", {
            httpOnly: true,
            secure: true,
            sameSite: "none"
        });
        return res.status(200).json({message: "Logout successful"})
    } catch(error) {
        console.error("Logout failed:", error?.message)
        return res.status(500).json({message: "Logout failed"})
    }
}

export const updateUserPayment = async (req, res) => {
    try {
        const { plan, credits, userId, orderId } = req.body || {}
        if (!isValidObjectId(userId) || typeof orderId !== "string" || !orderId ||
            typeof plan !== "string" || !Number.isInteger(credits) || credits <= 0) {
            return res.status(400).json({ message: "Invalid payment update." })
        }

        const user = await User.findOneAndUpdate(
            { _id: userId, processedPayments: { $ne: orderId } },
            {
                $inc: { credits, totalCredits: credits },
                $set: {
                    plan,
                    planExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                },
                $addToSet: { processedPayments: orderId }
            },
            { returnDocument: "after", runValidators: true }
        )

        if (!user) {
            const existingUser = await User.findById(userId).select("+processedPayments")
            if (!existingUser) {
                return res.status(404).json({message: "User not found"})
            }
            if (existingUser.processedPayments?.includes(orderId)) {
                await refreshUserSession(existingUser)
                return res.status(200).json({ success: true, alreadyApplied: true })
            }
            return res.status(409).json({ message: "Payment update could not be applied." })
        }

        await refreshUserSession(user)
        return res.status(200).json({success: true})
    } catch (error) {
        console.error("Payment update failed:", error?.message)
        return res.status(500).json({message: "Unable to update the account after payment."})
    }
}

export const deductCredits = async (req, res) => {
    try {
        const { userId, agent } = req.body || {}
        if (!isValidObjectId(userId) || typeof agent !== "string") {
            return res.status(400).json({ message: "Invalid credit deduction request." })
        }

        const costs = {
            chat: 1,
            search: 5,
            coding: 10,
            pdf: 10,
            ppt: 10,
            vision: 10
        }
        const requiredCredits = Object.hasOwn(costs, agent) ? costs[agent] : 1
        const user = await User.findOneAndUpdate(
            { _id: userId, credits: { $gte: requiredCredits } },
            { $inc: { credits: -requiredCredits } },
            { returnDocument: "after" }
        )

        if (!user) {
            if (!await User.exists({ _id: userId })) {
                return res.status(404).json({message: "User not found"})
            }
            return res.status(400).json({message: "Insufficient credits"})
        }

        await refreshUserSession(user)
        return res.status(200).json({success: true, credits: user.credits})
    } catch (error) {
        console.error("Credit deduction failed:", error?.message)
        return res.status(500).json({message: "Unable to deduct credits."})
    }
}