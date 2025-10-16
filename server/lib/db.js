import mongoose from "mongoose";

// function to connect mongodb

export const connectDB=async()=>{
    try{
       
        mongoose.connection.on('connected',()=>{
        console.log('Database connected');
    })

        // await mongoose.connect(`${process.env.MONGODB_URI}/chat-app`)
         await mongoose.connect(process.env.MONGODB_URI);
    }
    catch (error){
        console.log("Database connection failed:", error.message);
    }
}