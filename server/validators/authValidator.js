const {z} = require('zod');

// Keep the existing API messages for missing fields and invalid JSON types.
const typeError = (expected, requiredMessage = "Required") => ({ input }) => {
    if (input === undefined) return requiredMessage;
    const received = input === null ? "null" : Array.isArray(input) ? "array" : typeof input;
    return `Expected ${expected}, received ${received}`;
};

const requiredString = (message, checks) => z.string({ error: typeError("string", message) }).pipe(checks);
const objectOptions = { error: typeError("object") };
const indianPhoneRegex = /^[6-9]\d{9}$/;
  
const signupSchema = z.object({
    username: requiredString("Name is required", z.string()
    .trim()
    .min(3,{ message:"Name must be at least of 3 characters."})
    .max(255,{message:"Name must not be more than 255 characters"})),
    phone: requiredString("Mobile number is required", z.string()
    .regex(indianPhoneRegex, 'Invalid Number!')),
    email: requiredString("Email is required", z.string()
    .trim()
    .email({message:"Invalid email address"})
    .min(3,{message:"Email must be at least of 3 characters"})
    .max(255,{message:"Email must not be more than 255 characters"})),
    password: requiredString("Password is required", z.string()
    .min(6,{message:"Password must be at least of 6 characters"})
    .max(20,{message: "Password can't be greater than 20 characters"})),
}, objectOptions);

const loginSchema = z.object({
    PhoneOrEmail: requiredString("email or mobile number is required", z.string()
        .trim()
        .min(3, { message: "Value must be at least of 3 characters" })
        .max(255, { message: "Value must not be more than 255 characters" })
        .refine(value => {
            // Checking if value is either an email or a valid phone number
            return z.string().email().safeParse(value).success ||
            indianPhoneRegex.test(value);
        }, { message: "Invalid email address or mobile number" })),
    password: requiredString("Password is required", z.string()
        .min(6, { message: "Password must be at least of 6 characters" })
        .max(20, { message: "Password can't be greater than 20 characters" })),
}, objectOptions);


module.exports = {signupSchema, loginSchema};