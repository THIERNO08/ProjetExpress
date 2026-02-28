const express = require('express');
const router = express.Router();
const db = require('../config/db');


// 1. AFFICHER TOUTES LES TÂCHES

router.get('/', (req, res) => {
    let sql = 'SELECT * FROM taches WHERE 1=1';
    let params = [];

    if (req.query.statut) {
        sql += ' AND statut = ?';
        params.push(req.query.statut);
    }

    if (req.query.priorite) {
        sql += ' AND priorite = ?';
        params.push(req.query.priorite);
    }

    if (req.query.search) {
        sql += ' AND (titre LIKE ? OR description LIKE ?)';
        params.push('%' + req.query.search + '%');
        params.push('%' + req.query.search + '%');
    }

    db.query(sql, params, (err, results) => {
        if (err) {
            console.log(err);
        } else {
            res.render('index', { 
                taches: results,
                statut: req.query.statut || '',
                priorite: req.query.priorite || '',
                search: req.query.search || ''
            });
        }
    });
});

// 2. FONCTION AJOUTER UNE TACHE

router.get('/ajouter', (req, res) => {
    res.render('ajouter');
});

router.post('/ajouter', (req, res) => {
    const { titre, description, priorite, date_limite, responsable } = req.body;
    const statut = 'à faire';
    const date_creation = new Date();

    const sql = 'INSERT INTO taches (titre, description, priorite, statut, date_creation, date_limite, responsable) VALUES (?, ?, ?, ?, ?, ?, ?)';
    const params = [titre, description, priorite, statut, date_creation, date_limite, responsable];

    db.query(sql, params, (err) => {
        if (err) {
            console.log(err);
        } else {
            res.redirect('/');
        }
    });
});


// 3. FONCTION MODIFIER LES TACHES 

router.get('/modifier/:id', (req, res) => {
    const id = req.params.id;

    db.query('SELECT * FROM taches WHERE id = ?', [id], (err, results) => {
        if (err) {
            console.log(err);
        } else {
            res.render('modifier', { tache: results[0] });
        }
    });
});

router.post('/modifier/:id', (req, res) => {
    const id = req.params.id;
    const { titre, description, priorite, date_limite, responsable } = req.body;

    const sql = 'UPDATE taches SET titre=?, description=?, priorite=?, date_limite=?, responsable=? WHERE id=?';
    const params = [titre, description, priorite, date_limite, responsable, id];

    db.query(sql, params, (err) => {
        if (err) {
            console.log(err);
        } else {
            res.redirect('/');
        }
    });
});

// 4. FONCTION DE SUPRESSION DE TACHE 

router.get('/supprimer/:id', (req, res) => {
    const id = req.params.id;

    db.query('DELETE FROM taches WHERE id = ?', [id], (err) => {
        if (err) {
            console.log(err);
        } else {
            res.redirect('/');
        }
    });
});

// 5. FONCTION DE CHANGEMENT DE STATUT 

router.get('/statut/:id', (req, res) => {
    const id = req.params.id;

    db.query('SELECT statut FROM taches WHERE id = ?', [id], (err, results) => {
        if (err) {
            console.log(err);
        } else {
            let statutActuel = results[0].statut;
            let nouveauStatut;

            if (statutActuel === 'à faire') {
                nouveauStatut = 'en cours';
            } else if (statutActuel === 'en cours') {
                nouveauStatut = 'terminée';
            } else {
                nouveauStatut = 'terminée';
            }

            db.query('UPDATE taches SET statut = ? WHERE id = ?', [nouveauStatut, id], (err) => {
                if (err) {
                    console.log(err);
                } else {
                    res.redirect('/');
                }
            });
        }
    });
});

// FONCTION POUR LES DASHBOARDS

router.get('/dashboard', (req, res) => {
    db.query('SELECT * FROM taches', (err, results) => {
        if (err) {
            console.log(err);
        } else {
            const total = results.length;
            const terminees = results.filter(t => t.statut === 'terminée').length;
            const pourcentage = total > 0 ? Math.round((terminees / total) * 100) : 0;
            const aujourd_hui = new Date();
            const enRetard = results.filter(t => 
                t.statut !== 'terminée' && new Date(t.date_limite) < aujourd_hui
            ).length;

            res.render('dashboard', {
                total,
                terminees,
                pourcentage,
                enRetard
            });
        }
    });
});

module.exports = router;