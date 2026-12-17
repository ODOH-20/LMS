
const loginForm = document.getElementById('loginForm');
const loginButton=document.getElementById('LoginButton');
const message=document.getElementById("message");


loginForm.addEventListener('submit',async function (event) {
    event.preventDefault();


const Email=document.getElementById('Email').value.trim();
const password=document.getElementById('password').value;

loginButton.disabled=true;

loginButton.textContent="logining please wait";

try{

const response=await fetch('/user/Login',{

  method:'POST',
    headers:{
        'content-Type':'application/json'
    },

     body:JSON.stringify({
        Email:Email,
        password:password
    })
});


    //convert json to javascript

    const data=await response.json();


    //check if login is successfully

    if(!response.ok){

        throw new Error(data.message || "failed to login try again later")
        
    };

    //store the token of the login user inside the session

    sessionStorage.setItem('token',data.token);
    sessionStorage.setItem("user",JSON.stringify(data.user));

   //display a successfully message

   message.innerHTML='<p color="green"> Login successfully</p>';

   //straigth to dashboard

   window.location.href='index.html';


  
}catch(error){
  message.textContent="";

  const alert=document.createElement('div');
  alert.textContent=error.message;
  message.appendChild(alert)

}finally{
    loginButton.disabled=false;
    loginButton.textContent='Login';
}

});