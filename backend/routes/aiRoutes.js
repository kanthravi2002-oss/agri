const express = require('express');
const router = express.Router();
const aiController = require('../controller/aiController');

router.post('/chat', aiController.chatWithAI);
router.get('/test', (req, res) => res.json({ status: "ok", message: "AI Backend is reachable" }));

module.exports = router;
