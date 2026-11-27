
import mongoose from "mongoose";

const contactRequestSchema = new mongoose.Schema(
    {
        item: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Item",
            required: true
        },
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
        },
        status: {
            type: String,
            enum: ["Pending", "Reviewed", "Approved", "Rejected", "Closed"],
            default: "Pending"
        }
    },
    { timestamps: true }
);

export default mongoose.model("ContactRequest", contactRequestSchema);
