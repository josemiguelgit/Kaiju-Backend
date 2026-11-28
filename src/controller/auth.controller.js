const authService = require('../service/auth.service');

const login = async (req, res) => {
    try {
        const resultado = await authService.login(req.body);

        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            ...resultado
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                error: error.message
            });
        }

        console.error('Error al iniciar sesión:', error);

        return res.status(500).json({
            error: 'Error interno del servidor'
        });
    }
};

module.exports = {
    login
};