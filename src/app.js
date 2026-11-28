const express = require('express');
const cors = require('cors');

const app = express();
const authRoutes = require('./routes/auth.routes');

const usuarioRoutes = require('./routes/usuario.routes');


app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (req, res) => {
    res.status(200).json({
        estado: 'OK',
        servicio: 'Kaiju Backend'
    });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/usuarios', usuarioRoutes);

app.use((error, req, res, next) => {
    const statusCode = error.statusCode || 500;

    res.status(statusCode).json({
        error: {
            codigo: error.code || 'INTERNAL_ERROR',
            mensaje: statusCode === 500 ? 'Error interno del servidor' : error.message
        }
    });
});

module.exports = app;