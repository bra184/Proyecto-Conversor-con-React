const express = require('express');
const app = express();
const port = 3000;

const mysql = require('mysql2/promise');
const cors = require('cors');
const session = require('express-session');

// ================== Middlewares ==================
app.use(cors({
    origin: 'http://localhost:5173', // tu frontend
    credentials: true
}));

app.use(express.json()); // 👈 para leer JSON en body

app.use(session({
    secret: 'asdafghjajnalkam6179811',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false,      // poner en true si usas HTTPS
        maxAge: 1000 * 60 * 60 // 1 hora
    }
}));

// ================== Conexión BD ==================
const connection = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',      // pon tu password si tienes
    database: 'validación',
});

// ================== Rutas ==================

// Ruta principal
app.get('/', (req, res) => {
    res.send('Servidor funcionando ✅');
});

// Login
app.post('/login', async (req, res) => {
    const { usuario, clave } = req.body;

    if (!usuario || !clave) {
        return res.status(400).send('Faltan datos');
    }

    try {
        const [results] = await connection.query(
            "SELECT * FROM usuarios WHERE usuario = ? AND clave = ?",
            [usuario, clave]
        );

        if (results.length > 0) {
            req.session.usuario = usuario;
            res.status(200).send('Inicio de sesión correcto');
        } else {
            res.status(401).send('Usuario o clave incorrectos');
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Error en la base de datos');
    }
});

// Validar sesión
app.get('/validar', (req, res) => {
    if (req.session.usuario) {
        res.status(200).send('Sesión validada');
    } else {
        res.status(401).send('No autorizado');
    }
});

// Registro
app.post('/registro', async (req, res) => {
    const { usuario, clave } = req.body;

    if (!usuario || !clave) {
        return res.status(400).send('Faltan datos');
    }

    try {
        // verificar si ya existe
        const [rows] = await connection.query(
            "SELECT * FROM usuarios WHERE usuario = ?",
            [usuario]
        );

        if (rows.length > 0) {
            return res.status(409).send('El usuario ya existe');
        }

        // insertar
        const [results] = await connection.query(
            "INSERT INTO usuarios (usuario, clave) VALUES (?, ?)",
            [usuario, clave]
        );

        if (results.affectedRows > 0) {
            res.status(200).send('Usuario registrado con éxito');
        } else {
            res.status(400).send('No se pudo registrar');
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Error en la base de datos');
    }
});

// Obtener usuarios
app.get('/usuarios', async (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).send('No autorizado');
    }

    try {
        const [results] = await connection.query("SELECT * FROM usuarios");
        res.status(200).json(results);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error en la base de datos');
    }
});

// Eliminar usuario
app.delete('/usuarios/:id', async (req, res) => {
    if (!req.session.usuario) {
        return res.status(401).send('No autorizado');
    }

    const { id } = req.params;

    try {
        const [results] = await connection.query(
            "DELETE FROM usuarios WHERE id = ?",
            [id]
        );

        if (results.affectedRows > 0) {
            res.status(200).send('Usuario eliminado');
        } else {
            res.status(400).send('Error al eliminar el usuario');
        }
    } catch (err) {
        console.error(err);
        res.status(500).send('Error en la base de datos');
    }
});

// ================== Iniciar servidor ==================
app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
});