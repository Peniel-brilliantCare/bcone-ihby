import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.X_ZOHO_CATALYST_LISTEN_PORT || 9000;

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "success", message: "BCOne API is running" });
});

// Routes will be added here
// import patientRoutes from "./src/routes/patientRoutes.js";
// app.use("/api", patientRoutes);

app.listen(PORT, () => {
  console.log(`BCOne API running on port ${PORT}`);
});
