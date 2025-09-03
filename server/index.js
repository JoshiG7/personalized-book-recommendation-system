const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require("express-session");
const path = require('path');

const usersRouter = require("./routes/users");
const adminRouter = require("./routes/admin.api");
const dashboardRouter = require("./routes/dashboard.api");

const app = express();

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Optional: Session support
app.use(session({
  secret: "your_secret_key",
  resave: false,
  saveUninitialized: true
}));

mongoose.connect(
  "mongodb+srv://gaurav6015bca22:E245t31WyZGUl5N0@cluster0.i56ao9d.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0",
  { useNewUrlParser: true, useUnifiedTopology: true }
).then(() => console.log("MongoDB connected"))
  .catch(err => console.log("DB error:", err));

// ✅ Register your API routes
app.use("/api", usersRouter);
app.use("/api", adminRouter);
app.use("/api", dashboardRouter);
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

app.listen(3000, () => {
  console.log("Server running on port 3000");
});