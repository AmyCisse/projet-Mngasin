CREATE DATABASE IF NOT EXISTS magasin_db;
USE magasin_db;

CREATE TABLE IF NOT EXISTS produits (
id INT PRIMARY KEY AUTO_INCREMENT,
nom VARCHAR(100) NOT NULL,
prix DECIMAL(10,2) NOT NULL,
quantite INT NOT NULL,
categorie VARCHAR(50) NOT NULL,
date_ajout TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO produits (nom, prix, quantite, categorie) VALUES
('Cahier 100 pages', 500, 50, 'Fourniture'),
('Stylo bleu', 150, 100, 'Fourniture'),
('Sac à dos', 15000, 20, 'Accessoire'),
('Règle 30cm', 200, 0, 'Fourniture'),
('Calculatrice scientifique', 8000, 15, 'Électronique'),
('Crayon HB', 100, 200, 'Fourniture');
