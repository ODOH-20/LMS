const token = sessionStorage.getItem('token');
const booksTable = document.getElementById('booksTable');
const tableMessage = document.getElementById('table-message');

let booksList = [];

if(!token){
    window.location.href = 'login.html';
} else {
    loadBooks();
}

function showMessage(text, type){
    tableMessage.textContent = '';
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = text;
    tableMessage.appendChild(alert);
}

async function loadBooks(){
    try{
        booksTable.innerHTML = `<tr><td colspan='6' class='text-center'>Loading Books...</td></tr>`;

        const response = await fetch('/book/viewBooks', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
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
            throw new Error(data.message || 'Unable to fetch books');
        }

        const books = Array.isArray(data) ? data : (data.books || []);
        booksList = books;

        booksTable.innerHTML = '';
        tableMessage.textContent = '';

        if(!books || books.length === 0){
            booksTable.innerHTML = `<tr><td colspan='6' class='text-center'>No books found. Add a book first.</td></tr>`;
            return;
        }

        books.forEach(function(book){
            const row = document.createElement('tr');
            const bookIdcell = document.createElement('td');
            const Authorcell = document.createElement('td');
            const titlecell = document.createElement('td');
            const categorycell = document.createElement('td');
            const imgcell = document.createElement('td');
            const actioncell = document.createElement('td');

            bookIdcell.textContent = book.bookId;
            Authorcell.textContent = book.Author;
            titlecell.textContent = book.title;
            categorycell.textContent = book.categoryName || 'uncategorised';
            imgcell.textContent = book.img;
            actioncell.className = 'text-center';



            const deleteButton = document.createElement('button');
            deleteButton.className = 'table-btn-action text-danger';
            deleteButton.title = 'deleteBook';
            deleteButton.innerHTML = `<i class="bi bi-trash"></i>`;
            deleteButton.addEventListener('click', function(){
                deleteBook(book.bookId);
            });
            actioncell.appendChild(deleteButton);

            const editButton = document.createElement('button');
            editButton.className = 'table-btn-action edit';
            editButton.title = 'updateBook';
            editButton.innerHTML = `<i class="bi bi-pencil-square"></i>`;
            editButton.addEventListener('click', function(){
                editBook(book.bookId);
            });
            actioncell.appendChild(editButton);

            row.appendChild(bookIdcell);
            row.appendChild(Authorcell);
            row.appendChild(titlecell);
            row.appendChild(categorycell);
            row.appendChild(imgcell);
            row.appendChild(actioncell);
            booksTable.appendChild(row);
        });
    }catch(error){
        showMessage(error.message, 'danger');
        booksTable.innerHTML = `<tr><td colspan='6' class='text-center'>Unable to load books</td></tr>`;
    }
}

async function deleteBook(bookId) {
    try{
        if(!confirm('Are you sure you want to delete this book?')) return;

        const response = await fetch(`http://localhost:3000/book/deleteBook/${bookId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();
        if(!response.ok) throw new Error(data.message || 'Unable to delete books');

        showMessage('Book has been deleted', 'success');
        await loadBooks();
    }catch(error){
        showMessage(error.message, 'danger');
    }
}

// ===== EDIT BOOK =====
const editBookModal = new bootstrap.Modal(document.getElementById('editBookModal'));
const editBookForm = document.getElementById('editBookForm');
const editBookId = document.getElementById('editBookId');
const editAuthor = document.getElementById('editAuthor');
const edittitle = document.getElementById('edittitle');
const editcategory = document.getElementById('editCategory');
const editmessage = document.getElementById('editmessage');
const updateBookButton = document.getElementById('UpdateBookButton');

let categories = [];

async function loadcategories() {
    try{
        const response = await fetch('http://localhost:3000/category/viewCategory', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if(!response.ok) throw new Error(data.message || 'Unable to view categories');

        categories = Array.isArray(data) ? data : (data.category || []);
        editcategory.innerHTML = '<option value="" disabled selected>Select Category</option>';

        categories.forEach(function(category){
            const option = document.createElement('option');
            option.value = category.categoryId;
            option.textContent = category.categoryName;
            editcategory.appendChild(option);
        });
    }catch(error){
        console.log(error);
        editcategory.innerHTML = "<option>Unable to load category</option>";
    }
}
loadcategories(); //  Only once - delete the second one at the bottom

//  Takes bookId (number), finds the book in booksList
function editBook(bookId){
    const book = booksList.find(b => b.bookId === bookId);
    if(!book){
        showMessage('Book not found', 'danger');
        return;
    }
    editBookId.value = book.bookId;
    editAuthor.value = book.Author;
    edittitle.value = book.title;
    editcategory.value = Number(book.categoryId);
    // edittitle.value = book.title;
    editmessage.textContent = '';
    editmessage.className = '';
    editBookModal.show(); // editBookModal, not editModal
}

editBookForm.addEventListener('submit', async function(event){
    event.preventDefault();

    const bookId = editBookId.value;
    const Author = editAuthor.value.trim();
    const title = edittitle.value.trim();
    const categoryId = Number(editcategory.value);

    if(!Author || !title || !categoryId){
        editmessage.textContent = 'Please fill all fields';
        editmessage.className = 'alert alert-danger';
        return;
    }

    updateBookButton.disabled = true;
    updateBookButton.textContent = "Updating...";
    editmessage.textContent = '';

    try{
        const response = await fetch(`http://localhost:3000/book/updateBook/${bookId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ Author, title, categoryId })
        });

        const data = await response.json();
        if(!response.ok) throw new Error(data.message || 'Unable to update book');

        editBookModal.hide(); // editBookModal, not editModal
        await loadBooks();
        showMessage("Book updated successfully", "success");
    }catch(error){
        editmessage.textContent = error.message;
        editmessage.className = 'alert alert-danger';
    }finally{
        updateBookButton.disabled = false;
        updateBookButton.textContent = 'Update Book';
    }
});
