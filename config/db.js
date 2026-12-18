require('dotenv').config();

const {createPool}  = require('mysql2');

const mysql=require('mysql2/promise');

const newPool=mysql.createPool({

host:process.env.DB_HOST,

user:process.env.DB_USER,

password:process.env.DB_PASSWORD,

database:process.env.DB_NAME,

port:Number(process.env.DB_PORT)||3306,

waitForConnections:true,

connectionLimit:10,

allowPublicKeyRetrieval:true,
ssl:{ minVersion:'TLSv1.2', rejectUnauthorized:true }
});

module.exports=newPool;