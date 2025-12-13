let editUserId = null
let allBookings = []
let editngLi = null

function loadBooking(){
    axios.get("https://crudcrud.com/api/0f3f81f8739246d9947d09aebf35a2a3/movieBooking/")
    .then((response)=>{
        allBookings = response.data || []
        updateTotalBooked()
        const ul = document.querySelector("ul")
        ul.innerHTML = ""
        
        response.data.forEach((booking) => {
            displayUserOnScreen(booking)
        })
    }).catch((err)=>{
        console.log(err)
    })
}

function handleFormSubmit(event){
    event.preventDefault()
    // loadBooking()

    const userDetails = {
        username: event.target.username.value,
        seat: event.target.seat.value
    }


    let seatTaken = false
    for (let i=0; i<allBookings.length;i++){
        if (allBookings[i].seat == userDetails.seat && allBookings[i]._id != editUserId){
            seatTaken = true
            break;
        }
    }

    if(!editUserId && seatTaken){
        alert("Seat already taken")
        return
    }

    if(editUserId){
        axios.put(`https://crudcrud.com/api/0f3f81f8739246d9947d09aebf35a2a3/movieBooking/${editUserId}`,
        userDetails).then(()=>{
            userDetails._id = editUserId
            for (let i =0; i<allBookings.length;i++){
                if(allBookings[i]._id === editUserId){
                    allBookings[i] = userDetails
                    break
                }
            }
            // const ul = document.querySelector("ul")
            // ul.innerHTML = ""
            editngLi.firstChild.nodeValue = userDetails.username + " - Seat " + userDetails.seat + " "
            // for(let i =0; i<allBookings.length;i++){
            //     displayUserOnScreen(allBookings[i])
            // }

            editUserId = null
            editngLi = null
            updateTotalBooked()
        }).catch((err)=>{
            console.log(err)
        })
    }else{
        axios.post(`https://crudcrud.com/api/0f3f81f8739246d9947d09aebf35a2a3/movieBooking/`,
        userDetails).then((response)=>{
            allBookings.push(response.data)
            displayUserOnScreen(response.data)
            updateTotalBooked()
        }).catch((err)=>{console.log(err)})
    }


    event.target.username.value = ""
    event.target.seat.value = ""
}


function displayUserOnScreen(userDetails){
    const userItem = document.createElement("li")

    userItem.dataset.id = userDetails._id
    // userItem.setAttribute("uId",userDetails._id)

    userItem.appendChild(
        document.createTextNode(userDetails.username + " - Seat " + userDetails.seat + " ")
    )

    const deleteBtn = document.createElement("button")
    deleteBtn.innerText = "Delete"
    userItem.appendChild(deleteBtn)

    const userList = document.querySelector("ul")
    userList.appendChild(userItem)


    const editBtn = document.createElement("button")
    editBtn.innerText = "Edit"
    userItem.appendChild(editBtn)


    deleteBtn.addEventListener("click", function(){
        const id = userItem.dataset.id
        axios.delete(`https://crudcrud.com/api/0f3f81f8739246d9947d09aebf35a2a3/movieBooking/${id}`)
        .then(()=>{
            allBookings = allBookings.filter((b)=>b._id !== id)
            userList.removeChild(userItem)
            updateTotalBooked()
        })
        .catch((err)=>{console.log(err)})
    })

    editBtn.addEventListener("click",function(){
        editUserId = userItem.dataset.id
        editngLi = userItem

        let currentUser = null
        for (let i = 0; i<allBookings.length;i++){
            if(allBookings[i]._id === editUserId){
                currentUser = allBookings[i]
                break
            }
        }

        if (currentUser){
            document.getElementById("username").value = currentUser.username
            document.getElementById("seat").value = currentUser.seat
        }
    })
}

function updateTotalBooked(){
    const booked = document.getElementById("totalBooked")
    booked.innerText = `Total Booked: ${allBookings.length}`
}
document.getElementById("findSlot").addEventListener("input",function(event){
    const seatNum = event.target.value
    const booked = document.getElementById("totalBooked")

    if (seatNum === "") {
        booked.innerText = `Total booked: ${allBookings.length}`
        return
    }

    let found = null
    for (let i = 0; i<allBookings.length;i++){
        if (String(allBookings[i].seat)===String(seatNum)){
            found = allBookings[i]
            break
        }
    }
    if (found){
        booked.innerText = `Seat ${seatNum} booked by: ${found.username}`
    }else{
        booked.innerText = `Seat ${seatNum} is NOT booked`
    }
})

window.addEventListener("DOMContentLoaded",loadBooking)