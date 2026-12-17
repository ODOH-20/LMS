

const token = sessionStorage.getItem('token');
const borrowsTable = document.getElementById('borrowsTable');
const tableMessage = document.getElementById('table-message');

if(!token){
    window.location.href = 'login.html';
} else {
    loadBorrows();
}

function showMessage(text, type){
    tableMessage.textContent = '';
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = text;
    tableMessage.appendChild(alert);
}

async function loadBorrows(){
    try{
        borrowsTable.innerHTML = `<tr><td colspan='6' class='text-center'>Loading Borrowed Books...</td></tr>`;

        const response = await fetch('/borrowing/viewBorrowed', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if(!response.ok){
            if(response.status === 401){
                sessionStorage.clear();
                window.location.href = 'login.html';
                return;
            }
            throw new Error(data.message || 'Unable to fetch borrowed books');
        }

        
        const borrows = Array.isArray(data) ? data : (data.borrowedBooks || data.borrowings || data.borrowing || data.borrows || data.borrow || data.data || []);
        console.log('Borrow API returned:', data);

        borrowsTable.innerHTML = '';
        tableMessage.textContent = '';

        if(!borrows || borrows.length === 0){
            borrowsTable.innerHTML = `<tr><td colspan='6' class='text-center'>No borrowed books found.</td></tr>`;
            return;
        }

        borrows.forEach(function(borrow){
            console.log('ONE BORROW:',borrow)
            const row = document.createElement('tr');
            const memberNamecell=document.createElement('td');
            const bookNamecell=document.createElement('td');
            const dateBorrowedcell=document.createElement('td');
            const dateToReturncell=document.createElement('td');
            const statuscell=document.createElement('td');
            const actioncell=document.createElement('td');

            memberNamecell.textContent=borrow.memberName
            bookNamecell.textContent=borrow.bookName
            dateBorrowedcell.textContent=borrow.dateBorrowed
            dateToReturncell.textContent=borrow.dateToReturn
            statuscell.textContent=borrow.status
            actioncell.innerHTML='-'

actioncell.className = 'text-center';

const deleteButton = document.createElement('button');
deleteButton.className = 'table-btn-action text-danger';
deleteButton.title = 'deleteBorrow';
deleteButton.innerHTML = `<i class="bi bi-trash"></i>`;

deleteButton.addEventListener('click', function(){

    deleteBorrow( borrow.borrowingId);
});

actioncell.appendChild(deleteButton);

           

            row.appendChild(memberNamecell)
            row.appendChild(bookNamecell)
            row.appendChild(dateBorrowedcell)
            row.appendChild(dateToReturncell)
            row.appendChild(statuscell)
            row.appendChild(actioncell)

            borrowsTable.appendChild(row)

        })

    }catch(error){
        showMessage(error.message, 'danger');
        borrowsTable.innerHTML=`<tr><td colspan='6' class='text-center'>Unable to load borrowed books</td></tr>`;
    }
}

async function deleteBorrow(borrowingId) {
    try {
        if (!confirm('Are you sure you want to delete this borrowed record?')) {
            return;
        }


        const response = await fetch(`http://localhost:3000/borrowing/deleteBorrow/${borrowingId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to delete borrowed book');
        }

        showMessage('Borrowed book has been deleted', 'success');
        await loadBorrows();

    } catch (error) {
        showMessage(error.message, 'danger');
    }
}