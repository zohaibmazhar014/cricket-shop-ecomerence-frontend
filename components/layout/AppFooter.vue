<template>
  <footer class="site-footer">
    <div class="site-footer__container">
      <div>
        <NuxtLink to="/" class="site-footer__brand">Cricket Store</NuxtLink>
        <p>Premium cricket gear for players, clubs, and fans.</p>
      </div>

      <div class="site-footer__grid">
        <div>
          <h3>Shop</h3>
          <NuxtLink to="/home">Bats</NuxtLink>
          <NuxtLink to="/home">Balls</NuxtLink>
          <NuxtLink to="/home">Pads</NuxtLink>
        </div>

        <div>
          <h3>Support</h3>
          <NuxtLink to="/login">Account</NuxtLink>
          <a href="mailto:support@cricketstore.test">Contact</a>
          <a href="#sale">Sale</a>
        </div>

        <div>
          <h3>Store</h3>
          <span>Lahore, Pakistan</span>
          <span>Mon - Sat, 10am - 8pm</span>
          <span>+92 300 0000000</span>
        </div>
      </div>
    </div>

    <div class="site-footer__bottom">
      <span>© 2026 Cricket Store. All rights reserved.</span>
    </div>
  </footer>
</template>
