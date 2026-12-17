const express=require("express")

const router=express.Router();

const db=require('../config/db');

const jwt=require("jsonwebtoken");

const multer=require('multer');

const path=require('path');

const storage=multer.diskStorage({
  destination:function(req,file,cb){
    cb(null,'uploads/')
  },
  filename:function(req,file,cb){

    cb(null,Date.now()+path.extname(file.originalname))

  }
})

const upload=multer({storage:storage})

const {authenticateToken,authorisedRole}=require('../middleware/user');

const{body,validationResult}=require('express-validator')

router.get("/viewBooks", authenticateToken,
authorisedRole('Admin', 'Librarian', 'Receptionist'),
async (req, res) => {

    try {

        const [books] = await db.query(`
            SELECT 
                b.bookId,
                b.title,
                b.Author,
                b.img,
                c.categoryName
            FROM booksTable AS b
            INNER JOIN categorytable AS c
            ON b.categoryId = c.categoryId
        `);

        res.status(200).json(books);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve books'
        });

    }

});
router.get("/view-Books",async (req, res) => {

    try {

        const [books] = await db.query(`
            SELECT 
                b.bookId,
                b.title,
                b.Author,
                b.img,
                c.categoryName
            FROM booksTable AS b
            INNER JOIN categorytable AS c
            ON b.categoryId = c.categoryId
        `);

        res.status(200).json(books);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve books'
        });

    }

});



