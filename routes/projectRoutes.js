// routes/projectRoutes.js
const express = require("express");
const Project = require("../models/Project");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/projects  
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find().populate("owner", "name email");
    return res.json(projects);
  } catch (error) {
    console.error("Get projects error:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
});

// POST /api/projects  (protected)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, description, link } = req.body;

    const project = await Project.create({
      title,
      description,
      link,
      owner: req.user.id,
    });

    return res.status(201).json(project);
  } catch (error) {
    console.error("Create project error:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/projects/:id  (protected)
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { title, description, link } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // 
    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed" });
    }

    project.title = title ?? project.title;
    project.description = description ?? project.description;
    project.link = link ?? project.link;

    await project.save();
    return res.json(project);
  } catch (error) {
    console.error("Update project error:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/projects/:id  (protected)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed" });
    }

    await project.deleteOne();
    return res.json({ message: "Project deleted" });
  } catch (error) {
    console.error("Delete project error:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
