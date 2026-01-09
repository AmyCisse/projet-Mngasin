const express = require("express");
const mysql = require("mysql2");

const app = express();
app.use(express.json());

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database : "magasin_db",
    port: 3306
});


    connection.connect((err) => {
        if (err) throw err;
        console.log(" Connecté à la base magasin_db");

   

        app.post("/produits", (req, res) => {
            const { nom, prix, quantite, categorie } = req.body;

        
            if (!nom || !prix || quantite === undefined || !categorie) {
                return res.status(400).json({ message: "Tous les champs sont obligatoires." });
            }
            if (prix <= 0) {
                return res.status(400).json({ message: "Le prix doit être supérieur à 0." });
            }
            if (quantite < 0) {
                return res.status(400).json({ message: "La quantité ne peut pas être négative." });
            }

            connection.query(
                "INSERT INTO produits (nom, prix, quantite, categorie) VALUES (?, ?, ?, ?)",
                [nom, prix, quantite, categorie],
                (err) => {
                    if (err) return res.status(500).json({ message: "Erreur serveur." });
                    res.status(201).json({ message: "Produit ajouté avec succès !" });
                }
            );
        });
        app.get("/", (req, res) => {
    res.send("Bienvenue sur mon API magasin !");
});


        app.get("/produits", (req, res) => {
            connection.query("SELECT * FROM produits", (err, result) => {
                if (err) return res.status(500).json({ message: "Erreur serveur." });
                res.json(result);
            });
        });

        app.get("/produits/:id", (req, res) => {
            const id = req.params.id;

            connection.query("SELECT * FROM produits WHERE id=?", [id], (err, result) => {
                if (err) return res.status(500).json({ message: "Erreur serveur." });

                if (result.length === 0) {
                    return res.status(404).json({ message: "Produit non trouvé." });
                }

                res.json(result[0]);
            });
        });

        app.get("/produits/recherche", (req, res) => {
            let sql = "SELECT * FROM produits WHERE 1=1";
            let params = [];

            if (req.query.categorie) {
                sql += " AND categorie=?";
                params.push(req.query.categorie);
            }

            if (req.query.prix_min) {
                sql += " AND prix >= ?";
                params.push(req.query.prix_min);
            }

            if (req.query.prix_max) {
                sql += " AND prix <= ?";
                params.push(req.query.prix_max);
            }

            if (req.query.en_stock === "true") {
                sql += " AND quantite > 0";
            }

            connection.query(sql, params, (err, result) => {
                if (err) return res.status(500).json({ message: "Erreur serveur." });
                res.json(result);
            });
        });

        app.put("/produits/:id", (req, res) => {
            const id = req.params.id;
            const { nom, prix, quantite, categorie } = req.body;

            if (!nom || !prix || quantite === undefined || !categorie) {
                return res.status(400).json({ message: "Tous les champs sont obligatoires." });
            }

            connection.query(
                "UPDATE produits SET nom=?, prix=?, quantite=?, categorie=? WHERE id=?",
                [nom, prix, quantite, categorie, id],
                (err, result) => {
                    if (err) return res.status(500).json({ message: "Erreur serveur." });

                    if (result.affectedRows === 0) {
                        return res.status(404).json({ message: "Produit non trouvé." });
                    }

                    res.json({ message: "Produit modifié avec succès." });
                }
            );
        });

        app.delete("/produits/:id", (req, res) => {
            const id = req.params.id;

            connection.query("SELECT quantite FROM produits WHERE id=?", [id], (err, result) => {
                if (err) return res.status(500).json({ message: "Erreur serveur." });

                if (result.length === 0) {
                    return res.status(404).json({ message: "Produit non trouvé." });
                }

                if (result[0].quantite > 0) {
                    return res.status(400).json({ message: "Impossible de supprimer : quantité > 0." });
                }

                connection.query("DELETE FROM produits WHERE id=?", [id], (err) => {
                    if (err) return res.status(500).json({ message: "Erreur serveur." });
                    res.json({ message: "Produit supprimé avec succès." });
                });
            });
        });

        app.get("/statistiques", (req, res) => {
            const statsQuery = `
                SELECT 
                    COUNT(*) AS total_produits,
                    SUM(quantite) AS total_articles_en_stock,
                    SUM(prix * quantite) AS valeur_stock_fcfa,
                    AVG(prix) AS prix_moyen_fcfa,
                    SUM(CASE WHEN quantite = 0 THEN 1 ELSE 0 END) AS produits_rupture_stock
                FROM produits
            `;

            connection.query(statsQuery, (err, result) => {
                if (err) return res.status(500).json({ message: "Erreur serveur." });

                result[0].prix_moyen_fcfa = Math.round(result[0].prix_moyen_fcfa);

                res.json(result[0]);
            });
        });

        const port = 3000;
        app.listen(port, () => {
            console.log(` Serveur démarré sur http://localhost:${port}`);
        });
    });
