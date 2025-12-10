# Portfolio Website - Quick Start Guide

## 🚀 Get Started in 5 Minutes!

### Step 1: Verify Installation
✓ All files are in: `c:\xampp\htdocs\princevinnie-website`

### Step 2: Start Apache
1. Open XAMPP Control Panel
2. Click "Start" next to Apache
3. Wait for the green status indicator

### Step 3: Access Your Sites

**Portfolio Website:**
```
http://localhost/princevinnie-website/
```

**Admin Panel:**
```
http://localhost/princevinnie-website/admin/
```

**Setup Guide:**
```
http://localhost/princevinnie-website/SETUP.html
```

**CV Data Entry Tool:**
```
http://localhost/princevinnie-website/cv-data-entry.html
```

### Step 4: Login to Admin
- Username: `admin`
- Password: `password`

⚠️ **Change this immediately!**

### Step 5: Add Your Content

#### Option A: Use the CV Data Entry Tool (Easiest)
1. Open: `http://localhost/princevinnie-website/cv-data-entry.html`
2. Fill in your information from your CV
3. Click "Generate JSON"
4. Click "Copy JSON"
5. Open `data/content.json` in a text editor
6. Replace all content with the copied JSON
7. Save and refresh your website

#### Option B: Use Admin Panel
1. Go to Admin Panel
2. Navigate through sections (Profile, Skills, Experience, etc.)
3. Fill in forms
4. Click "Save" for each section

## 📋 Essential Files to Update

### 1. Your Profile
- **File**: Admin Panel → Profile OR `data/content.json`
- Update: Name, title, email, phone, bio, social links

### 2. Your CV
- **File**: Already configured! (`VINCENT ANARI NYAMBASORA CV.pdf`)
- Path is set in `data/content.json` → documents section

### 3. Your Photo
- **Add**: Your photo to `images/` folder (e.g., `avatar.jpg`)
- **Update**: Admin Panel → Profile → Avatar URL: `images/avatar.jpg`

### 4. Theme Colors
- **Where**: Admin Panel → Settings
- Update primary and secondary colors

## 🎯 File Structure

```
princevinnie-website/
├── 📁 admin/              # Admin dashboard
├── 📁 cms/                # Backend API
├── 📁 data/               # Content (JSON files)
│   ├── content.json       # ← Edit your content here
│   └── settings.json      # ← Site settings
├── 📁 images/             # ← Add your images here
├── 📄 index.html          # Main portfolio page
├── 📄 SETUP.html          # Full setup instructions
└── 📄 cv-data-entry.html  # Quick data entry tool
```

## ⚡ Quick Actions

### Change Admin Password
```php
<?php
// Create generate-password.php with this:
echo password_hash('YourNewPassword', PASSWORD_DEFAULT);
?>
```
1. Run in browser
2. Copy the hash
3. Update `data/settings.json` → admin → password
4. Delete generate-password.php

### Add a Skill
Edit `data/content.json`:
```json
{
  "category": "Technical Skills",
  "items": [
    {"name": "JavaScript", "level": 90},
    {"name": "PHP", "level": 85}
  ]
}
```

### Add Experience
Use Admin Panel → Experience → Add Experience
OR edit `data/content.json` → experience array

## 🆘 Troubleshooting

**Can't access website?**
→ Make sure Apache is running in XAMPP

**Can't login?**
→ Use: admin / password (default)

**Changes not saving?**
→ Check that `data/` folder is writable

**Images not showing?**
→ Verify paths in `data/content.json`

## 📞 Next Steps

1. ✓ Fill in your content using CV Data Entry tool
2. ✓ Add your profile picture
3. ✓ Test the website on mobile (resize browser)
4. ✓ Change admin password
5. ✓ Customize theme colors
6. ✓ Add your projects and certifications

## 🎉 That's It!

You now have a fully functional portfolio website with CMS!

For detailed documentation, see: `README.md`
For full setup guide, open: `SETUP.html`

---

**Need Help?**
- Check `SETUP.html` for detailed instructions
- Review `README.md` for full documentation
- Verify file paths in `data/content.json`
