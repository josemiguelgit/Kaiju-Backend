require('dotenv').config();

const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

async function crearAdministrador() {
    const nombre = 'Administrador Kaiju';
    const correo = 'admin@kaiju.local';
    const password = process.env.ADMIN_PASSWORD;

    if (!password || password.length < 8) {
        throw new Error(
            'ADMIN_PASSWORD debe tener al menos 8 caracteres'
        );
    }

    const rol = await pool.query(
        'SELECT id FROM roles WHERE nombre = $1',
        ['Administrador']
    );

    if (rol.rows.length === 0) {
        throw new Error('No existe el rol Administrador');
    }

    const existente = await pool.query(
        'SELECT id FROM usuarios WHERE correo = $1',
        [correo]
    );

    if (existente.rows.length > 0) {
        console.log('El administrador ya existe');
        return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const resultado = await pool.query(
        `INSERT INTO usuarios
            (nombre, correo, password_hash, rol_id)
         VALUES ($1, $2, $3, $4)
         RETURNING id, nombre, correo`,
        [
            nombre,
            correo,
            passwordHash,
            rol.rows[0].id
        ]
    );

    console.log('Administrador creado correctamente');
    console.log(resultado.rows[0]);
}

crearAdministrador()
    .catch(error => {
        console.error('Error:', error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await pool.end();
    });