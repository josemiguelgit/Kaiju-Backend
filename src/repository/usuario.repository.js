const pool = require('../config/db');

const listarUsuarios = async () => {
    const resultado = await pool.query(
        `SELECT
            u.id,
            u.nombre,
            u.correo,
            u.rol_id,
            r.nombre AS rol,
            u.activo,
            u.creado_en
         FROM usuarios u
         INNER JOIN roles r ON u.rol_id = r.id
         ORDER BY u.id ASC`
    );

    return resultado.rows;
};

const obtenerUsuarioPorId = async (id) => {
    const resultado = await pool.query(
        `SELECT
            u.id,
            u.nombre,
            u.correo,
            u.rol_id,
            r.nombre AS rol,
            u.activo,
            u.creado_en
         FROM usuarios u
         INNER JOIN roles r ON u.rol_id = r.id
         WHERE u.id = $1`,
        [id]
    );

    return resultado.rows[0] || null;
};

const buscarPorCorreo = async (correo) => {
    const resultado = await pool.query(
        `SELECT id
         FROM usuarios
         WHERE LOWER(correo) = LOWER($1)`,
        [correo]
    );

    return resultado.rows[0] || null;
};

const obtenerRolPorId = async (id) => {
    const resultado = await pool.query(
        'SELECT id, nombre FROM roles WHERE id = $1',
        [id]
    );

    return resultado.rows[0] || null;
};

const crearUsuario = async ({
    nombre,
    correo,
    passwordHash,
    rolId
}) => {
    const resultado = await pool.query(
        `WITH nuevo_usuario AS (
            INSERT INTO usuarios (
                nombre,
                correo,
                password_hash,
                rol_id
            )
            VALUES ($1, $2, $3, $4)
            RETURNING id, nombre, correo, rol_id, activo, creado_en
        )
        SELECT
            u.id,
            u.nombre,
            u.correo,
            u.rol_id,
            r.nombre AS rol,
            u.activo,
            u.creado_en
        FROM nuevo_usuario u
        INNER JOIN roles r ON u.rol_id = r.id`,
        [nombre, correo, passwordHash, rolId]
    );

    return resultado.rows[0];
};

const actualizarUsuario = async (
    id,
    { nombre, correo, rolId }
) => {
    const resultado = await pool.query(
        `WITH usuario_actualizado AS (
            UPDATE usuarios
            SET nombre = COALESCE($1, nombre),
                correo = COALESCE($2, correo),
                rol_id = COALESCE($3, rol_id)
            WHERE id = $4
            RETURNING id, nombre, correo, rol_id, activo, creado_en
        )
        SELECT
            u.id,
            u.nombre,
            u.correo,
            u.rol_id,
            r.nombre AS rol,
            u.activo,
            u.creado_en
        FROM usuario_actualizado u
        INNER JOIN roles r ON u.rol_id = r.id`,
        [nombre, correo, rolId, id]
    );

    return resultado.rows[0] || null;
};

const cambiarEstadoUsuario = async (id, activo) => {
    const resultado = await pool.query(
        `WITH usuario_actualizado AS (
            UPDATE usuarios
            SET activo = $1
            WHERE id = $2
            RETURNING id, nombre, correo, rol_id, activo, creado_en
        )
        SELECT
            u.id,
            u.nombre,
            u.correo,
            u.rol_id,
            r.nombre AS rol,
            u.activo,
            u.creado_en
        FROM usuario_actualizado u
        INNER JOIN roles r ON u.rol_id = r.id`,
        [activo, id]
    );

    return resultado.rows[0] || null;
};

module.exports = {
    listarUsuarios,
    obtenerUsuarioPorId,
    buscarPorCorreo,
    obtenerRolPorId,
    crearUsuario,
    actualizarUsuario,
    cambiarEstadoUsuario
};