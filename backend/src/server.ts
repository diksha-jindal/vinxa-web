import app from "./app";

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Vinxa Web backend running on http://localhost:${PORT}`);
});
