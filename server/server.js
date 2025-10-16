import express from "express"
import "dotenv/config"
import cors from "cors";
import http from "http";
import { connectDB } from "./lib/db.js";
import userRoute from "./routes/userRoutes.js";
import messageRoute from "./routes/messageRoutes.js";
import { Server } from "socket.io";


const app=express();
const server=http.createServer(app);


// initialize socket.io server
export const io=new Server(server,{
    cors:{origin:"*"}
})

// store online users
export const userSocketMap={}; //{userId:sockedId}

//socket.io connection handler
io.on("connection",(socket)=>{
    const userId=socket.handshake.query.userId;
    console.log("user connected",userId);

    if(userId) userSocketMap[userId]=socket.id;

    // emit online users to all connected client
    io.emit("getOnlineUsers",Object.keys(userSocketMap));

    socket.on("disconnect",()=>{
        console.log("user Disconnected",userId);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers",Object.keys(userSocketMap))
    })

})


// middleware

app.use(express.json({limit:"4mb"}));
app.use(cors());

app.use("/api/status",(req,res)=> res.send("server is live"));
app.use("/api/auth",userRoute);
app.use("/api/messages",messageRoute)

await connectDB();


const PORT=process.env.PORT|| 5000;

server.listen(  PORT,()=>{
    console.log("server is running on PORT :" +PORT);
})


