import express from "express";
import mongoose from "mongoose";
import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";
import Item from "../models/Item.js";
import User from "../models/User.js";
import ContactRequest from "../models/ContactRequest.js";

const router = express.Router();

// All admin routes require authentication and admin permission
router.use(protect, adminOnly);

// Dashboard statistics
router.get("/stats", async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalItems = await Item.countDocuments();
        const activeItems = await Item.countDocuments({ status: "Active" });
        const resolvedItems = await Item.countDocuments({ status: "Resolved" });
        const totalRequests = await ContactRequest.countDocuments();

        res.json({
            success: true,
            stats: {
                totalUsers,
                totalItems,
                activeItems,
                resolvedItems,
                totalRequests
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load dashboard statistics"
        });
    }
});

// Get all reported items
router.get("/items", async (req, res) => {
    try {
        const items = await Item.find()
            .populate("postedBy", "name email")
            .sort({ createdAt: -1 });

        res.json({ success: true, items });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load items"
        });
    }
});

// Admin updates an item's status
router.patch("/items/:id/status", async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Active", "Resolved"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Active or Resolved"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid item ID"
            });
        }

        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        item.status = status;
        await item.save();

        res.json({
            success: true,
            message: "Item status updated successfully",
            item
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to update item status"
        });
    }
});

// Admin approves or rejects any contact request
router.patch("/requests/:id/status", async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Approved or Rejected"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid request ID"
            });
        }

        const request = await ContactRequest.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Contact request not found"
            });
        }

        if (request.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This request has already been processed"
            });
        }

        request.status = status;
        await request.save();

        // Mark the associated item as resolved when approved
        if (status === "Approved") {
            await Item.findByIdAndUpdate(request.item, {
                status: "Resolved"
            });
        }

        res.json({
            success: true,
            message: `Contact request ${status.toLowerCase()} successfully`,
            request
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to update contact request"
        });
    }
});

// Get all contact requests
router.get("/requests", async (req, res) => {
    try {
        const requests = await ContactRequest.find()
            .populate("item", "title status")
            .populate("sender", "name email")
            .populate("recipient", "name email")
            .sort({ createdAt: -1 });

        res.json({ success: true, requests });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load contact requests"
        });
    }
});

export default router;
