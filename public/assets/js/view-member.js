const token = sessionStorage.getItem('token');
const membersTable = document.getElementById('membersTable');
const tableMessage = document.getElementById('table-message');

if(!token){
    window.location.href = 'login.html';
} else {
    loadMembers();
}

function showMessage(text, type){
    tableMessage.textContent = '';
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = text;
    tableMessage.appendChild(alert);
}

async function loadMembers(){
    try{
        membersTable.innerHTML = `<tr><td colspan='7' class='text-center'>Loading Members...</td></tr>`;

        const response = await fetch('/member/viewMember', {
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
            throw new Error(data.message || 'Unable to fetch members');
        }

        const members = Array.isArray(data) ? data : (data.members || []);

        membersList = members;

        membersTable.innerHTML = '';
        tableMessage.textContent = '';

        if(!members || members.length === 0){
            membersTable.innerHTML = `<tr><td colspan='7' class='text-center'>No members found. Add a member first.</td></tr>`;
            return;
        }

        members.forEach(function(member){
            const row = document.createElement('tr');

            const memberIdcell = document.createElement('td');
            const Full_namecell = document.createElement('td');
            const Emailcell = document.createElement('td');
            const Phone_numbercell = document.createElement('td');
            const Addresscell = document.createElement('td');
            const RegistrationDatecell = document.createElement('td');
            const actioncell = document.createElement('td');

            memberIdcell.textContent = member.memberId;
            Full_namecell.textContent = member.Full_name;
            Emailcell.textContent = member.Email;
            Phone_numbercell.textContent = member.Phone_number;
            Addresscell.textContent = member.Address;
            RegistrationDatecell.textContent = member.RegistrationDate;

            // ✅ DELETE button - INSIDE the loop
            const deleteButton = document.createElement('button');
            deleteButton.className = 'table-btn-action text-danger';
            deleteButton.title = 'deleteMember';
            deleteButton.innerHTML = `<i class="bi bi-trash"></i>`;
            deleteButton.addEventListener('click', function(){
                deleteMember(member.memberId);
            });
            actioncell.appendChild(deleteButton);

            // ✅ EDIT button - INSIDE the loop
            const editButton = document.createElement('button');
            editButton.className = 'table-btn-action edit';
            editButton.title = 'updateMember';
            editButton.innerHTML = `<i class="bi bi-pencil-square"></i>`;
            editButton.addEventListener('click', function(){
                editMember(member.memberId);
            });
            actioncell.appendChild(editButton);

            // ✅ ALL 7 cells, in order, including Address
            row.appendChild(memberIdcell);
            row.appendChild(Full_namecell);
            row.appendChild(Emailcell);
            row.appendChild(Phone_numbercell);
            row.appendChild(Addresscell);
            row.appendChild(RegistrationDatecell);
            row.appendChild(actioncell);

            membersTable.appendChild(row);
        });

    }catch(error){
        showMessage(error.message, 'danger');
        membersTable.innerHTML = `<tr><td colspan='7' class='text-center'>Unable to load members</td></tr>`;
    }
}

async function deleteMember(memberId) {
    try{
        if(!confirm('Are you sure you want to delete this member?')) return;

        const response = await fetch(`/member/deleteMember/${memberId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = await response.json();
        if(!response.ok) throw new Error(data.message || 'Unable to delete member');

        showMessage('Member has been deleted', 'success');
        await loadMembers();
    }catch(error){
        showMessage(error.message, 'danger');
    }
}


// ✅ EDIT - fill modal and show it
let membersList = []; // we will fill this in loadMembers

async function editMember(memberId) {
    const member = membersList.find(m => m.memberId === memberId);
    if (!member) return;

    document.getElementById('editMemberId').value = member.memberId;
    document.getElementById('editFullName').value = member.Full_name;
    document.getElementById('editEmail').value = member.Email;
    document.getElementById('editPhoneNumber').value = member.Phone_number;
    document.getElementById('editAddress').value = member.Address;

    document.getElementById('editMemberMessage').innerHTML = '';
    new bootstrap.Modal(document.getElementById('editMemberModal')).show();
}

// ✅ SUBMIT edit
document.getElementById('editMemberForm').addEventListener('submit', async function(e){
    e.preventDefault();

    const memberId = document.getElementById('editMemberId').value;

    const response = await fetch(`/member/updateMember/${memberId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            Full_name: document.getElementById('editFullName').value,
            Email: document.getElementById('editEmail').value,
            Phone_number: document.getElementById('editPhoneNumber').value,
            Address: document.getElementById('editAddress').value
        })
    });

    const data = await response.json();
    if(!response.ok){
        document.getElementById('editMemberMessage').innerHTML = `<div class="alert alert-danger">${data.message}</div>`;
        return;
    }

    bootstrap.Modal.getInstance(document.getElementById('editMemberModal')).hide();
    showMessage('Member updated successfully', 'success');
    await loadMembers();
});