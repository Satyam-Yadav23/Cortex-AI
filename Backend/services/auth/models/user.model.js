import { model, Schema } from "mongoose";

const UserSchema = new Schema({
    firebaseUID: {
        type: String, 
        unique: true
    },
    name: String,
    email: String,
    avatar: String,
    plan: {
        type: String,
        default: "free"
    },
    credits: {
        type: Number,
        default: 100
    },
    totalCredits: {
        type: Number,
        default: 100
    },
    processedPayments: {
        type: [String],
        default: [],
        select: false
    },
    planExpiresAt: Date
}, {timestamps: true}
);

const User = model("User", UserSchema);
export default User;