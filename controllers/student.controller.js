import pool from "../config/db.js";
import { studentSchema } from "./student.schema.js";

export const getStudentById = async (req, res) => {
  const idschema = studentSchema.pick({ id: true });
  try {
    const id = req.params.id;
    const parsedId = idschema.safeParse({ id: id });
    if (!parsedId.success) {
      console.log(parsedId.error.issues);
      return res.json({
        msg: "id must be inger and in between of 101 and 999",
      });
    }

    const result = await pool.query("select * from marks where id = $1 ", [
      parsedId.data.id,
    ]);
    const parsedStudent = studentSchema.safeParse(result.rows[0]);
    if (!parsedStudent.success) {
      console.lof(parsedStudent.error.issues);
      return res.json({ msg: "internal server error" });
    }
    res.json({ msg: "done", data: parsedStudent.data });
  } catch (err) {
    console.log(err);
  }
};
export const insert = async (req, res) => {
  try {
    const parsedStudent = studentSchema.safeParse(req.body);
    if (!parsedStudent.success) {
      console.log("input error", parsedStudent.error.issues);
      return res.json({ msg: "give proper input" });
    }
    const result = await pool.query(
      "insert into marks values ($1 , $2,$3,$4) returning  *",
      [
        parsedStudent.data.id,
        parsedStudent.data.name,
        parsedStudent.data.math,
        parsedStudent.data.science,
      ],
    );
    const parsedOutStudent = studentSchema.safeParse(result.rows[0]);
    if (!parsedOutStudent.success) {
      console.log(parsedOutStudent.error.issues);
      return res.sendStatus(500);
    }

    res.json({ msg: "insertes", data: parsedOutStudent.data });
  } catch (err) {
    if (err.code == "23505") {
      return res.json({ msg: "id taken" });
    }
    console.log(err);
    res.sendStatus(500);
  }
};
export const update = async (req, res) => {
  try {
    const idschema = studentSchema.pick({ id: true });

    const parsedId = idschema.safeParse(req.params);
    if (!parsedId.success) {
      console.log(parsedId.error.issues);
      return res.status(400).json({ error: "valid id is required" });
    }

    const { name, math, science } = req.body;
    const updateStudentSchema = studentSchema
      .partial()
      .refine(
        (data) =>
          data.name !== undefined ||
          data.math !== undefined ||
          data.science !== undefined,
        {
          message:
            "atleast name or math and scinece any one given for updating",
        },
      );
    const updateStudent = updateStudentSchema.safeParse(req.body);
    if (!updateStudent.success) {
      console.log(updateStudent.error.issues);
      return res.json({
        msg: updateStudent.error.issues.map((issue) => issue.message),
      });
    }
    const result = await pool.query(
      `update marks
       set name    = coalesce($1, name),
           math    = coalesce($2, math),
           science = coalesce($3, science)
       where id = $4
       returning *`,
      [
        updateStudent.data.name ?? null,
        updateStudent.data.math ?? null,
        updateStudent.data.science ?? null,
        parsedId.data.id,
      ],
    );
    const parsedStudent = studentSchema.safeParse(result.rows[0]);
    if (!parsedStudent.success) {
      console.log(parsedStudent.error.issues);
      return res.json({ msg: "internal error dont ask me" });
    }
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "student not found" });
    }
    res.json({ msg: "updated", data: parsedStudent.data });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
};
