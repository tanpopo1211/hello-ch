const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(__dirname));

app.post("/message", (req, res) => {
    const message = req.body.message;

    console.log("youser message: ", message);

    res.json({ success: true });
})

app.listen(3000, () => {
});