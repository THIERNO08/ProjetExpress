const mysql2 = require('mysql2');

const db = mysql2.createConnection({
    host: 'localhost',      
    user: 'root',           
    password: 'Thierno010',           
    database: 'gestion_taches' 
});

db.connect((err) => {
    if (err) {
        console.log('Erreur de connexion : ' + err.message);
    } else {
        console.log('Connecté à la base de données');
    }
});

module.exports = db;