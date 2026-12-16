const Cart = require('../models/cartModel');
const { ErrorHandler } = require('../utils/ErrorHandler');
const mongoose = require("mongoose");
const Product = require('../models/productModel');

const addProductToCart = async (req, res, next) =>{
    try {
        const {  productId } = req.query;
        if (!mongoose.isObjectIdOrHexString(productId)) {
          return next(new ErrorHandler(400, "Invalid product ID"));
        }
        const product = await Product.findById(productId);

        if (!product) {
          return next(new ErrorHandler(404, "Product not found"));
        }
        const userId = req.user._id;

        let cartItem = await Cart.findOne({ userId, productId });
    
        if (!cartItem) {
          cartItem = new Cart({ userId, productId, quantity: 1 });
        } else {
          if (cartItem.quantity >= 8) {
            return next(new ErrorHandler(400,'Quantity limit exceeded'));
          }
          cartItem.quantity++;
        }

        await cartItem.save();
    
        res.status(200).json({ message: 'Product added to cart', cartItem });
      } catch (error) {
        console.error('Error adding product to cart:', error);
        return next(new ErrorHandler(500,'Internal server error'));
      }
}

const getCartProducts = async (req, res, next) =>{
  try {
    const userId = req.user._id;
    const cartItems = await Cart.find({ userId }).populate("productId");
    if(!cartItems){
      return next(new ErrorHandler(404, 'Cart is Empty!!'));
    }
    res.status(200).json({message:'Fetched cart items successfully!', cartItems})
    
  } catch (error) {
    console.error('Error fetching cart items:', error);
    return next(new ErrorHandler(500,'Internal server error'));
  }
}

const updateCartItemQuantity = async (req, res, next) => {
  try {
      const { cartItemId, newQuantity } = req.body;
      if (!mongoose.isObjectIdOrHexString(cartItemId)) {
        return next(new ErrorHandler(400, "Invalid cart item ID"));
      }
      if (!Number.isInteger(newQuantity) || newQuantity < 1 || newQuantity > 8) {
        return next(new ErrorHandler(400, "Quantity must be an integer between 1 and 8"));
      }
      const updatedCartItem = await Cart.findOneAndUpdate(
        { _id: cartItemId, userId: req.user._id },
        { quantity: newQuantity },
        { returnDocument: 'after',
          runValidators: true
         }
      );

      if (!updatedCartItem) {
          return next(new ErrorHandler(404, 'Cart item not found'));
      }

      res.status(200).json({ message: 'Quantity updated successfully', updatedCartItem });
  } catch (error) {
      console.error('Error updating quantity:', error);
      return next(new ErrorHandler(500, 'Internal server error'));
  }
};

const deleteAllItems = async (req, res, next ) => {
  try {
    const userId = req.user._id;
    await Cart.deleteMany({ userId });
    res.status(200).json({ message: 'Cart items deleted successfully' });
  } catch (error) {
    console.error('Error deleting cart items:', error);
    return next(new ErrorHandler(500, 'Internal server error'));
  }
}

module.exports = {addProductToCart, getCartProducts, updateCartItemQuantity, deleteAllItems };