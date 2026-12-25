MOON CUSTOM INDICATORS: HOW TO TAKE THEM OUT AND PUT THEM BACK

Every custom indicator is ONE file in the "indicators" folder of your GitHub repository (kayanswer00/Moon).
They are not part of the app file (index.html), so you can add or remove them without touching the app.

Your indicators today
  trendcolorhma.js   TrendColorHMA          (database id: trendcolorhma)
  moontrend.js       KayLuminaMoon          (database id: moontrend)
  _template.js       starting point for a new one (never loaded)

The file name must be exactly the indicator's id in Supabase (table "indicators", column id).

1) HIDE an indicator for a while (easiest, nothing is deleted)
   Supabase > SQL Editor:
     update public.indicators set active = false where id = 'trendcolorhma';
   Show it again:
     update public.indicators set active = true where id = 'trendcolorhma';

2) REMOVE an indicator completely
   a) Keep a copy of its file on your laptop first.
   b) Supabase: set active = false (as above).
   c) GitHub: open indicators/<id>.js > three dots > Delete file > Commit.
   Moon keeps working. Existing rentals are not deleted.

3) PUT IT BACK
   a) GitHub (on the laptop): open the repository > Add file > Upload files, and drag the indicator file
      into the "indicators" folder (or: Add file > Create new file, type  indicators/<id>.js  as the name
      and paste the code).
   b) Supabase: set active = true. If you deleted the row, insert it again (see the SQL in your project record).

4) ADD A BRAND-NEW INDICATOR
   a) Copy _template.js, rename it <newid>.js, change 'myid' inside to <newid>, write your rules.
   b) Upload it to the indicators folder on GitHub.
   c) Supabase: insert a row, for example:
        insert into public.indicators (id, name, price_month, tested_on, description)
        values ('newid', 'My New Indicator', 15, 'Not tested yet', 'What it does in plain words');
   d) Tell Claude to run the same 8-year gold test before you show any performance numbers.

Good to know
 - Customers only download the file of an indicator they have access to (the owner gets all active ones).
 - If a file is missing or has an error, Moon simply skips that indicator and the rest keeps working.
 - Keep a backup copy of the whole "indicators" folder on your laptop.
 - KayLuminaMoon is based on an open-source script (Mozilla Public License 2.0), so keep the credit at the top of its file.
