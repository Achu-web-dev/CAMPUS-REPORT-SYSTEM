**Deployment Checklist & Docker Quick Start**

- **Build Docker image**

```bash
# from project root
docker build -t campus-report:latest .
```

- **Run locally with Docker**

```bash
docker run --rm -p 3000:3000 --env-file .env -v $(pwd)/data.sqlite:/app/data.sqlite campus-report:latest
```

- **Using nginx as reverse proxy**

1. Copy `deploy/nginx.conf` to your server (e.g., `/etc/nginx/sites-available/campus-report`) and update `server_name`.
2. Enable the site and restart nginx:

```bash
sudo ln -s /etc/nginx/sites-available/campus-report /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl restart nginx
```

- **Environment variables**

Copy `.env.example` to `.env` and set `SESSION_SECRET`, SMTP if used, and `NODE_ENV=production`.

- **Notes**

- Ensure `PORT` matches the Docker exposed port (default `3000`).
- If hosting under a subpath (e.g. `example.com/campus/`), adjust the nginx config and change asset links in HTML to relative (already applied).
