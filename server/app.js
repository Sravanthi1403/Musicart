const express = require('express');
const app = express();
const dotenv = require('dotenv');
const userRoutes = require('./routes/userRoute');
const productRoutes = require('./routes/productRoute');
const orderRoutes = require('./routes/orderRoute');
const cartRoutes = require('./routes/cartRoute');
const feedbackRoutes = require('./routes/feedbackRoute');
const {errorMiddleware} = require("./utils/ErrorHandler");
const cookieParser = require('cookie-parser');
const cors = require("cors");

dotenv.config({path: './.env'});
app.set('query parser', 'extended');
app.use(cookieParser());

const allowedOrigins = [
  "http://localhost:5173",
  "https://musicart-frontend-eight.vercel.app"
];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like Postman)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods : [ "GET","POST","PUT","PATCH", "DELETE" ],
  credentials: true
}));

app.use((req, res, next) => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
        if (req.get("X-CSRF-Protection") !== "1") {
            return res.status(403).json({
                success: false,
                message: "CSRF protection failed"
            });
        }
    }
    next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Preserve Express 4 validation responses for requests without a parsed body.
app.use((req, res, next) => {
  if (req.body === undefined) req.body = {};
  next();
});




app.get('/', (req, res) => {
    res.json({
        success : true,
        message : 'Server is working fine'
    })
})
// routes 

app.use('/api/user', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/feedbacks', feedbackRoutes);

app.use(errorMiddleware);

module.exports = app
