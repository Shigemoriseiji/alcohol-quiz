# 計画書（提出用）— お酒トリビアクイズ

**作成内容**  
お酒（ビール・ワイン・ウイスキー・焼酎・カクテル等）に関する四択トリビアクイズWebアプリ。飲む人向けの実用的知識（特徴、度数、飲み方、用語、マナー等）に注視。

**開発環境**  
- Docker Compose（Nginx / Node.js(Express) / MySQL / phpMyAdmin）
- Node.js 20 / Express / mysql2

**仕様（こだわり・特徴）**  
- 問題はDB管理、ランダム出題（10問）
- 選択ごとに `/api/validate` でサーバ判定（正解はフロント非公開）
- 最終結果を `/api/submit` で保存（学習・監査用）
- レスポンシブ対応
- （任意）タグ別出題、結果一覧画面

**画面**  
1. クイズ画面（問題表示・4択・次へ・進捗）  
2. 結果画面（スコア / 回答一覧 / 再挑戦 / 保存ボタン）

**機能とAPI**  
- `GET /api/quiz?limit=10`：出題（正解非公開）  
- `POST /api/validate`：{id, choice} → {correct:boolean}  
- `POST /api/submit`：回答配列を再採点して保存、結果ID返却

**DB設計**  
- `questions(id, prompt, correct, wrong1, wrong2, wrong3, tag, created_at)`  
- `results(id, total, correct_count, created_at)`  
- `answers(id, result_id, question_id, chosen, is_correct, created_at)`

**マイルストーン**  
- M1：Docker一式起動（Nginx/Node/MySQL/phpMyAdmin）  
- M2：DBスキーマ＆Seed投入  
- M3：API完成（quiz/validate/submit）  
- M4：フロント完成（表示・判定・保存）  
- M5：README整備・GitHub公開・提出  
- （任意）タグ出題/結果一覧/ホスティング挑戦

**リスクと対策**  
- ポート競合 → 左側ポート変更  
- DB接続失敗 → ホスト名は `mysql` を使用  
- 正解漏洩 → 正解はAPIで返さず、validateで判定

**提出リンク（管理シート用）**  
- 計画書：このファイル（docs/plan.md）をアップロード or GitHubのURL  
- リポジトリ：`https://github.com/<yourname>/alcohol-quiz`  
- 動作確認：`http://localhost:8080` で開始できること、phpMyAdminの接続情報
