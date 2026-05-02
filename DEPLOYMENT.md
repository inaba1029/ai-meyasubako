# AI目安箱 本番化メモ

## 現在の実装

- `index.html`: 誰でも使える公開ページ。投稿と日次集約を表示します。
- `admin.html`: 運用ページ。デモID/パスでログイン後、人手確認、透明性レポート、偏り確認、監査ログを表示します。
- `app.js`: 現時点ではブラウザの `localStorage` に保存します。

## 重要

今の `admin.html` のID/パス認証はデモ用です。静的HTMLの中に認証ロジックがあるため、本物の保護にはなりません。本番ではSupabase Authとサーバー側の権限制御に差し替えてください。

## Supabaseで必要な作業

1. Supabaseの対象プロジェクトを開く
2. SQL Editorで `supabase/schema.sql` を実行する
3. Authenticationで運用者ユーザーを作る
4. Project Settings > API から以下を控える
   - Project URL
   - anon public key

## Vercelで必要な作業

1. GitHubにこのフォルダをpushする
2. VercelでGitHubリポジトリをImportする
3. Framework PresetはOtherでOK
4. 環境変数を設定する
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 次の実装ステップ

1. `localStorage` 保存をSupabase `opinions` / `audit_logs` テーブルへ置き換える
2. `admin.html` のデモログインをSupabase Authに置き換える
3. 投稿受付時のAI判定をVercel FunctionまたはNext.js API Routeへ移す
4. OpenAI APIでモデレーション、個人情報候補、行政レベル分類、日次要約を実行する
5. RLSで匿名ユーザーは投稿のみ、運用者はレビュー・監査ログ閲覧可能に固定する
