import re

# The new navbar HTML structure
new_navbar = '''  <!-- Navigation -->
  <nav class="navbar">
    <div class="container nav-content">
      <div class="logo">
        <a href="index.html">
          <img src="assets/logo.png" alt="E-Bazaar">
        </a>
      </div>
      
      <div class="nav-right">
        <div id="nav-auth">
          <a href="signup.html" class="btn btn-secondary">Sign Up</a>
          <a href="login.html" class="btn btn-primary">Log In</a>
        </div>
        
        <div id="nav-user" style="display: none;">
          <a href="index.html" class="nav-link">Products</a>
          <a href="cart.html" class="nav-link cart-link">
            🛒
            <span class="cart-badge" id="cart-count">0</span>
          </a>
          <a href="orders.html" class="nav-link">Profile</a>
          <button id="logout-btn" class="nav-link logout-link">Logout</button>
        </div>
        <button id="themeToggle" class="theme-toggle">🌙</button>
      </div>
    </div>
  </nav>'''

# Files to update
files = ['cart.html', 'checkout.html', 'orders.html']

for filename in files:
    try:
        with open(filename, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Find and replace the navbar section
        # Pattern to match from <!-- Navigation --> to </nav>
        pattern = r'(\s*<!-- Navigation -->.*?</nav>)'
        
        updated_content = re.sub(pattern, '\n' + new_navbar, content, flags=re.DOTALL)
        
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(updated_content)
        
        print(f"✓ Updated {filename}")
    except Exception as e:
        print(f"✗ Error updating {filename}: {e}")

print("\n✅ Navbar update complete!")
