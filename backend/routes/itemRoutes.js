
import express from "express";
import Item from "../models/Item.js";

import {
    createItem,
    getItems,
    updateItem,
    deleteItem
} from "../controllers/itemController.js";

import {
    createContactRequest,
    getReceivedRequests,
    updateContactRequestStatus
} from "../controllers/contactController.js";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Get all items
router.get("/", getItems);

// Get my reports
router.get("/my", protect, async (req, res) => {
    try {
        const items = await Item.find({ postedBy: req.user._id })
            .populate("postedBy", "name")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: items.length,
            items
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch your reports"
        });
    }
});

// Get received contact requests
router.get("/contact/received", protect, getReceivedRequests);

// Approve or reject a contact request
router.patch(
    "/contact/:requestId/status",
    protect,
    updateContactRequestStatus
);

// Send a contact request
router.post("/:itemId/contact", protect, createContactRequest);

// Create an item
router.post("/", protect, upload.single("image"), createItem);

// Update an item
router.put("/:id", protect, upload.single("image"), updateItem);

// Delete an item
router.delete("/:id", protect, deleteItem);

export default router;
