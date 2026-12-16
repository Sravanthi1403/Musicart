const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const { ErrorHandler } = require('../utils/ErrorHandler');


const isAuthenticated = async (req, res, next) =>{
    try {
        // console.log(req.cookies.accessToken)
        const {token} = req.cookies 
        
        if(!token) {
            return next(new ErrorHandler(401, 'Unauthorized request'));
        }

        const decodedToken = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        const user = await User.findById(decodedToken?._id).select("-password")

        if(!user){
            return next(new ErrorHandler(401, "Invalid Token"))
        }

        req.user = user;
        next()

    } catch (error) {
        if (error.name === "TokenExpiredError") {
        return next(new ErrorHandler(401, "Session expired. Please log in again"));
    }

    if (error.name === "JsonWebTokenError" ||
        error.name === "NotBeforeError") {
        return next(new ErrorHandler(401, "Invalid token"));
    }
        return next(new ErrorHandler(500, 'Internal Server Error')); 
    }
}
module.exports = isAuthenticated