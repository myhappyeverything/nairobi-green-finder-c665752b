# RecycleMe (Nairobi Green Finder)

## Where public submissions go

When someone submits a **recycling spot** or **pickup recycler** from the site:

- Data is stored in your Supabase Postgres tables **`recycling_spots`** or **`pickup_recyclers`**.
- Rows are created with **`is_approved: false`** (and spots use **`is_active: true`** by default).
- Admins review them in the app under **Admin → Pending** (`/admin/dashboard`, Pending tab).

There is **no email sent by the React app itself**; notifications are optional and handled on the backend (below).

## Admin email notifications (optional)

To email admins when a new row is inserted:

1. Create a [Resend](https://resend.com) account and an API key; verify a sending domain (or use Resend’s test sender for development).
2. Install the [Supabase CLI](https://supabase.com/docs/guides/cli), link this project, and deploy the Edge Function:
   - `supabase functions deploy notify-submission`
3. Set function secrets (Dashboard → **Edge Functions** → **notify-submission** → Secrets, or CLI `supabase secrets set`):
   - `RESEND_API_KEY` — your Resend API key
   - `ADMIN_EMAILS` — comma-separated addresses, e.g. `admin1@x.com,admin2@x.com`
   - `WEBHOOK_SECRET` — long random string; used to authenticate webhook requests
   - Optional: `RESEND_FROM` = e.g. `RecycleMe <notifications@yourdomain.com>`
   - Optional: `ADMIN_APP_URL` = your deployed site URL (for the “Open admin dashboard” link in the email)
4. In Supabase Dashboard → **Database** → **Webhooks** → **Create a new hook**:
   - **Table**: `recycling_spots` (then repeat for `pickup_recyclers`)
   - **Events**: INSERT
   - **Type**: Supabase Edge Functions → choose `notify-submission`, **or** HTTP POST to  
     `https://<project-ref>.supabase.co/functions/v1/notify-submission`  
     with header **`X-Webhook-Secret`**: same value as `WEBHOOK_SECRET`

Function code: `supabase/functions/notify-submission/index.ts` (`verify_jwt` is off in `supabase/config.toml` so Database Webhooks can call it; the shared secret protects the endpoint.)
