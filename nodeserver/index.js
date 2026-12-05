
const { Server } = require("socket.io");
const http = require("http");

const server = http.createServer();

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const users = {};

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("new-user-joined", (name) => {
        users[socket.id] = name;

        console.log(name, "joined the chat");

        socket.broadcast.emit("user-joined", name);
        socket.emit("joined-success", name);
    });

    socket.on("send", (message) => {
        socket.broadcast.emit("receive", {
            message: message,
            name: users[socket.id] || "Guest"
        });
    });

    socket.on("disconnect", () => {
        const name = users[socket.id];

        if (name) {
            socket.broadcast.emit("left", name);
            console.log(name, "left the chat");
            delete users[socket.id];
        }
    });
});

const PORT = process.env.PORT || 8000;

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
