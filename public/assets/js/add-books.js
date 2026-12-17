const addBookForm=document.getElementById('addBookForm');
const Authorinput=document.getElementById('Author');
const titleinput=document.getElementById('title');
const categoryIdinput=document.getElementById("categoryId");
const imginput=document.getElementById("img");
const submitButton=document.getElementById('submitButton');
const message=document.getElementById('message');

const token = sessionStorage.getItem('token');

if(!token){
    window.location.href = 'login.html';
}


addBookForm.addEventListener('submit',async function (event) {
    event.preventDefault();

    const AuthorValue=Authorinput.value.trim();
    const titleValue=titleinput.value.trim();
    const categoryIdValue=Number(categoryIdinput.value);
    const imgValue=imginput.files[0];

    if(!AuthorValue || !titleValue || !Number.isInteger(categoryIdValue) || categoryIdValue<1 ||!imgValue){
        showMessage("invalid detail entered","danger");
        return;
    };

     
    submitButton.disabled=true;
    submitButton.textContent="adding book"


    try{
           
        //THIS IS USED WHEN YOUR FORM DOES NOT HAVE FILE;
        //YOU USE FORM DATA INSTEAD OF JSON    

//     const response=await fetch('/book/addBooks',{

//   method:'POST',
//     headers:{
//     'Content-Type': 'application/json',
//     'Authorization': `Bearer ${token}`
// },

//      body:JSON.stringify({
//         Author:AuthorValue,
//         title:titleValue,
//         categoryId:categoryIdValue,
//         img:imgValue
//     })
// });


const formData=new FormData();
formData.append('Author',AuthorValue)
formData.append('title',titleValue)
formData.append('categoryId',categoryIdValue)
formData.append('img',imgValue)


const response=await fetch('/book/addBooks',{

   method:'POST',
    headers:{
     'Authorization': `Bearer ${token}`
},
body:formData

})


    //convert json to javascript

    // const data=await response.json();


    //check if addbook is successfully

    if(!response.ok){
        if(response.status === 401){
                sessionStorage.clear();
                window.location.href = 'login.html';
                return;
            }
            throw new Error(error.message || 'Unable to add book');
        }


   //display a successfully message

   showMessage("book added successfully","success")

   addBookForm.reset()


  
}catch(error){
 showMessage(error.message,"danger")

}finally{
    submitButton.disabled=false;
    submitButton.textContent='Add Book';
}

});

function showMessage(text, type){
    message.textContent = '';
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = text;
    message.appendChild(alert);
}
