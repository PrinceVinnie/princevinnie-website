# Portfolio Website with CMS

A modern, responsive portfolio website with an integrated Content Management System (CMS) built with PHP, HTML5, CSS3, and JavaScript.

## Features

- 🎨 Modern, responsive design
- 📱 Mobile-friendly interface
- 🔐 Secure admin panel with authentication
- 📝 Easy content management without editing code
- 🚀 Fast performance with caching and optimization
- 📊 Dynamic content loading from JSON files
- 🎯 SEO-friendly structure
- 🔄 Downloadable CV/Resume feature

## Project Structure

```
princevinnie-website/
├── admin/                  # Admin dashboard
│   ├── index.html         # Admin interface
│   ├── admin-style.css    # Admin styles
│   └── admin-script.js    # Admin functionality
├── cms/                    # CMS backend
│   ├── config.php         # Configuration
│   ├── auth.php           # Authentication
│   └── api.php            # API endpoints
├── data/                   # Content storage
│   ├── content.json       # Portfolio content
│   └── settings.json      # Site settings
├── images/                 # Image assets
├── uploads/                # Uploaded files
├── index.html             # Main portfolio page
├── style.css              # Main styles
├── script.js              # Main JavaScript
├── .htaccess              # Security & optimization
└── README.md              # This file
```

## Installation

### Requirements

- PHP 7.4 or higher
- Apache/Nginx web server
- XAMPP/WAMP/MAMP (for local development)

### Setup Instructions

1. **Clone or download** this repository to your web server directory:
   ```
   c:\xampp\htdocs\princevinnie-website
   ```

2. **Configure your web server** to point to the project directory.

3. **Set proper permissions**:
   - `data/` folder should be writable (755 or 777)
   - `uploads/` folder should be writable (755 or 777)

4. **Access the website**:
   - Portfolio: `http://localhost/princevinnie-website/`
   - Admin Panel: `http://localhost/princevinnie-website/admin/`

## Default Admin Credentials

- **Username**: `admin`
- **Password**: `password`

⚠️ **IMPORTANT**: Change these credentials immediately after first login!

## Changing Admin Password

To change the admin password, you need to generate a new password hash:

1. Create a PHP file (e.g., `generate-password.php`):
   ```php
   <?php
   echo password_hash('your-new-password', PASSWORD_DEFAULT);
   ?>
   ```

2. Run the file in your browser and copy the generated hash.

3. Replace the password hash in `data/settings.json`:
   ```json
   "admin": {
       "username": "admin",
       "password": "YOUR_NEW_HASH_HERE"
   }
   ```

## Content Management

### Managing Content

1. Log in to the admin panel at `/admin/`
2. Navigate through different sections using the sidebar
3. Edit content directly in the forms
4. Click "Save" to update changes

### Content Sections

- **Profile**: Personal information, bio, contact details, social links
- **Skills**: Technical and soft skills with proficiency levels
- **Experience**: Work history and achievements
- **Education**: Academic qualifications
- **Projects**: Portfolio projects with descriptions and links
- **Certifications**: Professional certifications
- **Documents**: CV/Resume and other downloadable files
- **Settings**: Site configuration and theme colors

### Direct Content Editing

You can also edit content directly in the JSON files:

- `data/content.json` - All portfolio content
- `data/settings.json` - Site settings and configuration

## Customization

### Changing Colors

1. Go to Admin Panel → Settings
2. Update Primary and Secondary colors using the color pickers
3. Save changes

Or edit CSS variables in `style.css`:
```css
:root {
    --primary-color: #3498db;
    --secondary-color: #2c3e50;
}
```

### Adding Your CV

1. Place your CV PDF in the root directory
2. Update the path in `data/content.json`:
   ```json
   "documents": [
       {
           "id": 1,
           "name": "My CV",
           "type": "pdf",
           "path": "your-cv-file.pdf",
           "uploadDate": "2025-12-09"
       }
   ]
   ```

### Updating Images

1. Place images in the `images/` folder
2. Update image paths in `data/content.json`
3. Recommended dimensions:
   - Avatar: 500x500px (square)
   - Project images: 800x600px

## Security Best Practices

1. **Change default credentials** immediately
2. **Enable HTTPS** in production (uncomment in `.htaccess`)
3. **Set strong passwords** for admin account
4. **Keep PHP updated** to the latest version
5. **Backup regularly** - especially `data/` folder
6. **Limit login attempts** - already implemented in the CMS
7. **Set proper file permissions**:
   - Files: 644
   - Folders: 755
   - data/ and uploads/: 755 (web server writable)

## Performance Optimization

The website includes several optimizations:

- ✅ GZIP compression
- ✅ Browser caching
- ✅ Minified resources (add minified CSS/JS for production)
- ✅ Lazy loading animations
- ✅ Optimized images (compress before uploading)
- ✅ JSON-based content (fast loading)

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Troubleshooting

### Cannot log in to admin panel
- Check that `data/settings.json` exists and is readable
- Verify credentials (default: admin/password)
- Clear browser cookies and try again

### Changes not saving
- Check `data/` folder permissions (should be writable)
- Look for PHP errors in browser console
- Verify JSON syntax in content files

### Images not displaying
- Check image paths in `content.json`
- Ensure images exist in the specified location
- Verify file permissions

### 404 errors
- Check `.htaccess` configuration
- Verify file paths are correct
- Ensure mod_rewrite is enabled

## Deployment

### For Production:

1. **Update settings**:
   - Change admin password
   - Update contact information
   - Set proper site URL

2. **Enable HTTPS**:
   - Uncomment HTTPS redirect in `.htaccess`
   - Install SSL certificate

3. **Optimize**:
   - Compress images
   - Minify CSS and JavaScript
   - Enable all caching headers

4. **Security**:
   - Disable error display in `cms/config.php`
   - Set secure session cookies
   - Regular backups

5. **Upload to server**:
   - Upload all files via FTP/SFTP
   - Set proper permissions
   - Test all functionality

## Support & Updates

For issues or questions:
- Check the troubleshooting section
- Review PHP error logs
- Verify JSON syntax in data files

## License

This project is created for portfolio purposes. Feel free to use and modify as needed.

## Credits

Built with:
- HTML5, CSS3, JavaScript
- PHP 7.4+
- Font Awesome icons
- Google Fonts

---

**Last Updated**: December 9, 2025
**Version**: 1.0.0
