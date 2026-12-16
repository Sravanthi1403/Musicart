const Order = require('../models/orderModel');
const { ErrorHandler } = require('../utils/ErrorHandler');
const Cart = require("../models/cartModel");
const mongoose = require("mongoose");

const placeOrder = async (req, res, next) => {
    try {
        const { address, paymentMethod } = req.body ?? {};
        const userId = req.user._id;

        if (typeof address !== "string" ||
            !address.trim() || address.length > 100) {
            throw new ErrorHandler(400, "Invalid address");
        }

        if (!["PayOnDelivery", "UPI", "Card"].includes(paymentMethod)) {
            throw new ErrorHandler(400, "Invalid payment method");
        }

        await mongoose.connection.transaction(async (session) => {

            const cartProducts = await Cart.find({ userId })
                .session(session)
                .populate("productId");

            if (cartProducts.length === 0) {
                throw new ErrorHandler(400, "Cart is empty");
            }

            let totalSum = 0;

            for (const item of cartProducts) {
                if (!item.productId) {
                    throw new ErrorHandler(400, "Product unavailable");
                }

                const price = Number(item.productId.price.replaceAll(",", ""));

                if (!Number.isFinite(price) || price <= 0 ||
                    !Number.isInteger(item.quantity) ||
                    item.quantity < 1 || item.quantity > 8) {
                    throw new ErrorHandler(400, "Invalid cart data");
                }

                totalSum += price * item.quantity;
            }

            const order = new Order({
                userId,
                username: req.user.username,
                address: address.trim(),
                paymentMethod,
                cartItems: cartProducts.map(item => ({
                    productId: item.productId._id,
                    quantity: item.quantity
                })),
                orderPrice: totalSum + 45
            });

            await order.save({ session });

            await Cart.deleteMany(
                {
                    userId,
                    _id: { $in: cartProducts.map(item => item._id) }
                },
                { session }
            );
        });

        res.status(201).json({
            message: "Order placed successfully!"
        });

    } catch (error) {
        if (error instanceof ErrorHandler) {
            return next(error);
        }

        return next(new ErrorHandler(500, "Internal server error"));
    }
};

  const getMyOrders = async (req, res, next) =>{
    try {
      const userId = req.user._id;
      const userOrders = await Order.find({ userId }).populate({
        path: 'cartItems.productId',
        model: 'Product'
      });
      
      if(!userOrders || userOrders.length === 0 ){
        return next(new ErrorHandler(404, 'Invoices is Empty!!'));
      }
      
      res.status(200).json({message:'Fetched user invoices successfully!', userOrders})
    } catch (error) {
      console.error('Error fetching orders:', error);
      return next(new ErrorHandler(500,'Internal server error'));
    }
  }
  
  module.exports = { placeOrder, getMyOrders };