router.get('/viewPaginatedBooks',authenticateToken,authorisedRole('Admin','Librarian','Receptionist'), async (req, res) => {
  try {

    let page = Number(req.query.page) || 1;
    let limit = Number(req.query.limit) || 5;

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        message: 'limit must be between 1 and 100, and page must be at least 1'
      });
    }

    const offset = (page - 1) * limit;

    const [books] = await db.query(
      `SELECT b.title, b.Author,b.img, c.categoryName
       FROM booksTable AS b
       LEFT JOIN categorytable AS c
       ON b.categoryId = c.categoryId
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    // Count total books
    const [countResult] = await db.query(
      'SELECT COUNT(*) AS total FROM booksTable'
    );

    const totalBooks = countResult[0].total;

    const totalPages = Math.ceil(totalBooks / limit);

    res.json({
      currentPage: page,
      totalPages: totalPages,
      totalBooks: totalBooks,
      bookstable: books,
      perPageLimit: limit
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'failed to retrieve books'
    });
  }
});




router.get("/viewByCategory/:id",authenticateToken,authorisedRole('Admin','Librarian','Receptionist'),async(req,res)=>{
    try{
        const categoryId=Number(req.params.id);
        const[category]=await db.query('SELECT b.title,b.author,b.img c.categoryName FROM booksTable AS b INNER JOIN categoryTable AS c ON b.categoryId = c.categoryId WHERE c.categoryId = ?;',[categoryId]);

         if(category.length === 0){
            return res.status(404).json({
                message:'book not found'
            });
        }
         
        res.json(category);

    }catch(error){
        console.error(error)
        return(res.status(500).json({
            message:'book unavailable'
        }))
    }
});





router.post(
  "/addBooks",upload.single('img'),authenticateToken,authorisedRole('Admin','Librarian'),
  [

    body('Author').trim().notEmpty().withMessage('book Author is require').isLength({max:30}).withMessage('Author must not excess 30 characters'),

    
    body('title').trim().notEmpty().withMessage('book title is require').isLength({max:50}).withMessage('title must not excess 50 characters'),

    body('categoryId').isInt({min:1}).withMessage('Id must be a number'),

    // body('img').trim().notEmpty().withMessage('book img is require').isLength({max:50}).withMessage('img must not excess 50 characters')

  ],async(req,res)=>{

    const errors=validationResult(req)

    if(!errors.isEmpty){
      return res.status(400).json({
        errors:errors.array()
      })
    }

    
    try{
        const{title,Author,categoryId}=req.body;
        const img=req.file ? req.file.filename:null;

        if(!title||!Author || !categoryId ||!img){
            return res.status(400).json({
                message:'title and author, category,image are required'
            });
        };
        
        const[results]=await db.query(
            'INSERT INTO booksTable (title,Author,categoryId,img) VALUES(?,?,?,?)',
            [title,Author,categoryId,img]
        );


        const newBook= {
            title:title,
            author:Author,
            categoryId:categoryId,
            img:img
        };


    res.json({
        message:"book have been added sucessfully",
        books:newBook
    });


    // }catch(error){
    //     console.error(error);
    //     return res.status(500).json({
    //         message:'failed to add book'
    //     });
    // }


       }catch (error) {

            console.error(error);

            if (error.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(400).json({
                    message: 'The  category does not exist'
                });
            }

            res.status(500).json({
                message: 'An error occurred while adding the book'
            });

        }



    });

   
router.get('/viewBooks/:id',authenticateToken,authorisedRole('Admin','Librarian','Receptionist'),async(req,res)=>{
    try{
        const bookId=Number(req.params.id);
        const [books]=await db.query('SELECT * FROM booksTable WHERE bookId=?', [bookId]);
        
        if(books.length ===0){
            return res.status(404).json({
                message:'book not found'
            });
        }
         
        res.json(books);

    }catch(error){
        console.error(error);
        res.status(500).json({
            message:'failed to fetch book'
        })
    }

});




router.put("/updatebook/:id",authenticateToken,authorisedRole('Admin'),async(req,res)=>{

    try{
        const bookId=Number(req.params.id);
        const{title,Author,categoryId,}=req.body;
        if(!title||!Author||!categoryId){
            return res.status(400).json({
                message:'title and author,category required'
            });
        }

        const[results]=await db.query('UPDATE booksTable SET title=?,Author=?,categoryId=? WHERE bookId=?',[title,Author,categoryId,bookId])

        if (results.affectedRows ===0){
            return res.status(404).json({
                message:'book not found'
            });

        }

        res.json('book updated successfully');

    }catch(error){
        console.error(error);
        res.status(500).json({
            message:'failed to update book'
        })

    }
    
});


router.delete('/deletebook/:bookId',authenticateToken,authorisedRole('Admin'),async(req,res)=>{

  try {
    const bookId = Number(req.params.bookId);

    const [result] = await db.query(
      "DELETE FROM booksTable WHERE bookId = ?",
      [bookId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'book not found'
      });
    }

    res.json({
      message: 'book deleted successfully'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'failed to delete book'
    });
  }
});

   
    



router.get("/searchBooks",authenticateToken,authorisedRole('Admin','Librarian','Receptionist') ,async (req, res) => {
  try {
    const { title, author, categoryId, sort } = req.query;

    let sql = `SELECT booksTable.bookId, booksTable.title, booksTable.Author, categoryTable.categoryName 
               FROM booksTable 
               INNER JOIN categoryTable ON booksTable.categoryId = categoryTable.categoryId 
               WHERE 1=1`;
    let params = [];

    if (author) {
      sql += ` AND booksTable.Author LIKE ?`;
      params.push(`%${author}%`);
    }

    if (title) {
      sql += ` AND booksTable.title LIKE ?`;
      params.push(`%${title}%`);
    }

    if (categoryId) {
      if (!/^\d+$/.test(categoryId)) {
        return res.status(400).json({ message: 'category must be a number' });
      }
      sql += ` AND booksTable.categoryId = ?`;
      params.push(categoryId);
    }

    if (sort === 'authorAsc') {
      sql += ` ORDER BY booksTable.Author ASC`;
    } else if (sort === 'authorDesc') {
      sql += ` ORDER BY booksTable.Author DESC`;
    } else {
      sql += ` ORDER BY booksTable.bookId`;
    }

    const [books] = await db.query(sql, params);

    res.json(books);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to find book' });
  }
});




  module.exports=router 

