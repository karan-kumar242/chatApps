
const io = require("socket.io")(8000, {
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

console.log("Server running on port 8000");
