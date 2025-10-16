import { Children, createContext, useEffect, useState } from "react";
import axios from 'axios'
import {toast} from "react-hot-toast"
import {io} from "socket.io-client"

const backendUrl= import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL=backendUrl;

export const AuthContext=createContext();

export const AuthProvider=({children})=>{

const [token,setToken]=useState(localStorage.getItem("token"));
const [authUser,setAuthUser]=useState(null);
const [onlineUsers,setOnlineUsers]=useState([]);
const [socket,setSocket]=useState(null);


const connectSocket = (userData) => {
  if (!userData) return;

  const newSocket = io(backendUrl, {
    query: { userId: userData._id },
  });

  setSocket(newSocket);

  newSocket.on("connect", () => {
    console.log("Socket connected ✅");
  });

  newSocket.on("disconnect", () => {
    console.log("Socket disconnected ❌");
  });

  // Listen for online users from server
  newSocket.on("online-users", (users) => {
    setOnlineUsers(users);
    console.log("Online Users:", users);
  });

  // Listen for new user coming online
  newSocket.on("user-joined", (user) => {
    setOnlineUsers((prev) => [...prev, user]);
  });

  // Listen for user disconnect
  newSocket.on("user-left", (userId) => {
    setOnlineUsers((prev) => prev.filter((u) => u._id !== userId));
  });
};




// check if user is authenticated and if so set the user data and connect socket

const checkAuth=async()=>{
    try{
       const {data}  = await axios.get("/api/auth/check");
        if(data.success){
            setAuthUser(data.user);
            connectSocket(data.user);
        }
    }
    catch(error){
          console.log("AuthContext mai error hai")
           toast.error(error.message)
    }

}
 
// login function to handle user authentication and socket connection

const login=async (state,Credentials)=>{
   try{
        const {data}=await axios.post(`/api/auth/${state}`,Credentials);

        if (data.success){
             setAuthUser(data.userData);
             connectSocket(data.userData);
             axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
             setToken(data.token);
             localStorage.setItem("token",data.token);
             toast.success(data.message)
        }else{
            toast.error(data.message)
        }
   }
   catch(error){
         toast.error(error.message)
   }
}
// In AuthContext.js inside the login function


// logout fuction to handle user logout and socket disconnection

// const logout=async()=>{
//     localStorage.removeItem("token");
//     setToken(null);
//     setOnlineUsers(null);
//     setOnlineUsers([]);
//     axios.defaults.headers.common["token"]=null;
//     socket.disconnect();

// }

const logout = async () => {
  try {
   
    if (socket) {
      socket.disconnect();
      setSocket(null);
    }

   
    localStorage.removeItem("token");
    setToken(null);
    setAuthUser(null);
    setOnlineUsers([]);

   
    delete axios.defaults.headers.common["Authorization"];

    
    toast.success("Logged out successfully");
  } catch (error) {
    console.error("Logout error:", error.message);
    toast.error("Failed to logout");
  }
};

//update profile function to handle user profile update

const updateProfile= async(body)=>{
      try{
        const {data}=await axios.put("/api/auth/update-profile",body);
       
        if(data.success){
            setAuthUser(data.user);
           
      //  if (data.token) {
      //   localStorage.setItem("token", data.token);
      //   setToken(data.token);
      //  axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      // }

       if (data.token) {
           localStorage.setItem("token", data.token);
            setToken(data.token);
            axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
       }
         toast.success("profile updated successfully")
    }
       }catch(error){
            toast.error(error.response?.data?.message || error.message);
      }
}

useEffect(()=>{
    if(token){
       axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
         checkAuth();
    }
    else {
        delete axios.defaults.headers.common["Authorization"];
    }
   
}, [token]);

const value={
           axios,
           authUser,
           onlineUsers,
           socket,
           login,
           logout,
           updateProfile

    }
    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}



