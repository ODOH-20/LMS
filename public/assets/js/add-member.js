const addMemberForm = document.getElementById('addMemberForm');
const fullNameInput = document.getElementById('FullName');
const emailInput = document.getElementById('email');
const phoneNumberInput = document.getElementById('phoneNumber');
const addressInput = document.getElementById('Address');
const registrationDateInput = document.getElementById('registrationDate');
const submitButton = document.getElementById('submitButton');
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

addMemberForm.addEventListener('submit', async function(event){
    event.preventDefault();

    const fullNameValue = fullNameInput.value.trim();
    const emailValue = emailInput.value.trim();
    const phoneNumberValue = phoneNumberInput.value.trim();
    const addressValue = addressInput.value.trim();
    const registrationDateValue = registrationDateInput.value;

    if(!fullNameValue || !emailValue || !phoneNumberValue || !addressValue || !registrationDateValue){
        showMessage("Invalid detail entered - All fields are required", "danger");
        return;
    }


    submitButton.disabled = true;
    submitButton.textContent = "Adding...";

    try{
        const response = await fetch('/member/addMember', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
           body: JSON.stringify({
    Full_name: fullNameValue,
    Email: emailValue,
    Phone_number: phoneNumberValue,
    Address: addressValue,
    RegistrationDate: registrationDateValue
})
        });

        const data = await response.json();

        if(!response.ok){
            if(response.status === 401){
                sessionStorage.clear();
                window.location.href = 'login.html';
                return;
            }
            throw new Error(data.Message || data.message || 'Unable to add member');
        }

        showMessage("Member added successfully", "success");
        addMemberForm.reset();

    } catch(error){
        showMessage(error.message, "danger");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Add Member';
    }
});