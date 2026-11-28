const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const authRepository = require('../repository/auth.repository');
const usuarioModel = require('../model/usuario.model');
const AppError = require('./app-error');

const login = async ({ correo, password } = {}) => {
    if (
        typeof correo !== 'string' ||
        !correo.trim() ||
        typeof password !== 'string' ||
        !password
    ) {
        throw new AppError(
            'Debes ingresar correo y contraseña',
            400
        );
    }

    const usuario = await authRepository.buscarUsuarioActivoPorCorreo(
        correo.trim()
    );

    if (
        !usuario ||
        !(await bcrypt.compare(password, usuario.password_hash))
    ) {
        throw new AppError('Credenciales inválidas', 401);
    }

    const token = jwt.sign(
        {
            id: usuario.id,
            correo: usuario.correo,
            rol: usuario.rol
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '2h'
        }
    );

    return {
        token,
        usuario: usuarioModel.paraLogin(usuario)
    };
};

module.exports = {
    login
};