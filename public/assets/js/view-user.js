const token = sessionStorage.getItem('token');
const usersTable = document.getElementById('usersTable');
const tableMessage = document.getElementById('table-message');
const searchUser = document.getElementById('searchUser');
let usersList = [];

searchUser.addEventListener("input", function(){
    const searchValue=this.value.toLowerCase();
    const rows = document.querySelectorAll('#usersTable tr')
    rows.forEach(row => {
        const rowText = row.textContent.toLowerCase();

        if(rowText.includes(searchValue)){
           row.style.display='';
        }else{
            row.style.display='none';
        }
    })
})

if(!token){
    window.location.href = 'login.html';
} else {
    loadUsers();
}

function showMessage(text, type){
    tableMessage.textContent = '';
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = text;
    tableMessage.appendChild(alert);
}

async function loadUsers(){
    try{
        usersTable.innerHTML = `<tr><td colspan='5' class='text-center'>Loading Users...</td></tr>`;
        const response = await fetch('/user/viewUsers', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if(!response.ok){
            if(response.status === 401){ sessionStorage.clear(); window.location.href = 'login.html'; return; }
            throw new Error(data.message || 'Unable to fetch users');
        }
        const users = Array.isArray(data) ? data : (data.users || []);
        usersList = users;
        usersTable.innerHTML = '';
        tableMessage.textContent = '';
        if(!users || users.length === 0){
            usersTable.innerHTML = `<tr><td colspan='5' class='text-center'>No users found.</td></tr>`;
            return;
        }
        users.forEach(function(user){
            const row = document.createElement('tr');
            const userIdcell = document.createElement('td');
            const Full_namecell = document.createElement('td');
            const Emailcell = document.createElement('td');
            const Rolecell = document.createElement('td');
            const actioncell = document.createElement('td');

            userIdcell.textContent = user.UserId;
            Full_namecell.textContent = user.Full_name;
            Emailcell.textContent = user.Email;
            Rolecell.textContent = user.role;

            const deleteButton = document.createElement('button');
            deleteButton.className = 'table-btn-action text-danger';
            deleteButton.title = 'deleteUser';
            deleteButton.innerHTML = `<i class="bi bi-trash"></i>`;
            deleteButton.addEventListener('click', function(){ deleteUser(user.UserId); });
            actioncell.appendChild(deleteButton);

            const editButton = document.createElement('button');
            editButton.className = 'table-btn-action edit';
            editButton.title = 'updateUser';
            editButton.innerHTML = `<i class="bi bi-pencil-square"></i>`;
            editButton.addEventListener('click', function(){ editUser(user.UserId); });
            actioncell.appendChild(editButton);

            row.appendChild(userIdcell);
            row.appendChild(Full_namecell);
            row.appendChild(Emailcell);
            row.appendChild(Rolecell);
            row.appendChild(actioncell);
            usersTable.appendChild(row);
        });
    }catch(error){
        showMessage(error.message, 'danger');
        usersTable.innerHTML = `<tr><td colspan='5' class='text-center'>Unable to load users</td></tr>`;
    }
}

async function deleteUser(userId) {
    try{
        if(!confirm('Are you sure you want to delete this user?')) return;
        const response = await fetch(`/user/deleteUser/${userId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if(!response.ok) throw new Error(data.message || 'Unable to delete user');
        showMessage('User has been deleted', 'success');
        await loadUsers();
    }catch(error){
        showMessage(error.message, 'danger');
    }
}

async function editUser(userId) {
    const user = usersList.find(u => u.UserId === userId);
    if (!user) return;
    document.getElementById('editUserId').value = user.UserId;
    document.getElementById('editFullName').value = user.Full_name;
    document.getElementById('editEmail').value = user.Email;
    document.getElementById('editPassword').value = ''; 
    document.getElementById('editRole').value = user.role;
    document.getElementById('editUserMessage').innerHTML = '';
    new bootstrap.Modal(document.getElementById('editUserModal')).show();
}

document.getElementById('editUserForm').addEventListener('submit', async function(e){
    e.preventDefault();
    const userId = document.getElementById('editUserId').value;
    const response = await fetch(`/user/updateUser/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
            Full_name: document.getElementById('editFullName').value,
            Email: document.getElementById('editEmail').value,
            password: document.getElementById('editPassword').value, 
            role: document.getElementById('editRole').value // 
        })
    });
    const data = await response.json();
    if(!response.ok){
        document.getElementById('editUserMessage').innerHTML = `<div class="alert alert-danger">${data.message}</div>`;
        return;
    }
    bootstrap.Modal.getInstance(document.getElementById('editUserModal')).hide();
    showMessage('User updated successfully', 'success');
    await loadUsers();
});





