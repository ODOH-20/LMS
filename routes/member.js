const express=require('express');

const router=express.Router();

const bcrypt = require('bcrypt');

const jwt = require('jsonwebtoken');

const db=require('../config/db');

const { authenticateToken, authorisedRole } = require('../middleware/user');

const { body,validationResult } = require('express-validator');

router.get("/viewMember", authenticateToken,
authorisedRole('Admin', 'Librarian', 'Receptionist'),async(req,res)=>{
    try{
        const [member]=await db.query(`SELECT * FROM membersTable `)
        res.json(member)
    }catch(error){
        console.error(error)
        return res.status(500).json({
            message:'failed to view members try again later'
        })
    }
});


router.get("/viewMember/:id", authenticateToken,
authorisedRole('Admin', 'Librarian', 'Receptionist'),async(req,res)=>{
    try{
        const memberId=Number(req.params.id);
        const [member]=await db.query('SELECT * FROM membersTable WHERE memberId=?',[memberId]);
        res.json(member)

        if(member.length === 0){
            return res.status(404).json({
                message:'member not found'
            });
        }

        res.json(member)

    }catch(error){
        console.error(error)
        return res.status(500).json({
            message:'failed to view members try again later'
        })
    }
});


router.post("/addMember", authenticateToken,
authorisedRole('Admin','Receptionist'),
[
  body('Full_name').trim().notEmpty().withMessage('member Full_name is require').isLength({max:50}).withMessage('Full_name must not excess 50 characters'),

  body('Email').trim().notEmpty().withMessage('Email is require').isLength({max:30}).withMessage('Email must not excess 30 characters'),

  body('Phone_number').isInt({min:16}).withMessage('number must not excess 16 character'),

  body('Address').trim().notEmpty().withMessage('Address is require').isLength({max:200}).withMessage('address must not excess 200 characters'),

  body('RegistrationDate').trim().notEmpty().withMessage('RegistrationDate is require').isLength({max:50}).withMessage('RegistrationDate not excess 50 characters')

]
,async(req,res)=>{

   const errors=validationResult(req)
  
      if(!errors.isEmpty){
        return res.status(400).json({
          errors:errors.array()
        })
      }

    try{
        const{Full_name,Email,Phone_number,Address,RegistrationDate}=req.body;

        if(!Full_name || !Email || !Phone_number || !Address || !RegistrationDate){
            return res.status(500).json({
                message:'Full_name and Email are required'
            });
        }

        const[results]=await db.query(
            'INSERT INTO membersTable (Full_name,Email,Phone_number,Address,RegistrationDate) VALUES(?,?,?,?,?)',
            [Full_name,Email,Phone_number,Address,RegistrationDate]
        );

         const newMember= {
            Full_name:Full_name,
            Email:Email,
            Phone_number:Phone_number,
            Address:Address,
            RegistrationDate:RegistrationDate
        };


    res.json({
        message:"member have been added sucessfully",
        member:newMember
    });

    }catch(error){
        console.error(error);
        return res.status(500).json({
            message:'failed to add member try again later'
        })
    }
})




router.put("/updateMember/:id", authenticateToken,
authorisedRole('Admin','Receptionist'), async (req, res) => {
  try {
    const memberId = Number(req.params.id);
    const { Full_name, Email, Phone_number, Address } = req.body;

    if (!Full_name || !Email || !Phone_number || !Address) {
      return res.status(400).json({
        message: 'Full_name and Email are required'
      });
    }

    const [result] = await db.query(
      "UPDATE membersTable SET Full_name = ?, Email = ?, Phone_number = ?, Address = ? WHERE memberId = ?",
      [Full_name, Email, Phone_number, Address,memberId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'member not found'
      });
    }

    res.json({
      message: 'member updated successfully',
      member: { memberId, Full_name, Email, Phone_number, Address, }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'failed to update member try again later'
    });
  }
});



router.delete("/deleteMember/:id", authenticateToken,
authorisedRole('Admin','Receptionist'), async (req, res) => {
  try {
    const memberId = Number(req.params.id);

    const [result] = await db.query(
      "DELETE FROM membersTable WHERE memberId = ?",
      [memberId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'member not found'
      });
    }

    res.json({
      message: 'member deleted successfully'
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'failed to delete member try again later'
    });
  }
});



module.exports=router