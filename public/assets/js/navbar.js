  fetch('navbar.html')
    .then(respone=>respone.text())
    .then(data=>{
            document.getElementById('navbar').innerHTML=data;
            
            document.getElementById('logoutBtn').addEventListener('click',function(){
            sessionStorage.removeItem('token')
            sessionStorage.removeItem('user')
            window.location.href = "login.html"
         });
     });

     const navbar=document.getElementById('sidebarEmail').textContent=console.log( json.parse(sessionStorage.getItem(user)))
 
  