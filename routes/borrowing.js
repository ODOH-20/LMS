const express=require('express');

const router=express.Router();

const db=require('../config/db');

const {authenticateToken,authorisedRole}=require('../middleware/user');

const{body,validationResult}=require('express-validator')


router.post('/borrowBook',authenticateToken,authorisedRole('Admin','Librarian'),
  [

   body('memberId').isInt({min:8}).withMessage('memberId must be a number'),

   body('BookId').isInt({min:8}).withMessage('bookId must be a number')

  ]
  
  
  
  ,async(req,res)=>{


    const errors=validationResult(req)
    
        if(!errors.isEmpty){
          return res.status(400).json({
            errors:errors.array()
          })
        }


    const {memberId,bookId}=req.body
    if (!memberId||!bookId) {
        res.status(400).json({
            Message:"MemberId and bookId are required"
        });
    };


    let connection

    try{
        connection=await db.getConnection()
        await connection.beginTransaction()

        const [members]=await connection.query('SELECT memberId FROM membersTable WHERE memberId=?',[memberId]);

        if(members.length ===0){
            await connection.rollback()
            return res.status(400).json({
                message:'this member does not exist '
            })
        }

        const[books]=await connection.query('SELECT bookId FROM bookstable WHERE bookId=?',[bookId])

        if (books.length === 0){
            await connection.rollback()
            return res.status(500).json({
                message:'book does not exist'
            });
        }


        const[borrowed]=await connection.query('SELECT bookId FROM borrowing WHERE bookId =? AND status="Borrowed"',[bookId])

         if (borrowed.length > 0){
            return res.status(500).json({
                message:'book has been borrowed already'
            });
        }


        const[result] = await connection.query('INSERT INTO borrowing (memberId,bookId,borrowDate,dueDate) VALUES (?,?,CURDATE(),DATE_ADD(CURDATE(),INTERVAL 14 DAY))',[memberId,bookId])
        await connection.commit()
        return res.status(500).json({
             borrowingId:result.insertId,
               message:"book has been added successfully"
        });
       
    }catch(error){
        if(connection)await connection.rollback();
        console.error(error);
        return res.status(500).json({
            message:'failed to borrowed'
        });
    }finally{
        if(connection)connection.release()
    }   

});



router.get('/viewBorrowed', async (req, res) => {
  try {
    const [borrow] = await db.query(`
      SELECT 
      br.borrowingId AS borrowingId,
        m.Full_name AS memberName,
        b.title AS bookName,
        br.borrowDate AS dateBorrowed,
        br.dueDate AS dateToReturn,
        br.status AS status
      FROM borrowing br
      JOIN membersTable m ON br.memberId = m.memberId
      JOIN bookstable b ON br.bookId = b.bookId
      WHERE br.status = 'Borrowed'
    `);


    if (borrow.length === 0) {
      return res.status(200).json({
        message: 'no books are currently borrowed'
      });
    }

    return res.status(200).json({
      message: ' Review borrowed books ',
      borrowedBooks: borrow
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'failed to fetch borrowed books' });
  }
});


router.get('/borrowedByMember/:memberId', async (req, res) => {
  try {
    const { memberId } = req.params;

    if(!memberId){
        return res.status(500).json({
            message:'memberId is required'
        });
    }

    const [borrow] = await db.query(`
      SELECT 
        m.Full_name AS memberName,
        b.title AS bookName,
        br.borrowDate AS dateBorrowed,
        br.dueDate AS dateToReturn,
        br.status AS status
      FROM borrowing br
      JOIN membersTable m ON br.memberId = m.memberId
      JOIN bookstable b ON br.bookId = b.bookId
      WHERE br.memberId = ? AND br.status = 'Borrowed'
    `, [memberId]);

    if (borrow.length === 0) {
      return res.status(200).json({
        message: 'this member no dey boro book ooo!!'
      });
    }

    return res.status(200).json({
      message: 'borrowed books',
      borrowedBooks: borrow
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'failed to review member way boroboro book' });
  }
});



router.patch('/returnBook/:borrowingId', async (req, res) => {
  try {
    const { borrowingId } = req.params;

    if(!borrowingId){
      return res.status(500)({
        message:'borrowingId is required'
      });
    }

    const [result] = await db.query(
      `UPDATE borrowing SET status = 'Returned' 
       WHERE borrowingId = ? AND status = 'Borrowed'`,
      [borrowingId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'member not found or already returned'
      });
    }

    return res.status(200).json({
      message: 'member has returned book successfully'
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'failed to return book' });
  }
});


router.get('/availableBooks', async (req, res) => {
  try {
    const [books] = await db.query(`
  SELECT bookId, title, author
  FROM bookstable
  WHERE bookId NOT IN 
   (SELECT bookId FROM borrowing WHERE status = 'Borrowed')
  
`);

    if (books.length === 0) {
      return res.status(200).json({
        message: 'no available books found'
      });
    }

    return res.status(200).json({
      message: 'available books fetched successfully',
      availableBooks: books
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'failed to fetch available books' });
  }
});


router.get('/overdueBooks', async (req, res) => {
  try {
    const [overdue] = await db.query(`
      SELECT
        m.full_name AS memberName,
        b.title AS bookName,
        br.borrowDate AS dateBorrowed,
        br.dueDate AS dateToReturn,
        br.status AS status
      FROM borrowing br
      JOIN membersTable m ON br.memberId = m.memberId
      JOIN bookstable b ON br.bookId = b.bookId
      WHERE br.status = 'Borrowed'
        AND br.dueDate < CURDATE()
    `);

    if (overdue.length === 0) {
      return res.status(200).json({
        message: 'no overdue books found'
      });
    }

    return res.status(200).json({
      message: 'overdue books fetched successfully',
      overdueBooks: overdue
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'failed to fetch overdue books' });
  }
});




router.get('/filterByDate', async (req, res) => {
  try {
    const { date_start_range, date_end_range } = req.query;


    if (!date_start_range || !date_end_range) {
      return res.status(400).json({
        message: 'please provide date_start_range and date_end_range'
      });
    }

  
    const [borrowed] = await db.query(
      `
      SELECT
        m.full_name AS memberName,
        b.title AS bookName,
        br.borrowDate AS dateBorrowed,
        br.dueDate AS dateToReturn,
        br.status AS status
      FROM borrowing br
      JOIN membersTable m ON br.memberId = m.memberId
      JOIN bookstable b ON br.bookId = b.bookId
      WHERE br.borrowDate BETWEEN ? AND ?
      `,
      [date_start_range, date_end_range]
    );

    if (borrowed.length === 0) {
      return res.status(200).json({
        message: 'no borrowed books found in this date range'
      });
    }

    return res.status(200).json({
      message: 'borrowed books fetched successfully',
      borrowedBooks: borrowed
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'failed to filter borrowed books' });
  }
});


router.delete('/deleteBorrow/:id', authenticateToken,authorisedRole('Admin','Librarian'), async (req, res) => {
    try {
        const borrowingId = Number(req.params.id);

        const [result] = await db.query(
            "DELETE FROM borrowing WHERE borrowingId = ?",
            [borrowingId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Borrow record not found' });
        }

        res.status(200).json({ message: 'Borrow record deleted successfully' });
    } catch (error) {
        console.error('Error deleting borrow:', error);
        res.status(500).json({ message: 'Unable to delete borrow record', error });
    }
});


module.exports=router