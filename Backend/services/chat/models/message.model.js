import mongoose, { model, Schema } from "mongoose";

const fileSchema = new Schema({
    name: String,
    content: String
}, {
    _id: false
})

const attachmentSchema = new Schema({
    name: String,
    mimetype: String,
    size: Number
}, {
    _id: false
})

const artifactSchema = new Schema ({
    id: Number,
    type: String,
    title: String,
    files: [fileSchema]
}, {
    _id: false
})

const messageSchema = new Schema ({
    conversationId: {
        type: mongoose.Types.ObjectId,
        ref: "Conversation"
    },
    role: {
        type: String,
        enum: ["user", "assistant"]
    },
    content:{
        type: String
    },
    images: {
        type: [String]
    },
    attachment: attachmentSchema,
    artifacts: [artifactSchema]
}, {
    timestamps: true
});

const Message = model("Message", messageSchema);
export default Message;