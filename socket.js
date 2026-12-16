// const messages = document.getElementById("messages")
const socket = io()

socket.on("message", (message) => {

    const p = document.createElement("p")

    p.textContent = message.text;

    messages.appendChild(p)
})