# Hoshloop booking funnel

1. **Edit** `CONFIG` in `public/index.html`: the privacy contact email (your Cal.com link is already set).
2. **Cal.com**: create a 30-minute event with an online meeting location. Cal.com emails the booking confirmation.
3. **Supabase**: new project, run `schema.sql` in the SQL editor.
4. **Resend**: create an API key. Without a verified domain it only delivers to your own account email.
5. **Deploy** (needs Node.js), from this folder:

       npx wrangler login
       npx wrangler pages project create hoshloop --production-branch main
       npx wrangler pages deploy public --project-name hoshloop --branch main

6. In Cloudflare, open the project's Settings, then Variables and Secrets, and add:
   - `SUPABASE_URL` (https://xxxx.supabase.co)
   - `SUPABASE_SECRET_KEY` (secret or service_role key; never put it in index.html)
   - `RESEND_API_KEY`
   - `TEAM_EMAIL`
   - `MAIL_FROM` (only after verifying your domain, e.g. `Hoshloop <hello@yourdomain.com>`)
7. Run the deploy command again, then submit a test lead and booking.

Don't use dashboard drag-and-drop: it skips the `functions` folder.
