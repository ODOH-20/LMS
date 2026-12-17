const express=require("express")

const router=express.Router();

const db=require('../config/db');

const { authenticateToken, authorisedRole } = require('../middleware/user');

const{body,validationResult}=require('express-validator')

router.get('/viewCategory',async(req,res)=>{
    try{
        const[category]=await db.query('SELECT * FROM categoryTable');
                res.json(category)
    }catch(error){
        console.error(error)
        return(res.status(500).json({
            message:'failed to retrive category'
        }))
    }
});

router.post('/addCategory',authenticateToken,authorisedRole('Admin','Receptionist'),

[
        body('categoryName').trim().notEmpty().withMessage('categoryName is require').isLength({max:50}).withMessage('categoryName must not excess 50 characters'),

        body('categoryDescriptions').trim().notEmpty().withMessage('categoryDescription is require').isLength({max:100}).withMessage('categoryDescriptions must not excess 100 characters')
    ]


,async(req,res)=>{


    const errors=validationResult(req)
    
        if(!errors.isEmpty){
          return res.status(400).json({
            errors:errors.array()
          })
        }

    

    try{
        const{categoryName,categoryDescriptions}=req.body;

        if( !categoryName || !categoryDescriptions){
            return res.status(400).json({
                message:' categoryName,categoryDescriptions are required'
            });
        };
        
        const[results]=await db.query(
            'INSERT INTO categoryTable (categoryName,categoryDescriptions) VALUES(?,?)',
            [categoryName,categoryDescriptions]
        );


        const newCategory= {
            categoryName:categoryName,
            categoryDescriptions:categoryDescriptions
        };


    res.json({
        message:"category have been added sucessfully",
        category:newCategory
    });


    }catch(error){
        console.error(error);
        return res.status(500).json({
            message:'failed to add category successfully'
        });
    }

    });


    router.delete('/deleteCategory/:id', authenticateToken, authorisedRole('Admin','Librarian'), async (req, res) => {
    try {
        const categoryId = Number(req.params.id);

        const [result] = await db.query(
            "DELETE FROM categorytable WHERE categoryId = ?",
            [categoryId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Category not found' });
        }

        res.status(200).json({ message: 'Category deleted successfully' });
    } catch (error) {
        console.error('Error deleting category:', error);
        res.status(500).json({ message: 'Unable to delete category', error });
    }
});

// EDIT CATEGORY;


router.put("/updateCategory/:id", authenticateToken, authorisedRole('Admin','Librarian'), async (req, res) => {
  try {
    const categoryId = Number(req.params.id);
    const { categoryName,categoryDescriptions} = req.body;

    if (!categoryName || !categoryDescriptions) {
      return res.status(400).json({ message: 'categoryName and categoryDescriptions is required' });
    }

    const [result] = await db.query(
      "UPDATE categoryTable SET categoryName = ?,categoryDescriptions=? WHERE categoryId = ?",
      [categoryName,categoryDescriptions, categoryId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'category not found' });
    }

    res.json({ message: 'category updated successfully' });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'failed to update category' });
  }
});

  module.exports=router 