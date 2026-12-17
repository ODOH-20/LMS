const token = sessionStorage.getItem('token');
const categorytable = document.getElementById('categorytable');
const tableMessage = document.getElementById('table-message');
let categoriesList = [];

if(!token){
    window.location.href = 'login.html';
} else {
    loadCategory();
}

function showMessage(text, type){
    tableMessage.textContent = '';
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = text;
    tableMessage.appendChild(alert);
}

async function loadCategory(){
    try{
        categorytable.innerHTML = `<tr><td colspan='4' class='text-center'>Loading Categories...</td></tr>`;

        const response = await fetch('/category/viewCategory', {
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
            throw new Error(data.message || 'Unable to fetch categories');
        }

        
        const category = Array.isArray(data) ? data : (data.category || []);

        categoriesList = category;

        categorytable.innerHTML = '';
        tableMessage.textContent = '';

        if(!category || category.length === 0){
            categorytable.innerHTML = `<tr><td colspan='4' class='text-center'>No categories found. Add a category first.</td></tr>`;
            return;
        }
category.forEach(function(category){
    const row = document.createElement('tr');
    const categoryIdcell = document.createElement('td');
    const categoryNamecell= document.createElement('td');
    const categoryDescriptionscell = document.createElement('td');
    const actioncell = document.createElement('td');

    categoryIdcell.textContent = category.categoryId;
    categoryNamecell.textContent = category.categoryName;
    categoryDescriptionscell.textContent = category.categoryDescriptions;
    actioncell.className = 'text-center';

    // const deleteButton = document.createElement('button');
    // deleteButton.className = 'table-btn-action text-danger';
    // deleteButton.title = 'deleteCategory'; 
    // deleteButton.innerHTML = `<i class="bi bi-trash"></i>`;

    // deleteButton.addEventListener('click', function(){
    //     deleteCategory(category.categoryId);
    // });

    // actioncell.appendChild(deleteButton);


    const editButton = document.createElement('button');
    editButton.className = 'table-btn-action edit';
    editButton.title = 'updateCategory';
    editButton.innerHTML = `<i class="bi bi-pencil-square"></i>`;
    editButton.addEventListener('click', function(){
    editCategory(category.categoryId);
    });
actioncell.appendChild(editButton);



    row.appendChild(categoryIdcell);
    row.appendChild(categoryNamecell);
    row.appendChild(categoryDescriptionscell);
    row.appendChild(actioncell);  

    categorytable.appendChild(row);
});

    }catch(error){
        showMessage(error.message, 'danger');
        categorytable.innerHTML=`<tr><td colspan='4' class='text-center'>Unable to load categories</td></tr>`;
    }
}


async function deleteCategory(categoryId) {
    try {
    

        const response = await fetch(`/category/deleteCategory/${categoryId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to delete category');
        }

        showMessage('Category has been deleted', 'success');
        await loadCategory();

    } catch (error) {
        showMessage(error.message, 'danger');
    }
}

async function editCategory(categoryId) {
    const category = categoriesList.find(c => c.categoryId === categoryId);
    if (!category) return;

    document.getElementById('editCategoryId').value = category.categoryId;
    document.getElementById('editCategoryName').value = category.categoryName;
    document.getElementById('editCategoryDescriptions').value = category.categoryDescriptions;

    document.getElementById('editCategoryMessage').innerHTML = '';
    new bootstrap.Modal(document.getElementById('editCategoryModal')).show();
}

document.getElementById('editCategoryForm').addEventListener('submit', async function(e){
    e.preventDefault();

    const categoryId = document.getElementById('editCategoryId').value;

    const response = await fetch(`/category/updateCategory/${categoryId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            categoryName: document.getElementById('editCategoryName').value,
            categoryDescriptions: document.getElementById('editCategoryDescriptions').value
        })
    });

    const data = await response.json();
    if(!response.ok){
        document.getElementById('editCategoryMessage').innerHTML = `<div class="alert alert-danger">${data.message}</div>`;
        return;
    }

    bootstrap.Modal.getInstance(document.getElementById('editCategoryModal')).hide();
    showMessage('Category updated successfully', 'success');
    await loadCategory();
});