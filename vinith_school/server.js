// // Updated server.js with Roll Number generation and login system setup
// const express = require("express");
// const mongoose = require("mongoose");
// const cors = require("cors");
// const path = require("path");

// const app = express();
// app.use(express.json());
// app.use(cors());
// app.use(express.static(path.join(__dirname, "public")));

// mongoose.connect("mongodb://localhost:27017/admissions", {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// });

// const admissionSchema = new mongoose.Schema({
//   fullname: String,
//   Age: Number,
//   dob: String,
//   gender: String,
//   fname: String,
//   mname: String,
//   Address: String,
//   pname: String,
//   sclass: String,
//   fclass: String,
//   syear: String,
//   fyear: String,
//   marks: String,
//   rollno: String,
//   studentPassword: String,
//   studentEmail: String,
//   subjectMarks: Object,
// });

// const Admission = mongoose.model("Admission", admissionSchema);

// let currentRoll = 1000;

// app.post("/submit", async (req, res) => {
//   try {
//     currentRoll++;
//     const rollno = "VSE" + currentRoll;
//     const newAdmission = new Admission({ ...req.body, rollno });
//     await newAdmission.save();
//     res.status(201).json({ message: "Admission saved", rollno });
//   } catch (err) {
//     console.error(err);
//     res.status(500).send("Error saving admission");
//   }
// });

// app.post("/student-login", async (req, res) => {
//   const { rollno } = req.body;
//   const student = await Admission.findOne({ rollno });
//   if (student) {
//     res.json(student);
//   } else {
//     res.status(404).send("Student not found");
//   }
// });

// app.post("/upload-marks", async (req, res) => {
//   const { rollno, subjectMarks } = req.body;
//   try {
//     await Admission.updateOne({ rollno }, { $set: { subjectMarks } });
//     res.send("Marks updated");
//   } catch (err) {
//     res.status(500).send("Error uploading marks");
//   }
// });

// app.get("/", (req, res) => {
//   res.sendFile(path.join(__dirname, "public", "index.html"));
// });

// const PORT = 3000;
// app.listen(PORT, () => {
//   console.log(`Server running at http://localhost:${PORT}`);
// });




// Updated server.js with subject-wise marks and total
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
app.use(express.json());
app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));

mongoose.connect("mongodb://127.0.0.1:27017/admissions", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Roll number counter schema
const counterSchema = new mongoose.Schema({
  name: String,
  seq: Number
});
const Counter = mongoose.model("Counter", counterSchema);

// Student schema
const admissionSchema = new mongoose.Schema({
  rollno: String,
  fullname: String,
  Age: Number,
  dob: String,
  gender: String,
  fname: String,
  mname: String,
  Address: String,
  pname: String,
  sclass: String,
  fclass: String,
  syear: String,
  fyear: String,
  marks: String,
  examMarks: {
    math: Number,
    science: Number,
    english: Number,
    total: Number
  },
  behaviour: String,
  remarks: String
});
const Admission = mongoose.model("Admission", admissionSchema);

// Teacher login schema
const teacherSchema = new mongoose.Schema({
  name: String,
  password: String
});
const Teacher = mongoose.model("Teacher", teacherSchema);

// Generate unique roll number
async function generateRollNo() {
  let counter = await Counter.findOne({ name: "rollno" });
  if (!counter) {
    counter = new Counter({ name: "rollno", seq: 1000 });
  } else {
    counter.seq++;
  }
  await counter.save();
  return "VSE" + counter.seq;
}

// Admission route
app.post("/submit", async (req, res) => {
  try {
    const rollno = await generateRollNo();
    const newAdmission = new Admission({ ...req.body, rollno });
    await newAdmission.save();
    res.status(201).json({ message: "Admission saved", rollno });
  } catch (err) {
    res.status(500).send("Error saving admission");
  }
});

// Student login
app.post("/student-login", async (req, res) => {
  const { rollno } = req.body;
  try {
    const student = await Admission.findOne({ rollno });
    if (student) {
      res.status(200).json(student);
    } else {
      res.status(404).json({ message: "Student not found" });
    }
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Teacher registration
app.post("/register-teacher", async (req, res) => {
  const { name, password } = req.body;
  try {
    const existing = await Teacher.findOne({ name });
    if (existing) return res.status(400).json({ message: "Teacher already exists" });
    const teacher = new Teacher({ name, password });
    await teacher.save();
    res.status(201).json({ message: "Teacher registered" });
  } catch (err) {
    res.status(500).json({ message: "Error registering teacher" });
  }
});

// Teacher login
app.post("/teacher-login", async (req, res) => {
  const { name, password } = req.body;
  try {
    const teacher = await Teacher.findOne({ name, password });
    if (teacher) {
      res.status(200).json({ message: "Login successful" });
    } else {
      res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Update student marks (by teacher)
app.post("/update-marks", async (req, res) => {
  const { rollno, math, science, english, behaviour, remarks } = req.body;
  try {
    const total = Number(math) + Number(science) + Number(english);
    const updated = await Admission.findOneAndUpdate(
      { rollno },
      { examMarks: { math, science, english, total }, behaviour, remarks },
      { new: true }
    );
    if (updated) {
      res.status(200).json({ message: "Marks updated" });
    } else {
      res.status(404).json({ message: "Student not found" });
    }
  } catch (err) {
    res.status(500).json({ message: "Error updating student info" });
  }
});

app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(__dirname + "/public/index.html");
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
