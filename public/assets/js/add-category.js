const addCategoryForm = document.getElementById('addCategoryForm');
const categoryNameInput = document.getElementById('categoryName');
const categoryDescriptionsInput = document.getElementById('categoryDescriptions');
const submitButton = document.getElementById('addCategoryButton');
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

addCategoryForm.addEventListener('submit', async function(event){
    event.preventDefault();

    const categoryNameValue = categoryNameInput.value.trim();
    const categoryDescriptionsValue = categoryDescriptionsInput.value.trim();

    if(!categoryNameValue || !categoryDescriptionsValue){
        showMessage("Invalid detail entered - Category Name and Description are required", "danger");
        return;
    }

    if(categoryNameValue.length > 50){
        showMessage("Category Name must not exceed 50 characters", "danger");
        return;
    }

    if(categoryDescriptionsValue.length > 100){
        showMessage("Category Description must not exceed 100 characters", "danger");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Adding...";

    try{
        const response = await fetch('/category/addCategory', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                categoryName: categoryNameValue,
                categoryDescriptions: categoryDescriptionsValue 
            })
        });

        const data = await response.json();

        if(!response.ok){
            if(response.status === 401){
                sessionStorage.clear();
                window.location.href = 'login.html';
                return;
            }
            throw new Error(data.Message || data.message || 'Unable to add category');
        }

        showMessage("Category added successfully", "success");
        addCategoryForm.reset();

    } catch(error){
        showMessage(error.message, "danger");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Add Category';
    }
});