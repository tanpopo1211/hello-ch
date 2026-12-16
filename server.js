const http = require("http");
const express = require("express");
const fs = require("fs");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const port = 3000;
const FILE = "messages.json";

app.use(express.json());
app.use(express.static("public"));


// socket.io
io.on("connection", (socket) => {
    // const userId = socket.handshake.auth.userId;
    console.log("接続", /*userId*/);
    socket.on("disconnect", () => {
        console.log("切断", /*userId*/);
    });
});



app.get("/messages", (req, res) => {
    if(!fs.existsSync(FILE)) {
        return res.json([])
    }

    const message = JSON.parse(
        fs.readFileSync(FILE, "utf8")
    )

    res.json(message)
})

app.post("/message", (req, res) => {
    const { text } = req.body

    if(!text.trim()) {
        console.log("不正アクセス")
        return res.status(400).json({
            error: "message required"
        })
    }

    let messages = []

    const message = {
        text,
        createdAt: Date.now()
    }

    if(fs.existsSync(FILE)) {
        messages = JSON.parse(
            fs.readFileSync(FILE, "utf8")
        )
    }

    messages.push(message)

    fs.writeFileSync(
        FILE,
        JSON.stringify(messages, null, 2)
    )

    io.emit("message", message)

    res.json({ success: true })
})

server.listen(port, () => {
    console.log("server running");
});
