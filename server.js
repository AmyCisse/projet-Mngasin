const express = require('express');
const mysql = require('mysql2');

const app = express();

// CONFIGURATION EXPRESS
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', 'views');

// CONNEXION MYSQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'magasin_db'
});

db.connect(err => {
    if (err) {
        console.error("Erreur connexion MySQL");
    } else {
        console.log("Connexion MySQL réussie");
    }
});

// PAGE D’ACCUEIL → redirection vers /produits
app.get('/', (req, res) => {
    res.redirect('/produits');
});

// LISTE DES PRODUITS (avec recherche simple)
app.get('/produits', (req, res) => {
    const recherche = req.query.recherche || '';
    const sql = "SELECT * FROM produits WHERE nom LIKE ? ORDER BY id DESC";

    db.query(sql, [`%${recherche}%`], (err, produits) => {
        if (err) return res.send("Erreur récupération produits");

        // Convertir prix et quantité en nombre pour éviter erreurs
        produits = produits.map(p => ({
            ...p,
            prix: Number(p.prix),
            quantite: Number(p.quantite)
        }));

        res.render('index', { produits, recherche });
    });
});

// FORMULAIRE AJOUT
app.get('/ajouter', (req, res) => {
    res.render('ajouter', { erreur: null, valeurs: {} });
});

// AJOUT PRODUIT
app.post('/produits', (req, res) => {
    const { nom, prix, quantite, categorie } = req.body;

    // Validation
    if (!nom || !prix || quantite === undefined || !categorie) {
        return res.render('ajouter', {
            erreur: "Tous les champs sont obligatoires",
            valeurs: req.body
        });
    }

    if (Number(prix) <= 0) {
        return res.render('ajouter', {
            erreur: "Le prix doit être supérieur à 0",
            valeurs: req.body
        });
    }

    if (Number(quantite) < 0) {
        return res.render('ajouter', {
            erreur: "La quantité ne peut pas être négative",
            valeurs: req.body
        });
    }

    const sql = "INSERT INTO produits (nom, prix, quantite, categorie) VALUES (?, ?, ?, ?)";
    db.query(sql, [nom, prix, quantite, categorie], (err, result) => {
        if (err) return res.send("Erreur lors de l'ajout");

        res.send(`
            <p style="color:green;">Produit ajouté avec succès. ID = ${result.insertId}</p>
            <a href="/produits">Retour à la liste</a>
        `);
    });
});

// FORMULAIRE MODIFICATION
app.get('/modifier/:id', (req, res) => {
    const id = req.params.id;

    db.query("SELECT * FROM produits WHERE id = ?", [id], (err, result) => {
        if (err) return res.send("Erreur récupération produit");
        if (result.length === 0) return res.status(404).send("Produit non trouvé");

        const produit = {
            ...result[0],
            prix: Number(result[0].prix),
            quantite: Number(result[0].quantite)
        };

        res.render('modifier', { produit, erreur: null });
    });
});

// MODIFIER PRODUIT
app.post('/produits/:id/modifier', (req, res) => {
    const { nom, prix, quantite, categorie } = req.body;
    const id = req.params.id;

    if (!nom || !prix || quantite === undefined || !categorie) {
        return res.send("Tous les champs sont obligatoires");
    }

    if (Number(prix) <= 0) return res.send("Le prix doit être supérieur à 0");
    if (Number(quantite) < 0) return res.send("La quantité ne peut pas être négative");

    const sql = "UPDATE produits SET nom = ?, prix = ?, quantite = ?, categorie = ? WHERE id = ?";
    db.query(sql, [nom, prix, quantite, categorie, id], (err) => {
        if (err) return res.send("Erreur modification");
        res.redirect('/produits');
    });
});

// SUPPRIMER PRODUIT
app.post('/produits/:id/supprimer', (req, res) => {
    const id = req.params.id;

    db.query("SELECT quantite FROM produits WHERE id = ?", [id], (err, result) => {
        if (err) return res.send("Erreur vérification stock");
        if (result.length === 0) return res.status(404).send("Produit non trouvé");

        const quantite = Number(result[0].quantite);

        if (quantite > 0) {
            return res.send(`
                <p style="color:red;">Impossible de supprimer : le produit est encore en stock (${quantite} unités)</p>
                <a href="/produits">Retour à la liste</a>
            `);
        }

        db.query("DELETE FROM produits WHERE id = ?", [id], (err) => {
            if (err) return res.send("Erreur suppression");
            res.redirect('/produits');
        });
    });
});

// PAGE 404
app.use((req, res) => {
    res.status(404).send("Page non trouvée");
});

// LANCEMENT SERVEUR
app.listen(3000, () => {
    console.log("Serveur lancé sur http://localhost:3000");
});
