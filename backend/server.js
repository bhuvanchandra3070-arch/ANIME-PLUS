const express=require("express");const mongoose=require("mongoose");const cors=require("cors");const dotenv=require("dotenv");const path=require("path");dotenv.config();
const app=express();const PORT=process.env.PORT||5000;
app.use(cors());app.use(express.json({limit:"1mb"}));app.use(express.urlencoded({extended:true}));app.use(express.static(path.join(__dirname,"..")));
if(process.env.MONGO_URI&&!process.env.MONGO_URI.includes("username:password")){mongoose.connect(process.env.MONGO_URI).then(()=>console.log("MongoDB connected")).catch(e=>console.error("MongoDB connection failed:",e.message));}else{console.warn("MONGO_URI is not configured.");}
app.use("/api/auth",require("./routes/auth"));app.use("/api/anime",require("./routes/anime"));app.use("/api/admin",require("./routes/admin"));
app.get("/api",(req,res)=>res.json({success:true,message:"ANIME.PLUS API is running",version:"2.1.0",endpoints:{auth:"/api/auth",anime:"/api/anime",admin:"/api/admin"}}));
app.use((err,req,res,next)=>{console.error("API error:",err.message);res.status(err.status||500).json({success:false,message:"Internal server error"});});
const pages=["login","register","forgot-password","browse","trailers","movies","schedule","watchlist","premium","profile","watch","admin"];
pages.forEach(page=>{app.get(`/${page}`,(req,res)=>res.sendFile(path.join(__dirname,"..",`${page}.html`)));app.get(`/${page}.html`,(req,res)=>res.sendFile(path.join(__dirname,"..",`${page}.html`)));});
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"..","index.html")));
app.listen(PORT,()=>console.log(`ANIME.PLUS API listening on port ${PORT}`));