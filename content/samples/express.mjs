import express from "express";

const app = express();
app.use(express.json());

app.post("/books", (req, res) => {
  const title = req.body?.title;
  if (typeof title !== "string" || !title.trim())
    return res.status(400).json({ error: "No title" });
  res.status(201).json({ id: 1, title });
});
app.listen(3000);
