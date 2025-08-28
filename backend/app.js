import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'mysql',
  user: process.env.DB_USER || 'quiz_user',
  password: process.env.DB_PASSWORD || 'quiz_pass',
  database: process.env.DB_NAME || 'quiz_db',
  port: Number(process.env.DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10
});

// 出題（正解は返さない）
app.get('/api/quiz', async (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit || '10', 10), 1), 50);
    const [rows] = await pool.query(
      `SELECT id, prompt, correct, wrong1, wrong2, wrong3 FROM questions ORDER BY RAND() LIMIT ?`,
      [limit]
    );
    const items = rows.map(r => {
      const choices = [r.wrong1, r.wrong2, r.wrong3, r.correct];
      for (let i = choices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [choices[i], choices[j]] = [choices[j], choices[i]];
      }
      return { id: r.id, prompt: r.prompt, choices };
    });
    res.json({ items });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'DB error' });
  }
});

// 正誤判定（サーバ側）
app.post('/api/validate', async (req, res) => {
  try {
    const { id, choice } = req.body || {};
    if (!id || typeof choice !== 'string') {
      return res.status(400).json({ error: 'invalid payload' });
    }
    const [rows] = await pool.query(`SELECT correct FROM questions WHERE id = ? LIMIT 1`, [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'not found' });
    res.json({ correct: choice === rows[0].correct });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'validate error' });
  }
});

// 結果保存（サーバで再採点）
app.post('/api/submit', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { answers } = req.body || {};
    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: 'answers required' });
    }
    const ids = answers.map(a => a.id);
    const params = ids.map(() => '?').join(',');
    const [rows] = await conn.query(`SELECT id, correct FROM questions WHERE id IN (${params})`, ids);
    const correctMap = new Map(rows.map(r => [r.id, r.correct]));

    let correctCount = 0;
    const graded = answers.map(a => {
      const gt = correctMap.get(a.id);
      const ok = (gt !== undefined) && (a.choice === gt);
      if (ok) correctCount++;
      return { ...a, is_correct: ok };
    });

    await conn.beginTransaction();
    const [r] = await conn.query(`INSERT INTO results (total, correct_count) VALUES (?, ?)`, [answers.length, correctCount]);
    const resultId = r.insertId;
    await conn.query(
      `INSERT INTO answers (result_id, question_id, chosen, is_correct) VALUES ?`,
      [graded.map(g => [resultId, g.id, g.choice, g.is_correct ? 1 : 0])]
    );
    await conn.commit();
    res.json({ resultId, total: answers.length, correct_count: correctCount });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    res.status(500).json({ error: 'submit error' });
  } finally {
    conn.release();
  }
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

const port = 3000;
app.listen(port, () => console.log(`API on ${port}`));
