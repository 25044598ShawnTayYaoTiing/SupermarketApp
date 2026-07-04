const express = require('express');
const mysql = require('mysql2');

const app = express();

// Set up view engine
app.set('view engine', 'ejs');


app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'RP738964$',
    database: 'c237_supermarketapp'
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }

    console.log('MySQL Database Connected!');
});


app.get('/', (req, res) => {
    const sql = 'SELECT * FROM products';

    connection.query(sql, (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error Retrieving products');
        }

        res.render('index', { products: results });
    });
});


app.get('/product/:productId', (req, res) => {
    const productId = req.params.productId
    const sql = 'SELECT * FROM products WHERE productId = ?';

    connection.query(sql, [productId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error Retrieving product by ID');
        }

        if (results.length > 0) {
            return res.render('product', { product: results[0] });
        } else {
            return res.send('Product not found');
        }
    });
});

app.get('/addProduct', (req, res) => {
    res.render('addProduct');
    
});
app.post('/addProduct', (req, res) =>{
    const { name,quantity, price ,image} = req.body;
    const sql = 'INSERT INTO products (productName, quantity, price, image) VALUES (?, ?, ?, ?)';
    connection.query(sql, [name, quantity, price, image], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error adding product');
        }
        res.redirect('/');
    });
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
});