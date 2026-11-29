import redis from "../../shared/redis/redis.js";

const protect = async (req, res, next) => {
    const sessionId = req.cookies?.session
    if (!sessionId) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    try {
        const session = await redis.get(`session-${sessionId}`)
        if (!session) {
            return res.status(401).json({ message: "Session expired" })
        }

        req.user = JSON.parse(session)
        return next()
    } catch (error) {
        console.error("Authentication session lookup failed:", error)
        return res.status(500).json({ message: "Unable to verify session" })
    }
}

export default protect;