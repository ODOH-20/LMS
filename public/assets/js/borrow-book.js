const borrowBookForm = document.getElementById('borrowBookForm');
const memberIdInput = document.getElementById('memberId');
const bookIdInput = document.getElementById('BookId');
const submitButton = document.getElementById('borrowButton');
const message = document.getElementById('message');

const token = sessionStorage.getItem('token');

if(!token){
    window.location.href = 'login.html';
}

function showMessage(text, type){
    message.textContent = '';
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = text;
    message.appendChild(alert);
}

borrowBookForm.addEventListener('submit', async function(event){
    event.preventDefault();

    const memberIdValue = Number(memberIdInput.value);
    const bookIdValue = Number(bookIdInput.value);

    if(!Number.isInteger(memberIdValue) || memberIdValue < 1 || !Number.isInteger(bookIdValue) || bookIdValue < 1){
        showMessage("Invalid detail entered - Member ID and Book ID must be numbers", "danger");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Borrowing...";

    try{
        const response = await fetch('/borrowing/borrowBook', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                memberId: memberIdValue,
                bookId: bookIdValue 
            })
        });

        const data = await response.json();

        if(!response.ok){
            if(response.status === 401){
                sessionStorage.clear();
                window.location.href = 'login.html';
                return;
            }
            throw new Error(data.message || 'Unable to borrow book');
        }

        showMessage(`Book borrowed successfully! Borrowing ID: ${data.borrowingId}`, "success");
        borrowBookForm.reset();

    } catch(error){
        showMessage(error.message, "danger");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Borrow Book';
    }
});