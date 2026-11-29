export const getCurrentUser = async (req, res) => {
    try{
        if (!req.user?.userId) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        return res.status(200).json({
            _id: req.user.userId,
            name: req.user.name,
            email: req.user.email,
            avatar: req.user.avatar,
            plan: req.user.plan,
            credits: req.user.credits,
            totalCredits: req.user.totalCredits,
            planExpiresAt: req.user.planExpiresAt
        });
    } catch (error) {
        console.error("Failed to load current user:", error?.message)
        return res.status(500).json({message: "Unable to load your account right now."});
    }
}