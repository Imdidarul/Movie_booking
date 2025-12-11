let editUserId = null
let allBookings = []

function loadBooking(){
    axios.get("https://crudcrud.com/api/1497f7db6bc64c33a9bf3fc11dc0471e/movieBooking/")
    .then((response)=>{
        allBookings = response.data || []
        updateTotalBooked()
        response.data.forEach((booking) => {
            displayUserOnScreen(booking)
        })
    }).catch((err)=>{
        console.log(err)
    })
}

function handleFormSubmit(event){
    event.preventDefault()

    const userDetails = {
        username: event.target.username.value,
        seat: event.target.seat.value
    }


    let seatTaken = false
    for (let i=0; i<allBookings.length;i++){
        if (allBookings[i].seat == userDetails.seat){
            seatTaken = true
            break;
        }
    }

    if(!editUserId && seatTaken){
        alert("Seat already taken")
        return
    }

    if(editUserId){
        axios.put(`https://crudcrud.com/api/1497f7db6bc64c33a9bf3fc11dc0471e/movieBooking/${editUserId}`,
        userDetails).then(()=>{
            userDetails._id = editUserId
            for (let i =0; i<allBookings.length;i++){
                if(allBookings[i]._id === editUserId){
                    allBookings[i] = userDetails
                    break
                }
            }
            const ul = document.querySelector("ul")
            ul.innerHTML = ""
            for(let i =0; i<allBookings.length;i++){
                displayUserOnScreen(allBookings[i])
            }

            editUserId = null
            updateTotalBooked()
        }).catch((err)=>{
            console.log(err)
        })
    }else{
        axios.post(`https://crudcrud.com/api/1497f7db6bc64c33a9bf3fc11dc0471e/movieBooking`,
        userDetails).then((response)=>{
            allBookings[allBookings.length] = response.data
            displayUserOnScreen(response.data)
            updateTotalBooked()
        }).catch((err)=>{console.log(err)})
    }


    event.target.username.value = ""
    event.target.seat.value = ""
}


function displayUserOnScreen(userDetails){
    const userItem = document.createElement("li")
    userItem.setAttribute("uId",userDetails._id)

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
        const id = userItem.getAttribute("uId")
        axios.delete(`https://crudcrud.com/api/1497f7db6bc64c33a9bf3fc11dc0471e/movieBooking/${id}`)
        .then(()=>{
            allBookings = allBookings.filter((b)=>b._id !== id)
            userList.removeChild(userItem)
            updateTotalBooked()
        })
        .catch((err)=>{console.log(err)})
    })

    editBtn.addEventListener("click",function(){
        editUserId = userItem.getAttribute("uId")

        document.getElementById("username").value = userDetails.username
        document.getElementById("seat").value = userDetails.seat

    })
}

function updateTotalBooked(){
    const booked = document.getElementById("totalBooked")
    booked.innerText = `Total Booked: ${allBookings.length}`
}
document.getElementById("findSlot").addEventListener("input",function(event){
    const seatNum = event.target.value
    const booked = document.getElementById("totalBooked")
    const found = allBookings.find((b)=>b.seat== seatNum)

    if(seatNum === ""){
        booked.innerText = `Total Booked: ${allBookings.length}`
        return
    }

    if (found){
        booked.innerText = `Seat ${seatNum} booked by: ${found.username}`
    }else{
        booked.innerText = `Seat ${seatNum} is NOT booked`
    }
})