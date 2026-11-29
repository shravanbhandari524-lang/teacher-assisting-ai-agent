import pool from "../config/db.js";
export const getStudentById = async (req, res) => {
  try {
    const id = req.params.id;
    const result = await pool.query("select * from marks where id = $1 ", [id]);
    res.json({ msg: "done", data: result.rows[0] });
  } catch (err) {
    console.log(err);
  }
};
export const insert = async (req, res) => {
  try {
    console.log(req.body);
    const { id, name, math, science } = req.body;
    const result = await pool.query(
      "insert into marks values ($1 , $2,$3,$4) returning  *",
      [id, name, math, science],
    );
    res.json({ msg: "insertes", data: result.rows[0] });
  } catch (err) {
    console.log(err);
    res.sendStatus(500);
  }
};
export const update = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "valid id is required" });
    }

    const { name, math, science } = req.body;
    const result = await pool.query(
      `update marks
       set name    = coalesce($1, name),
           math    = coalesce($2, math),
           science = coalesce($3, science)
       where id = $4
       returning *`,
      [name ?? null, math ?? null, science ?? null, id],
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "student not found" });
    }
    res.json({ msg: "updated", data: result.rows[0] });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};
