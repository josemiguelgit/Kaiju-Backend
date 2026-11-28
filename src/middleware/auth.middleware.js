const jwt = require('jsonwebtoken');

const authRepository = require('../repository/auth.repository');

const verificarToken = async (req, res, next) => {
    const authorization = req.get('Authorization');

    const coincidencia = authorization?.match(
        /^Bearer\s+(\S+)$/i
    );

    if (!coincidencia) {
        return res.status(401).json({
            error: 'Se requiere un token de autenticación'
        });
    }

    try {
        const payload = jwt.verify(
            coincidencia[1],
            process.env.JWT_SECRET
        );

        if (!Number.isSafeInteger(payload.id) || payload.id <= 0) {
            return res.status(401).json({
                error: 'Token inválido'
            });
        }

        const usuario =
            await authRepository.buscarUsuarioActivoPorId(
                payload.id
            );

        if (!usuario) {
            return res.status(401).json({
                error: 'Usuario inexistente o desactivado'
            });
        }

        req.usuario = usuario;

        next();

    } catch (error) {
        if (error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError' ||
            error.name === 'NotBeforeError') {
            return res.status(401).json({
                error: 'Token inválido o expirado'
            });
        }

        next(error);
    }
};

const autorizarRoles = (...rolesPermitidos) => {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({
                error: 'Usuario no autenticado'
            });
        }

        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return res.status(403).json({
                error: 'No tienes permisos para esta operación'
            });
        }

        next();
    };
};

module.exports = {
    verificarToken,
    autorizarRoles
};