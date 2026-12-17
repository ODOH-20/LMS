const path=require('path')

const rateLimit=require('express-rate-limit');

const helmet=require('helmet');

const express=require('express');

const cors=require('cors');

const app = express();

app.use(cors());

app.use(express.static(path.join(__dirname,'public')))

app.use('/uploads',express.static('uploads'))

const authLimit=rateLimit({

    windowMs:15 * 60 * 1000,
    limit:5,
    standardHeaders:true,

    legacyHeaders:true,

    message:'too many login attempt try again later'
});





app.use(helmet());

app.use((err,req,res,next)=>{    res.json({
        message: "internal error"
    })
})

const bookRoutes=require("./routes/book");

const categoryRoutes=require("./routes/category");

const memberRoutes=require("./routes/member");

const borrowingRoutes=require('./routes/borrowing');

const userRoutes=require('./routes/user');



app.use(express.json());

app.use((req,res,next)=>{
    // console.log("request recieved")
    console.log(`request recieved at ${req.method} ${req.url} ${new Date().toLocaleTimeString()}`);
    next()
});

app.get("/",(req,res)=>{
    res.send("welcome to our library management system")
})

app.use("/book",bookRoutes);

app.use("/category",categoryRoutes);

app.use("/member",memberRoutes);

app.use('/borrowing',borrowingRoutes);

app.use('/user',authLimit,userRoutes);



app.use((req,res)=>{
    return(res.status(404).json({
        message:"routes not found"
    }));
})


app.use((err,req,res,next)=>{
    console.log(err.stack)
    return(res.status(500).json({
        message:"error not found"
    }));
});

// app.listen(3000,()=>{
//     console.log("server is running on port 3000")
// });

const PORT=process.env.PORT ||3000;
app.listen(PORT,()=>{
    console.log(`server running on port${PORT}`);
});