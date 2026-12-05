# Deploying the website to cPanel

The website is plain files (HTML, CSS, JavaScript). The server needs only Apache. GitHub builds the site and copies it to the server, so you never install Node on the server.

**Every push to the `main` branch publishes the site.**

## 1. One-time setup

### 1.0 Put the project on GitHub first, before adding any secrets

Make sure the project, including `.github/workflows/deploy.yml`, is on the `main` branch on GitHub. The run this starts **fails** with "Secret ... is not set". That is expected and changes nothing.

Do this before step 1.6: once the secrets exist, a push publishes the site immediately, without a dry run.

### 1.1 Check the domain and SSL

1. In GoDaddy, point the domain to HostyCare (use the nameservers or IP address from HostyCare's welcome email).
2. In cPanel, open **SSL/TLS Status** and run **AutoSSL**. Wait until the domain shows a valid certificate.
   Do not deploy before this: the site forces HTTPS and will show a security error without a certificate.

### 1.2 Check the server

In cPanel, open **Terminal** and run:

```bash
which rsync
echo $HOME/public_html
```

- The first command must print a path. If it prints nothing, ask HostyCare to enable `rsync`.
- Note what the second command prints, for example `/home/abc123/public_html`. This is your `DEPLOY_PATH`.

If there is no **Terminal**, ask HostyCare to enable SSH access.

### 1.3 Back up the current site

In **File Manager**, turn on **Settings → Show Hidden Files**, select everything in `public_html`, choose **Compress**, and download the zip.

The deploy **replaces** `public_html/.htaccess` and `index.html`. If the current `.htaccess` has lines you need (cPanel sometimes adds some), add them to `deploy/.htaccess` in the project first.

If `public_html` has an `index.php` or old site files, remove them after the backup.

### 1.4 Make a deploy key (on your own Windows computer)

Open **PowerShell** and run:

```powershell
ssh-keygen -t ed25519 -C github-deploy -f "$HOME\rsit_deploy_key"
```

When asked for a passphrase, press **Enter** twice (GitHub cannot type one). This makes two files in your user folder:

- `rsit_deploy_key` is the **private** key. Never share it, email it or add it to the project.
- `rsit_deploy_key.pub` is the **public** key.

### 1.5 Add the public key in cPanel

1. cPanel → **SSH Access** → **Manage SSH Keys** → **Import Key**.
2. Name it `github_deploy`. Paste the contents of `rsit_deploy_key.pub` into the **public key** box. Leave the private key box empty. Click **Import**.
3. Go back to the key list. Next to `github_deploy`, click **Manage** → **Authorize**. Without this step the key does not work.

### 1.6 Add the secrets in GitHub

In the GitHub repository: **Settings** → **Secrets and variables** → **Actions** → **Secrets** tab → **New repository secret**. Add these five:

| Name | Value |
|---|---|
| `SSH_HOST` | Server hostname or IP (from the HostyCare welcome email) |
| `SSH_USER` | Your cPanel username |
| `SSH_PRIVATE_KEY` | The whole contents of `rsit_deploy_key`, including the `BEGIN` and `END` lines |
| `SSH_PORT` | The SSH port from HostyCare (often not 22) |
| `DEPLOY_PATH` | The path from step 1.2, ending in `public_html` |

Then open the **Variables** tab → **New repository variable**:

| Name | Value |
|---|---|
| `VITE_PORTAL_URL` | The client portal address, for example `https://app.yourdomain.com` |

If you skip this variable, the **Client Login** button opens the site's own "coming soon" page.

After saving the secrets, delete the private key file from your computer, or store it somewhere safe.

### 1.7 The client portal subdomain

When you create the `app.` subdomain for the portal, set its **Document Root** to a folder **outside** `public_html` (for example `/home/abc123/portal/public`), so website deploys can never touch it.

## 2. First deploy

1. Finish all of section 1.
2. GitHub → **Actions** → **Deploy to cPanel** → **Run workflow**. Leave **Dry run** ticked.
3. Open the run, then the **Upload over SSH** step. It lists the files that *would* be copied. Nothing changes on the server.
4. If it is green, run it again with **Dry run unticked**.
5. Check the site:
   - The home page opens at `https://yourdomain.com`.
   - `http://yourdomain.com` jumps to `https://`.
   - `https://yourdomain.com/about` opens directly, and still works after refreshing.
   - `https://yourdomain.com/.htaccess` shows **403 Forbidden**.
   - `https://yourdomain.com/assets/missing.js` shows **404 Not Found**.
   - `https://yourdomain.com/sitemap.xml` shows your domain, not `%SITE_URL%`.
   - **Client Login** opens the portal address, or the "coming soon" page if none is set.

After this, every push to `main` deploys automatically.

## 3. Rollback (undo a bad deploy)

**Quickest:** GitHub → **Actions** → open the last run that was good → **Re-run all jobs**. It rebuilds and uploads that older version. GitHub allows this for about 30 days. Pick a run that was a real deploy: re-running a dry run changes nothing.

**Then undo the bad change in the code**, or the next push publishes it again. With the latest `main` branch checked out:

```powershell
git revert HEAD
```

```powershell
git push origin HEAD:main
```

**If GitHub is unavailable:** in cPanel File Manager, upload your backup zip from step 1.3 into `public_html` and **Extract** it.

## 4. Changing settings

| What | Where |
|---|---|
| Portal address | GitHub variable `VITE_PORTAL_URL`, then run the workflow with Dry run unticked |
| Domain in `sitemap.xml` and `robots.txt` | `SITE_URL` at the top of `vite.config.js` |
| Domain elsewhere | It is also written directly in `index.html`, the files in `src/pages/`, the footer email, and the contact page email and website text |

## 5. Contact form

The contact form needs nothing on the server. It opens the visitor's own email app with the message filled in. Visitors without an email app set up cannot send it; they can still use the phone and WhatsApp links.

## 6. If something goes wrong

| Problem | Likely cause |
|---|---|
| `Permission denied (publickey)` | The key was not **Authorized** (step 1.5), or `SSH_USER` or `SSH_PRIVATE_KEY` is wrong |
| `Connection refused` or timeout | Wrong `SSH_PORT` or `SSH_HOST`, or the host blocks GitHub's servers (ask HostyCare) |
| `rsync: command not found` | `rsync` is not enabled on the server (step 1.2) |
| Security warning or redirect loop | SSL is not active (step 1.1), or a proxy such as Cloudflare is set to "Flexible" SSL |
| Error 500 | A line in `.htaccess` is not allowed by the host. Check cPanel → **Errors** |
