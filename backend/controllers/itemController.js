import Item from "../models/Item.js";

export const createItem = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            reportType,
            location,
            date
        } = req.body;

        if (!title || !description || !category ||
            !reportType || !location || !date) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const item = await Item.create({
            title,
            description,
            category,
            reportType,
            location,
            date,
            image: req.file ? `/uploads/${req.file.filename}` : "",
            postedBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Item posted successfully",
            item
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getItems = async (req, res) => {
    try {
        const { search, category, reportType, status } = req.query;
        const filter = {};

        if (category) filter.category = category;
        if (reportType) filter.reportType = reportType;
        if (status) filter.status = status;

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } }
            ];
        }

        const items = await Item.find(filter)
            .populate("postedBy", "name")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: items.length,
            items
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch items"
        });
    }
};

export const updateItem = async (req, res) => {
    try {
        const allowedFields = [
            "title", "description", "category",
            "reportType", "location", "date", "status"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (req.file) {
            updates.image = `/uploads/${req.file.filename}`;
        }

        const item = await Item.findOneAndUpdate(
            { _id: req.params.id, postedBy: req.user._id },
            updates,
            { new: true, runValidators: true }
        );

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found or unauthorized"
            });
        }

        res.json({
            success: true,
            message: "Item updated successfully",
            item
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteItem = async (req, res) => {
    try {
        const item = await Item.findOneAndDelete({
            _id: req.params.id,
            postedBy: req.user._id
        });

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found or unauthorized"
            });
        }

        res.json({
            success: true,
            message: "Item deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid item ID"
        });
    }
};

