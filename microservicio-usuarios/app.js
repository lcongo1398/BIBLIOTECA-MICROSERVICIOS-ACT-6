// ======================================================
// MICROSERVICIO: GESTIÓN DE USUARIOS
// Autor: [grupo 26 Luis Congo,Juan Minaya,Ricardo Alvarez]
// Descripción: Servicio independiente para gestionar usuarios
// Puerto de ejecución: 3001
// ======================================================

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Conectar a base de datos
const db = new sqlite3.Database('usuarios.db', (err) => {
    if (err) console.error('❌ Error BD Usuarios:', err.message);
    else console.log('✅ Conectado a BD Usuarios');
});

// Crear tabla
db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        correo TEXT NOT NULL UNIQUE,
        telefono TEXT
    )
`);

// Endpoints
app.get('/usuarios', (req, res) => {
    db.all('SELECT * FROM usuarios', [], (err, filas) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(filas);
    });
});

app.get('/usuarios/:id', (req, res) => {
    db.get('SELECT * FROM usuarios WHERE id = ?', [req.params.id], (err, fila) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!fila) return res.status(404).json({ error: 'Usuario no encontrado' });
        res.json(fila);
    });
});

app.post('/usuarios', (req, res) => {
    const { nombre, correo, telefono } = req.body;
    if (!nombre || !correo) return res.status(400).json({ error: 'Nombre y correo son obligatorios' });
    
    db.run('INSERT INTO usuarios (nombre, correo, telefono) VALUES (?, ?, ?)',
        [nombre, correo, telefono], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, nombre, correo, telefono });
        });
});

// Iniciar servidor
const PUERTO = 3001;
app.listen(PUERTO, () => {
    console.log(`🚀 Microservicio Usuarios corriendo en http://localhost:${PUERTO}`);
});