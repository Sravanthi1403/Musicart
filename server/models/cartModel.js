const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    quantity: {
        type: Number,
        default: 1,
        required: true,
        min : 1,
        max : 8,
        validate : {
            validator : Number.isInteger,
            message : "Quantity must be an integer"
        }
    }
});
cartSchema.index(
    { userId: 1, productId: 1 },
    { unique: true }
);

const Cart = new mongoose.model("Cart", cartSchema);
module.exports = Cart