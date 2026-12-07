// import express from "express"
// import { dbConnect } from "./src/config/dbConnect.js"
// // import cors from "cors"
// import userRoute from "./src/routes/userRoute.js"
// import dotenv from "dotenv/config"
// import documentRoutes from "./src/routes/documentRoutes.js"
// import chatRoute from "./src/routes/chatRoute.js"
// // import { testEmailConnection } from "./src/utils/sendEmail.js"
// import cors from "cors"

// const app = express()
// const portNo = process.env.PORT

// // testEmailConnection();
// //database mongodb connection
// dbConnect()

// app.use(express.json())
// //api routes
// app.use("/user", userRoute)
// app.use("/document", documentRoutes)
// app.use("/chat", chatRoute)



// //accessing the 
// app.use(cors({
//     origin: "http://localhost:5173",
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
// }));

// app.listen(portNo, () => {
//     console.log(`Server is Running At Port No : ${portNo}`);
// })


import "dotenv/config";
import express from "express";
import cors from "cors";

import { dbConnect } from "./src/config/dbConnect.js";
import userRoute from "./src/routes/userRoute.js";
import documentRoutes from "./src/routes/documentRoutes.js";
import chatRoute from "./src/routes/chatRoute.js";

const app = express();

const portNo = process.env.PORT || 8000;

// CORS must come before all API routes
app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

// MongoDB connection
dbConnect();

// API Routes
app.use("/user", userRoute);
app.use("/document", documentRoutes);
app.use("/chat", chatRoute);

// Test Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AI Document Assistant API is running!"
    });
});

// Start Server
app.listen(portNo, () => {
    console.log(`Server is Running At Port No: ${portNo}`);
});
