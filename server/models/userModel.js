const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


const userSchema = new mongoose.Schema({
    username :{
        type: String,
        required:true,
        index: true
    },
    phone :{
        type: String,
        required:true,
        unique: true
    },
    email :{
        type: String,
        required:true,
        unique: true
    },
    password :{
        type: String,
        required:true,
    },
    refreshToken:{
        type: String
    }
},{timestamps:true});

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;

    this.password = await bcrypt.hash(this.password, 10);
});

// compare the password using schema method
userSchema.methods.comparePassword = async function(password){
    try {
        return await bcrypt.compare(password, this.password);
    } catch (error) {
        console.error(error);
    }
}

//json web token
userSchema.methods.generateAccessToken = function(){
    try {
        return jwt.sign({
            _id : this._id,
            email : this.email,
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn:process.env.ACCESS_TOKEN_EXPIRY
        }
        );
    } catch (error) {
        console.error(error);
    }
};
userSchema.methods.generateRefreshToken = function(){
    try {
        return jwt.sign({
            _id : this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn:process.env.REFRESH_TOKEN_EXPIRY
        }
        );
    } catch (error) {
        console.error(error);
    }
};


// define the model or the collection name
const User = new mongoose.model("User", userSchema);

module.exports = User;