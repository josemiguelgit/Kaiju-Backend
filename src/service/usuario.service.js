const bcrypt = require('bcryptjs');

const usuarioRepository = require('../repository/usuario.repository');
const AppError = require('./app-error');

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validarId = (id) => {
    const numero = Number(id);

    if (
        !/^[1-9]\d*$/.test(String(id)) ||
        !Number.isSafeInteger(numero)
    ) {
        throw new AppError(
            'El ID debe ser un entero positivo',
            400
        );
    }

    return numero;
};

const validarNombre = (nombre) => {
    if (
        typeof nombre !== 'string' ||
        !nombre.trim() ||
        nombre.trim().length > 100
    ) {
        throw new AppError('El nombre no es válido', 400);
    }

    return nombre.trim();
};

const validarCorreo = (correo) => {
    if (
        typeof correo !== 'string' ||
        correo.trim().length > 150 ||
        !CORREO_VALIDO.test(correo.trim())
    ) {
        throw new AppError('El correo no es válido', 400);
    }

    return correo.trim().toLowerCase();
};

const validarPassword = (password) => {
    if (
        typeof password !== 'string' ||
        [...password].length < 8 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        throw new AppError(
            'La contraseña debe tener al menos 8 caracteres y no superar 72 bytes',
            400
        );
    }

    return password;
};

const validarRol = async (rolId) => {
    if (!Number.isSafeInteger(rolId) || rolId <= 0) {
        throw new AppError('El rol no es válido', 400);
    }

    const rol = await usuarioRepository.obtenerRolPorId(rolId);

    if (!rol) {
        throw new AppError('El rol no existe', 400);
    }

    return rol;
};

const manejarErrorBaseDatos = (error) => {
    if (error.code === '23505') {
        throw new AppError(
            'El correo ya está registrado',
            409
        );
    }

    if (error.code === '23503') {
        throw new AppError(
            'El rol no existe',
            400
        );
    }

    throw error;
};

const listarUsuarios = async () => {
    return usuarioRepository.listarUsuarios();
};

const obtenerUsuarioPorId = async (id) => {
    const usuarioId = validarId(id);

    const usuario = await usuarioRepository.obtenerUsuarioPorId(
        usuarioId
    );

    if (!usuario) {
        throw new AppError('Usuario no encontrado', 404);
    }

    return usuario;
};

const crearUsuario = async (datos) => {
    if (
        !datos ||
        typeof datos !== 'object' ||
        Array.isArray(datos)
    ) {
        throw new AppError('Datos de usuario inválidos', 400);
    }

    const camposPermitidos = [
        'nombre',
        'correo',
        'password',
        'rol_id'
    ];

    if (Object.keys(datos).some(
        campo => !camposPermitidos.includes(campo)
    )) {
        throw new AppError('Campos de creación inválidos', 400);
    }

    const nombre = validarNombre(datos.nombre);
    const correo = validarCorreo(datos.correo);
    const password = validarPassword(datos.password);
    const rol = await validarRol(datos.rol_id);

    const existente = await usuarioRepository.buscarPorCorreo(
        correo
    );

    if (existente) {
        throw new AppError(
            'El correo ya está registrado',
            409
        );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    try {
        return await usuarioRepository.crearUsuario({
            nombre,
            correo,
            passwordHash,
            rolId: rol.id
        });
    } catch (error) {
        manejarErrorBaseDatos(error);
    }
};

const actualizarUsuario = async (
    id,
    cambios,
    administradorId
) => {
    const usuarioId = validarId(id);

    if (
        !cambios ||
        typeof cambios !== 'object' ||
        Array.isArray(cambios)
    ) {
        throw new AppError('Datos de actualización inválidos', 400);
    }

    const camposPermitidos = [
        'nombre',
        'correo',
        'rol_id'
    ];

    const campos = Object.keys(cambios);

    if (
        campos.length === 0 ||
        campos.some(campo => !camposPermitidos.includes(campo))
    ) {
        throw new AppError('Campos de actualización inválidos', 400);
    }

    const datos = {};

    if ('nombre' in cambios) {
        datos.nombre = validarNombre(cambios.nombre);
    }

    if ('correo' in cambios) {
        datos.correo = validarCorreo(cambios.correo);
    }

    if ('rol_id' in cambios) {
        const rol = await validarRol(cambios.rol_id);

        if (
            usuarioId === administradorId &&
            rol.nombre !== 'Administrador'
        ) {
            throw new AppError(
                'No puedes quitarte el rol Administrador',
                403
            );
        }

        datos.rolId = rol.id;
    }

    try {
        const usuario = await usuarioRepository.actualizarUsuario(
            usuarioId,
            datos
        );

        if (!usuario) {
            throw new AppError('Usuario no encontrado', 404);
        }

        return usuario;
    } catch (error) {
        manejarErrorBaseDatos(error);
    }
};

const cambiarEstadoUsuario = async (
    id,
    activo,
    administradorId
) => {
    const usuarioId = validarId(id);

    if (typeof activo !== 'boolean') {
        throw new AppError('Estado inválido', 400);
    }

    if (!activo && usuarioId === administradorId) {
        throw new AppError(
            'No puedes desactivar tu propia cuenta',
            403
        );
    }

    const usuario = await usuarioRepository.cambiarEstadoUsuario(
        usuarioId,
        activo
    );

    if (!usuario) {
        throw new AppError('Usuario no encontrado', 404);
    }

    return usuario;
};

module.exports = {
    listarUsuarios,
    obtenerUsuarioPorId,
    crearUsuario,
    actualizarUsuario,
    cambiarEstadoUsuario
};