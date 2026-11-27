import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        category: {
            type: String,
            enum: [
                "Electronics",
                "ID Cards",
                "Books",
                "Accessories",
                "Clothing",
                "Other"
            ],
            required: true
        },

        reportType: {
            type: String,
            enum: ["Lost", "Found"],
            required: true
        },

        location: {
            type: String,
            required: true
        },

        date: {
            type: Date,
            required: true
        },

        image: {
            type: String,
            default: ""
        },

        status: {
            type: String,
            enum: ["Active", "Resolved"],
            default: "Active"
        },

        postedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    { timestamps: true }
);

const Item = mongoose.model("Item", itemSchema);

export default Item;
