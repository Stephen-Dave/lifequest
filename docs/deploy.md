# Putting LifeQuest online

The app runs on [Render](https://render.com) and the data lives in
[MongoDB Atlas](https://www.mongodb.com/atlas). Both have a free plan. Their pages change from time
to time, so a button may have a slightly different name.

Your passwords and connection string only ever go into those two sites and your own terminal. Never
put them in a file that is committed, since the GitHub repository is public.

## 1. Create the database

1. Sign up at MongoDB Atlas and create a **Free** cluster. Choose Frankfurt if it is offered, so it
   is close to the app.
2. When asked, create a **database user**. Use a long password of only letters and numbers, and save
   it in a password manager.
3. Under **Network Access**, add your own computer's address. Render's are added in step 3.
4. Press **Connect**, choose **Drivers**, and copy the connection string.
5. Put your password in place of `<db_password>`, and add `lifequest` after the last `/`:

   ```
   mongodb+srv://USER:PASSWORD@YOUR-CLUSTER.mongodb.net/lifequest?appName=lifequest
   ```

## 2. Copy your records (optional)

Do this to keep what you have on your computer. Skip it to start fresh.

1. Install the [MongoDB Database Tools](https://www.mongodb.com/try/download/database-tools) (the
   Windows `msi`), then open a new PowerShell window. If `mongodump` is not recognised, add the
   tools' `bin` folder to your `Path`.
2. Save a copy of your local records. It holds your journal and money, so keep it private.

   ```powershell
   mongodump --uri="mongodb://127.0.0.1:27017/lifequest" --archive="$HOME\Documents\lifequest.archive"
   ```

3. Send it to Atlas, with your own user and cluster names. Leave the password out: it is asked for.

   ```powershell
   mongorestore --uri="mongodb+srv://USER@YOUR-CLUSTER.mongodb.net/" --archive="$HOME\Documents\lifequest.archive" --nsInclude="lifequest.*" --nsExclude="lifequest.sessions"
   ```

## 3. Start the app

1. Sign up at Render with GitHub, and give it access to the `lifequest` repository only.
2. Choose **New**, then **Blueprint**, and pick the repository. Render reads `render.yaml`.
3. Fill in the two values it asks for:
   - `MONGODB_URI`: the connection string from step 1
   - `ALLOW_REGISTRATION`: `false` if you copied your records, otherwise `true`
4. The first start is likely to fail, because Atlas does not know Render yet. Open the service, press
   **Connect**, then **Outbound**, and add each address range to **Network Access** in Atlas.
5. Press **Manual Deploy** and wait for it to say the app is live. Your address is shown at the top.

## 4. Lock the door

1. Open your address and log in, or create your account.
2. If `ALLOW_REGISTRATION` is `true`, change it to `false` under **Environment** and save. Friends
   can still sign up with an invite link from your Circle.

## 5. Put it on your phone

Open your address on the phone and log in.

- **Android:** in Chrome, open the menu and choose **Install app** or **Add to Home screen**.
- **iPhone:** in Safari, tap **Share**, then **Add to Home Screen**. The app may ask you to log in
  once more.

It uses the same account and records as on your computer, so it needs an internet connection. To
share it with a friend, send an invite from your Circle and let them do the same.

## Afterwards

- **Updates:** merging to `main` on GitHub updates the app by itself.
- **Slow first visit:** a free app goes to sleep after 15 minutes without visitors, and takes about
  a minute to wake up.
- **Backups:** the free Atlas plan makes none. Now and then, run this and keep the file private:

  ```powershell
  mongodump --uri="mongodb+srv://USER@YOUR-CLUSTER.mongodb.net/lifequest" --archive="$HOME\Documents\lifequest-backup.archive"
  ```

  **Settings, Download my data** also saves a readable copy, but it cannot be loaded back in.

- **Forgotten password:** in `server/.env` on your computer, set `MONGODB_URI` to the Atlas one for a
  moment, run `npm run reset-password -- you@example.com`, then change it back.
- **Space:** pictures sent in Circle are the largest thing stored. Atlas shows how much is used.
