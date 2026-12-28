# Put your island online with the shared drawing board

About 20 minutes, once. Both services have a free plan.

## 1. The database (Supabase)
1. Create an account at supabase.com and make a new project. Choose a region in or near the UK. Keep the database password somewhere safe.
2. Open **SQL Editor**, paste in everything from `database.sql`, and press **Run**.
3. Open **Authentication > Users** and add a user with the email **manojraiux@gmail.com** and a password you choose. Tick the option to confirm the email automatically if you see it. This is your sign-in for approving drawings.
4. In the project's **API Keys** settings, copy the **Publishable key** (it starts with `sb_publishable_`). Also copy the **Project URL** (it looks like `https://abcd.supabase.co`).

Never use the **secret** key in these files. The publishable key is made to be public.

## 2. Connect it
Open `content.js` in a text editor, find `wall:{url:'',key:''}` and paste both in between the quotes:

    wall:{url:'https://abcd.supabase.co',key:'sb_publishable_...'},

## 3. Put it online (Netlify)
1. Create an account at netlify.com.
2. Go to app.netlify.com/drop and drag this whole folder in.
3. You get a web address you can share. To update the site later, open the project's **Deploys** page and drag the folder in again.

## 4. Approve drawings
Go to `your-address/review.html` and sign in with the email and password from step 1. Approve or delete each drawing. Bookmark the page.

## Good to know
- **Quiet weeks:** Supabase pauses free projects after about a week without activity, and emails you first. If that happens, press **Resume project** in Supabase. The rest of your site keeps working.
- **What is stored:** the name a visitor types, their drawing and the time. If someone asks you to remove theirs, use Delete.
- **Different email:** if you want to sign in with another address, change it in `database.sql` in all four places and run it again.
