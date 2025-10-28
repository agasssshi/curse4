const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");

let connection;

mysql.createConnection({
  host: "localhost",
  user: "root",
  database: "web_app",
  password: "root"
})
.then(res => connection = res)
.catch(err => {
  console.log(err.message);
  process.exit(1);
});

const app = express();
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
}));
app.use(express.json());
app.use(express.static("static"));

// ========== CATEGORIES ==========
app.get("/categ", function (_, res) {
  connection.query(`SELECT id, name FROM categ`)
    .then(([rows, fields]) => {
      res.send(rows);
    })
    .catch(err => {
      console.log(err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.post("/categ", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `INSERT INTO categ(name) VALUES(?)`;
  connection.query(sql, [req.body.name])
    .then(result => {
      res.send({ 
        status: 200, 
        data: { id: result[0].insertId }, 
        message: `Категория добавлена: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.put("/categ", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `UPDATE categ SET name = ? WHERE id = ?`;
  connection.query(sql, [req.body.name, req.body.id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: null, 
        message: `Категория обновлена: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.delete("/categ", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `DELETE FROM categ WHERE id = ?`;
  connection.query(sql, [req.body.id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: null, 
        message: `Категория удалена: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

// ========== PRODUCTS ==========
app.get("/prod", function (_, res) {
  connection.query(`SELECT p.id, p.name, p.price, c.name as categ FROM prod p LEFT JOIN categ c ON p.categ_id = c.id`)
    .then(([rows, fields]) => {
      res.send(rows);
    })
    .catch(err => {
      console.log(err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.post("/prod", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `INSERT INTO prod(name, price, categ_id) VALUES(?, ?, ?)`;
  connection.query(sql, [req.body.name, req.body.price, req.body.categ_id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: { id: result[0].insertId }, 
        message: `Продукт добавлен: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.put("/prod", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `UPDATE prod SET name = ?, price = ?, categ_id = ? WHERE id = ?`;
  connection.query(sql, [req.body.name, req.body.price, req.body.categ_id, req.body.id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: null, 
        message: `Продукт обновлен: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.delete("/prod", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `DELETE FROM prod WHERE id = ?`;
  connection.query(sql, [req.body.id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: null, 
        message: `Продукт удален: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

// ========== PARTNERS (PREDPR) ==========
app.get("/predpr", function (_, res) {
  connection.query(`SELECT id, name, address FROM predpr`)
    .then(([rows, fields]) => {
      res.send(rows);
    })
    .catch(err => {
      console.log(err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.post("/predpr", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `INSERT INTO predpr(name, address) VALUES(?, ?)`;
  connection.query(sql, [req.body.name, req.body.address])
    .then(result => {
      res.send({ 
        status: 200, 
        data: { id: result[0].insertId }, 
        message: `Партнер добавлен: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.put("/predpr", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `UPDATE predpr SET name = ?, address = ? WHERE id = ?`;
  connection.query(sql, [req.body.name, req.body.address, req.body.id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: null, 
        message: `Партнер обновлен: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.delete("/predpr", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `DELETE FROM predpr WHERE id = ?`;
  connection.query(sql, [req.body.id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: null, 
        message: `Партнер удален: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

// ========== ORDERS ==========
app.get("/order", function (_, res) {
  connection.query(`SELECT o.id, o.name, o.predpr_id, p.name as predpr_name FROM \`order\` o LEFT JOIN predpr p ON o.predpr_id = p.id`)
    .then(([rows, fields]) => {
      res.send(rows);
    })
    .catch(err => {
      console.log(err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.get("/order/by-predpr/:predpr_id", function (req, res) {
  const predpr_id = req.params.predpr_id;
  connection.query(`SELECT * FROM \`order\` WHERE predpr_id = ?`, [predpr_id])
    .then(([rows, fields]) => {
      res.send(rows);
    })
    .catch(err => {
      console.log(err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.post("/order", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `INSERT INTO \`order\`(name, predpr_id) VALUES(?, ?)`;
  connection.query(sql, [req.body.name, req.body.predpr_id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: { id: result[0].insertId }, 
        message: `Заказ добавлен: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.put("/order", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `UPDATE \`order\` SET name = ?, predpr_id = ? WHERE id = ?`;
  connection.query(sql, [req.body.name, req.body.predpr_id, req.body.id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: null, 
        message: `Заказ обновлен: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.delete("/order", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `DELETE FROM \`order\` WHERE id = ?`;
  connection.query(sql, [req.body.id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: null, 
        message: `Заказ удален: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

// ========== SPECIFICATIONS ==========
app.get("/spec", function (_, res) {
  connection.query(`SELECT s.id, s.order_id, s.prod_id, s.kol, p.name as prod_name, c.name as categ_name, p.price 
                   FROM spec s 
                   LEFT JOIN prod p ON s.prod_id = p.id 
                   LEFT JOIN categ c ON p.categ_id = c.id`)
    .then(([rows, fields]) => {
      res.send(rows);
    })
    .catch(err => {
      console.log(err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.get("/spec/by-order/:order_id", function (req, res) {
  const order_id = req.params.order_id;
  connection.query(`SELECT s.id, p.name as prod, c.name as categ, p.price, s.kol
                   FROM spec s
                   LEFT JOIN prod p ON s.prod_id = p.id
                   LEFT JOIN categ c ON p.categ_id = c.id
                   WHERE order_id = ?`, [order_id])
    .then(([rows, fields]) => {
      res.send(rows);
    })
    .catch(err => {
      console.log(err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.post("/spec", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `INSERT INTO spec(order_id, prod_id, kol) VALUES(?, ?, ?)`;
  connection.query(sql, [req.body.order_id, req.body.prod_id, req.body.kol])
    .then(result => {
      res.send({ 
        status: 200, 
        data: { id: result[0].insertId }, 
        message: `Позиция добавлена: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.put("/spec", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `UPDATE spec SET order_id = ?, prod_id = ?, kol = ? WHERE id = ?`;
  connection.query(sql, [req.body.order_id, req.body.prod_id, req.body.kol, req.body.id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: null, 
        message: `Позиция обновлена: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.delete("/spec", function (req, res) {
  if (!req.body) return res.sendStatus(400);
  const sql = `DELETE FROM spec WHERE id = ?`;
  connection.query(sql, [req.body.id])
    .then(result => {
      res.send({ 
        status: 200, 
        data: null, 
        message: `Позиция удалена: ${result[0].affectedRows} запись(ей).` 
      })
    })
    .catch(err => {
      console.log('Error: ' + err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

// GET products by category
app.get("/prod/by-categ/:categ_id", function (req, res) {
  const categ_id = req.params.categ_id;
  connection.query(`SELECT * FROM prod WHERE categ_id = ?`, [categ_id])
    .then(([rows, fields]) => {
      res.send(rows);
    })
    .catch(err => {
      console.log(err.sqlMessage);
      res.status(500).send({ status: 500, data: null, message: err.sqlMessage });
    })
});

app.listen(3001, () => {
  console.log("Server is running on port 3001");
});