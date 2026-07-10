const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const app = express();

// Set up multer for file uploads 
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images'); // Directory to save uploaded files
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname); // Unique filename
    }
});
const upload = multer({ storage: storage });

// Set up view engine
app.set('view engine', 'ejs');


app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));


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
    const { name,quantity, price}= req.body;
    let image 
    if (req.file) {
        image = req.file.filename;

    }else {
        image = null;
    }
    const sql = 'INSERT INTO products (productName, quantity, price, image) VALUES (?, ?, ?, ?)';
    connection.query(sql, [name, quantity, price, image], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error adding product');
        }
        res.redirect('/');
    });
});

app.get('/editProduct/:productId',(req,res) =>{
    const productId = req.params.productId;
    const sql = 'SELECT * FROM products WHERE productId = ?';
    connection.query(sql, [productId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error retrieving product by ID');
        }
        // Check if any product with  the given id was found 
        if (results.length > 0) {
            res.render('editProduct', { product: results[0] });
        } else {
            // If no product was found with the given ID was found , render a 404 page or handle it accordingly
            res.send('Product not found');
        }
    });
});

app.post('/editProduct/:productId', (req, res) => {
    const productId = req.params.productId;
    // Extract product data from the request body
    const { name, quantity, price} = req.body;
    let image = req.body.currentImage;
        if (req.file) {
            image = req.file.filename;
        }
    const sql = 'UPDATE products SET productName = ?, quantity = ?, price = ?, image = ? WHERE productId = ?';
    // Insert the new product into the database
    connection.query(sql, [name, quantity, price, image, productId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            res.send('Error updating product');
        } else {
            // Send a success response
            res.redirect('/');
        }
    });
});

app.get('/deleteProduct/:productId', (req, res) => {
    const productId = req.params.productId;
    const sql = 'DELETE FROM products WHERE productId = ?';
    connection.query(sql, [productId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error deleting product');
        } else {
            res.redirect('/');
        }
    });
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
});