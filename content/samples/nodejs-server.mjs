import { createServer } from "node:http";

const server = createServer((request, response) => {
  const found = request.url === "/hello";
  response.writeHead(found ? 200 : 404, {
    "Content-Type": "text/plain; charset=utf-8",
  });
  response.end(found ? "Hello, reader!" : "Nothing here.");
});
server.listen(3000);
