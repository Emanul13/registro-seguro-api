    const express = require('express');
    const sqlite3 = require('sqlite3').verbose();
    const bcrypt = require('bcrypt');

    const app = express();
    app.use(express.json());

    // Conexión a la base de datos
    const db = new sqlite3.Database('./database.db');
    const PORT = 3000;

     // Endpoint post
    app.post('/registro', async (req, res) => {
    const { email, password } = req.body;

    // Valida la longitud
    if (!email || !password || password.length < 8 || password.length > 10) {
        return res.status(400).send("Credenciales Invalidas");
    }

    // Verifica si el usuario ya existe 
    const sqlCheck = "SELECT * FROM usuarios WHERE email = ?";
    db.get(sqlCheck, [email], async (err, row) => {
        if (err) return res.status(500).send("Error de servidor");
        
        if (row) {
            return res.status(409).send("El usuario ya existe");
        }

        try {
            // Cifra la contraseña con bcrypt
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);

            // Guardar los datos en BD
            const sqlInsert = "INSERT INTO usuarios (email, password) VALUES (?, ?)";
            db.run(sqlInsert, [email, hashedPassword], function(err) {
                if (err) return res.status(500).send("Error al registrar");
                
                res.status(201).send("Usuario Registrado");
            });
        } catch (error) {
            res.status(500).send("Error en el proceso de cifrado");
        }
    });
});

    app.listen(PORT, () => {
    console.log(`Servidor activo en http://localhost:${PORT}`);
});