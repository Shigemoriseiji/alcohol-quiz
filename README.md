# お酒トリビアクイズ（四択）

Docker一式（Nginx / Node.js / MySQL / phpMyAdmin）で動作する お酒に関する四択クイズ。  
正解はサーバ側のみ保持し、`/api/validate` で判定、`/api/submit` で結果保存します。

## 起動

```bash
docker compose up -d --build
# Frontend    http://localhost:8080
# phpMyAdmin  http://localhost:8081   (server:mysql / user:quiz_user / pass:quiz_pass)
# API Health  http://localhost:8080/api/health
```

## API
- `GET /api/quiz?limit=10` : 出題（正解は含まれない）
- `POST /api/validate` : {id, choice} → {correct:boolean}
- `POST /api/submit` : {answers:[{id, choice}] } → {resultId, total, correct_count}

## DB
- `questions(id, prompt, correct, wrong1, wrong2, wrong3, tag)`
- `results(id, total, correct_count, created_at)`
- `answers(id, result_id, question_id, chosen, is_correct, created_at)`

## 注意
- ComposeのDBホストは `mysql` を使用（`localhost` ではない）
- 既存ポートが使用中なら、`8080:80` や `3307:3306` の左側を変更してください


