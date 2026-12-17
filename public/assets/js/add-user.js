const addUserForm = document.getElementById('addUserForm');
const fullNameInput = document.getElementById('fullName');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('Password');
const roleInput = document.getElementById('role');
const imageInput = document.getElementById('imagepath');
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

addUserForm.addEventListener('submit', async function(event){
    event.preventDefault();

    const fullNameValue = fullNameInput.value.trim();
    const emailValue = emailInput.value.trim();
    const passwordValue = passwordInput.value;
    const roleValue = roleInput.value;
    // For file input, we send just the file name - backend stores it as a path
    const imageValue = imageInput.files.length > 0 ? imageInput.files[0].name : '';

    if(!fullNameValue || !emailValue || !passwordValue || !roleValue){
        showMessage("Invalid detail entered - Full Name, Email, Password and Role are required", "danger");
        return;
    }

    

    if(passwordValue.length < 6){
        showMessage("Password must be at least 6 characters", "danger");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Adding...";

    try{
        const response = await fetch('/user/registerUser', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
             Full_name: fullNameValue,      
            Email: emailValue,         
            password: passwordValue,    
           role: roleValue,            
            imagePath: imageValue      
          
        })

        });

        const data = await response.json();

        if(!response.ok){
            if(response.status === 401){
                sessionStorage.clear();
                window.location.href = 'login.html';
                return;
            }
            throw new Error(data.Message || data.message || 'Unable to add user');
        }

        showMessage("User added successfully", "success");
        addUserForm.reset();

    } catch(error){
        showMessage(error.message, "danger");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Add User';
    }
});