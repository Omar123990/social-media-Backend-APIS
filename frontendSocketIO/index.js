const socket = io("http://localhost:3000/");

socket.on("connect", (socket) => {
  console.log("socket connected");
});

socket.emit("newProduct", {
  message: "new product added",
  name:"omar"
});

socket.on("productAdded", (data) => {
  console.log(data);
});

socket.on("newProductAdded", (data) => {
  console.log(data);
});
