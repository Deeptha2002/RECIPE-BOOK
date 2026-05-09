const express = require("express");
const multer = require("multer");
const AWS = require("aws-sdk");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

let recipes = [];

AWS.config.update({
  region: process.env.AWS_REGION || "ap-south-1",
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

const s3 = new AWS.S3({
  signatureVersion: "v4",
});

app.post("/upload", upload.single("image"), async (req, res) => {
  try {
    const file = req.file;
    const category = req.body.category;

    const params = {
      Bucket: "cc-assignment-recipe-images",
      Key: Date.now() + "-" + file.originalname,
      Body: file.buffer,
    };

    const data = await s3.upload(params).promise();

    recipes.push({
      imageUrl: data.Location,
      category: category,
    });

    res.json({ message: "Uploaded 🚀" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Upload failed" });
  }
});

app.get("/recipes", (req, res) => {
  res.json(recipes);
});

app.listen(3000, () => console.log("Server running on port 3000"));