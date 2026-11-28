const usuarioService = require('../service/usuario.service');

const manejarError = (error, res) => {
    if (error.statusCode) {
        return res.status(error.statusCode).json({
            error: error.message
        });
    }

    console.error('Error en usuarios:', error);

    return res.status(500).json({
        error: 'Error interno del servidor'
    });
};

const listarUsuarios = async (req, res) => {
    try {
        const usuarios = await usuarioService.listarUsuarios();

        return res.status(200).json(usuarios);
    } catch (error) {
        return manejarError(error, res);
    }
};

const obtenerUsuarioPorId = async (req, res) => {
    try {
        const usuario = await usuarioService.obtenerUsuarioPorId(
            req.params.id
        );

        return res.status(200).json(usuario);
    } catch (error) {
        return manejarError(error, res);
    }
};

const crearUsuario = async (req, res) => {
    try {
        const usuario = await usuarioService.crearUsuario(
            req.body
        );

        return res.status(201).json({
            mensaje: 'Usuario creado correctamente',
            usuario
        });
    } catch (error) {
        return manejarError(error, res);
    }
};

const actualizarUsuario = async (req, res) => {
    try {
        const usuario = await usuarioService.actualizarUsuario(
            req.params.id,
            req.body,
            req.usuario.id
        );

        return res.status(200).json({
            mensaje: 'Usuario actualizado correctamente',
            usuario
        });
    } catch (error) {
        return manejarError(error, res);
    }
};

const eliminarUsuario = async (req, res) => {
    try {
        const usuario = await usuarioService.cambiarEstadoUsuario(
            req.params.id,
            false,
            req.usuario.id
        );

        return res.status(200).json({
            mensaje: 'Usuario desactivado correctamente',
            usuario
        });
    } catch (error) {
        return manejarError(error, res);
    }
};

const activarUsuario = async (req, res) => {
    try {
        const usuario = await usuarioService.cambiarEstadoUsuario(
            req.params.id,
            true,
            req.usuario.id
        );

        return res.status(200).json({
            mensaje: 'Usuario activado correctamente',
            usuario
        });
    } catch (error) {
        return manejarError(error, res);
    }
};

module.exports = {
    listarUsuarios,
    obtenerUsuarioPorId,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario,
    activarUsuario
};