const token = sessionStorage.getItem('token');
const container=document.getElementById('cardContainer')

if(!token){
    window.location.href = 'login.html';
} else {
    loadCards();
}


async function loadCards(){
    try{
        container.innerHTML = 
        `<div style="width:100%;height:300px">
        </div>`;

        const response = await fetch('/book/viewBooks', {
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
            throw new Error(data.message || 'Unable to fetch cards');
        }


        container.innerHTML = '';

        if(!Array.isArray(data)||data.length===0){
            container.innerHTML=`
            <div style="width:100%;height:300px"></div>`
            return;
        }

        data.forEach(function(book){
            const column = document.createElement('div');
            const bookId=document.createElement('p');
            const Author=document.createElement('h3');
            const title=document.createElement('h2');
            const category=document.createElement('p');
        

            bookId.textContent=book.bookId;
            Author.textContent=book.Author;
            title.textContent=book.title;
            category.textContent=book.categoryName || 'uncategorised'
    

            column.appendChild(bookId);
            column.appendChild(Author);
            column.appendChild(title);
            column.appendChild(category);
            column.className=`card`;
            container.appendChild(column)

        })

    }catch(error){
        showMessage(error.message, 'danger');
       container.innerHTML=`
            <div style="width:100%;height:300px"></div>`;
    }
}