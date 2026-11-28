const express = require('express');
const router = express.Router();

const { login } = require('../controller/auth.controller');

const {
    verificarToken
} = require('../middleware/auth.middleware');

router.post('/login', login);

router.get('/me', verificarToken, (req, res) => {
    res.status(200).json({
        usuario: req.usuario
    });
});

module.exports = router;