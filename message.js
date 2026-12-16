const message = document.getElementById("message");
// const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");

const form = document.getElementById("messageForm");

// submit click 同時処理なためまとめてもいい。
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if(!message.value.trim()) return

    await postMessage(message.value)

    message.value = "";
})

async function postMessage(text) {
    await fetch("/message", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ text })
    })
}

async function getMessages() {
    const response = await fetch("/messages")

    const messagesData = await response.json()

    messages.innerHTML = ""

    messagesData.forEach(message => {
        const p = document.createElement("p")

        p.textContent = message.text

        messages.appendChild(p)
    });
}

getMessages()