require("dotenv").config({path: require("path").join(__dirname, ".env")});
const path = require("path");
// Importing necessary modules and packages
const express = require("express");
const app = express();
const userRoutes = require("./routes/user");
const profileRoutes = require("./routes/profile");
const courseRoutes = require("./routes/Course");
const paymentRoutes = require("./routes/Payments");
const contactUsRoute = require("./routes/Contact");
const database = require("./config/database");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const { cloudinaryConnect } = require("./config/cloudinary");
const fileUpload = require("express-fileupload");

const PORT = process.env.PORT || 4000;
if (!process.env.JWT_SECRET || !process.env.MONGODB_URL) {
  throw new Error("Set JWT_SECRET and MONGODB_URL before starting");
}
app.use(express.json());
app.use(cookieParser());
if (!process.env.RENDER) app.use(cors({origin:"http://localhost:3000", credentials:true}));
app.use(
	fileUpload({
		useTempFiles: true,
		tempFileDir: "/tmp/",
	})
);

// Connecting to cloudinary
cloudinaryConnect();

// Setting up routes
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/course", courseRoutes);
if (process.env.RAZORPAY_KEY && process.env.RAZORPAY_SECRET) {
  app.use("/api/v1/payment", paymentRoutes);
} else {
  app.use("/api/v1/payment", (req,res) => res.status(503).json({success:false,message:"Payments disabled"}));
}
app.use("/api/v1/reach", contactUsRoute);


app.get("/health", (req,res) => res.json({success:true}));
app.use("/api", (req,res) => res.status(404).json({success:false,message:"Unknown API route"}));
const build = path.resolve(__dirname, "../build");
app.use(express.static(build));
app.get("*", (req,res) => res.sendFile(path.join(build,"index.html")));
database.connect().then(() => {
  app.listen(PORT, "0.0.0.0", () => console.log("StudyNotion listening on", PORT));
}).catch(err => {
  console.error("Check MongoDB URI, database user and Atlas network access:", err.name);
  process.exit(1);
});
