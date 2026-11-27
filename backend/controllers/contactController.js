
import ContactRequest from "../models/ContactRequest.js";
import Item from "../models/Item.js";

export const createContactRequest = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a message."
            });
        }

        const item = await Item.findById(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found."
            });
        }

        if (item.postedBy.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot contact yourself about your own report."
            });
        }

        if (item.status === "Resolved") {
            return res.status(400).json({
                success: false,
                message: "This item has already been resolved."
            });
        }

        const request = await ContactRequest.create({
            item: item._id,
            sender: req.user._id,
            recipient: item.postedBy,
            message: message.trim()
        });

        res.status(201).json({
            success: true,
            message: "Contact request sent successfully.",
            request
        });

    } catch (error) {
        console.error("Create request error:", error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getReceivedRequests = async (req, res) => {
    try {
        const requests = await ContactRequest.find({
            recipient: req.user._id
        })
            .populate("sender", "name")
            .populate("item", "title reportType location image")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get requests error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to load contact requests."
        });
    }
};

export const updateContactRequestStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Approved or Rejected."
            });
        }

        const request = await ContactRequest.findById(req.params.requestId);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Contact request not found."
            });
        }

        if (request.recipient.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this request."
            });
        }

        if (request.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This request has already been processed."
            });
        }

        request.status = status;
        await request.save();

        if (status === "Approved") {
            await Item.findByIdAndUpdate(request.item, {
                status: "Resolved"
            });
        }

        res.status(200).json({
            success: true,
            message: `Contact request ${status.toLowerCase()} successfully.`,
            request
        });

    } catch (error) {
        console.error("Update request error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
