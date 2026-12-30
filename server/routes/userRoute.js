const express = require('express');
const router = express.Router();
const userControllers = require('../controllers/userController');
const {signupSchema,loginSchema} = require("../validators/authValidator");
const validate = require("../middlewares/validateMiddleware");
const isAuthenticated = require('../middlewares/authMiddleware');
const { rateLimit } = require("express-rate-limit");

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    skip: () => process.env.NODE_ENV === "production",
    message: {
        success: false,
        message: "Too many login attempts. Try again later."
    }
});

router.route('/signup').post(validate(signupSchema), userControllers.signupUser);
router.route('/login').post(loginLimiter, validate(loginSchema), userControllers.loginUser);

//secured routes 
router.route('/logout').post(isAuthenticated, userControllers.logoutUser);
// router.route('/refresh-token').post(userControllers.refreshAccessToken);
router.route('/user-profile').get(isAuthenticated, userControllers.userProfile);

module.exports = router;