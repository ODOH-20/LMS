const express=require("express");

const router=express.Router();

const db=require('../config/db');

const bcrypt=require('bcrypt');

const jwt=require('jsonwebtoken');

const { authenticateToken, authorisedRole } = require('../middleware/user');

const{body,validationResult}=require('express-validator')

router.post('/registerUser',authenticateToken,authorisedRole('Admin','Receptionist'),
[
     body('Full_name').trim().notEmpty().withMessage('Full_name is require').isLength({max:50}).withMessage('Full_name must not excess 50 characters'),

     body('Email').trim().notEmpty().withMessage('Email is require').isLength({max:50}).withMessage('Email must not excess 50 characters'),

     body('password').isInt({min:8}).withMessage('Id must be a number'),

     body('role').trim().notEmpty().withMessage('role is require').isLength({max:50}).withMessage('role must not excess 50 characters'),

     body('imagePath').trim().notEmpty().withMessage('imagePath is require').isLength({max:50}).withMessage('imagePath must not excess 50 characters')
]

,async(req,res)=>{

    const errors=validationResult(req)
    
        if(!errors.isEmpty){
          return res.status(400).json({
            errors:errors.array()
          })
        }

     try{
        const{Full_name,Email,password,role,imagePath}=req.body;

        if(!Full_name || !Email || !password ||!role ||!imagePath){
            return res.status(400).json({
                message:'Full_name and Email are required'
            });
        }

        const [existing] = await db.query('SELECT * FROM user WHERE Email = ?', [Email]);

            if (existing.length > 0) {
                return res.status(400).json({
                     message: 'Email already exists, please Login instead'
                });

                }

        if(password.length<8){
           return res.send('password must exceed 8 character')
        }

        const hashespassword=await bcrypt.hash(password,12);

        const[results]=await db.query(
            'INSERT INTO user (Full_name,Email,password,role,imagePath) VALUES(?,?,?,?,?)',
            [Full_name,Email,hashespassword,role,imagePath]
        );

         const newUser= {
            Full_name:Full_name,
            Email:Email,
            password:hashespassword,
            role:role,
            imagePath:imagePath

        };


    res.json({
        message:"user have been added sucessfully",
        User:newUser
    });

    }catch(error){
        console.error(error);
        return res.status(500).json({
            message:'failed to add user try again later'
        })
    }
});


router.post('/Login',async(req,res)=>{
    try{
        const{Email,password}=req.body;

        if( !Email || !password){
            return res.status(400).json({
                message:'Email and password are required'
            });
        }

        const [users]=await db.query('SELECT * FROM user WHERE Email=?',[Email])
        
        if(users.length===0){
           return res.status(400).json({
            message:'Email invalid'
           });
        }


        const user=users[0]

        const ispasswordvalid=await bcrypt.compare(password,user.password);

        if(!ispasswordvalid){
            return res.status(400).json({
                message:'invalid Email or password'
            });
        }

        const token=jwt.sign(
            {
            userId:user.UserId,
            Email:user.Email,
            role:user.role
        },
        process.env.JWT_SECRET,{
            expiresIn:'1h'
        }
    );

    return res.status(200).json({
        message:'you have successfully logged in',
        token:token,
        user:{
            userId:user.UserId,
            Full_name:user.Full_name,
            Email:user.Email,
            role:user.role
        }
        
    });


        

    }catch(error){
        console.error(error);
       return res.status (400).json({
        message:'failed to login try again later'
       });
    }
});



router.put('/updateUser/:id', authenticateToken, authorisedRole('Admin'), async (req, res) => {
    try {
        const { Full_name, Email, password, role } = req.body;
        const { id } = req.params;

        if (!Full_name || !Email || !password || !role) {
            return res.status(400).json({
                message: 'Full_name, Email, password and role are required'
            });
        }

        const [users] = await db.query('SELECT * FROM user WHERE UserId = ?', [id]);

        if (users.length === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const [existing] = await db.query('SELECT * FROM user WHERE Email = ? AND UserId != ?', [Email, id]);

        if (existing.length > 0) {
            return res.status(400).json({
                message: 'Email already exists, please use another Email'
            });
        }

       if (password.length < 8) {
    return res.status(400).json({ message: 'password must exceed 8 characters' });
        }
        const hashespassword = await bcrypt.hash(password, 12);

        const [results] = await db.query(
            'UPDATE user SET Full_name = ?, Email = ?, password = ?, role = ? WHERE UserId = ?',
            [Full_name, Email, hashespassword, role, id]
        );

        const updatedUser = {
            Full_name: Full_name,
            Email: Email,
            password: hashespassword,
            role: role
        };

        res.json({
            message: "user have been updated sucessfully",
            User: updatedUser
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'failed to update user try again later'
        })
    }
});






router.get('/viewUsers', async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT
        UserId,
        Full_name,
        Email,
        role,
        created_at
      FROM user
      ORDER BY userId ASC
    `);

    if (users.length === 0) {
      return res.status(200).json({
        message: 'No users found',
        users: []
      });
    }

    return res.status(200).json({
      message: 'Users retrieved successfully',
      users: users
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Failed to fetch users' });
  }
});



router.delete('/deleteUser/:id', authenticateToken, authorisedRole('Admin'), async (req, res) => {
    try {
        const userId = Number(req.params.id);

        const [result] = await db.query(
            "DELETE FROM user WHERE userId = ?",
            [userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Unable to delete user', error });
    }
});

 module.exports=router 