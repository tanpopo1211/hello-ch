const http = require("http");
const express = require("express");
const fs = require("fs");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const port = 3000;
const FILE = "posts.json";

app.use(express.json());
app.use(express.static("public"));


// socket.io
io.on("connection", (socket) => {
    const userId = socket.handshake.auth.userId;

    console.log("接続", userId);

    socket.on("disconnect", () => {
        console.log("切断", userId);
    });
});


// /public/js/test.js/loadPosts
app.get("/posts", (req, res) => {
    const posts = JSON.parse(fs.readFileSync(FILE));
    res.json(posts);
})

// /public/js/test.js/addPost
app.post("/posts", (req, res) => {
    const posts = JSON.parse(fs.readFileSync(FILE));

    const newPost = {
        userId: req.body.userId,
        title: req.body.title,
        content: req.body.content,
        createdAt: new Date().toISOString()
    };

    posts.unshift(newPost);

    fs.writeFileSync(
        FILE,
        JSON.stringify(posts, null, 2)
    );

    // 手動取得実装済み
    // 仮実装
    io.emit("newPost", newPost);

    res.json({ message: "OK" });
})

server.listen(port, () => {
    console.log("server running");
});
