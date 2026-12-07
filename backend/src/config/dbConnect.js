import mongoose from "mongoose";
import dotenv from "dotenv/config"

const url = process.env.URL

export async function dbConnect(params) {
    try {
        await mongoose.connect(url)
        console.log("Mongodb Connected");
    } catch (error) {
        console.log("Mongodb Connected", error);
    }
}