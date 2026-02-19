const { createApp } = Vue;

const STORAGE_KEY = 'camaligan_user';
const REGISTERED_KEY = 'camaligan_registered';

const App = {
  data() {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    const currentUser = saved ? JSON.parse(saved) : null;
    let registered = [];
    try {
      const stored = localStorage.getItem(REGISTERED_KEY);
      if (stored) registered = JSON.parse(stored);
    } catch (_) {}
    return {
      currentUser,
      authModalOpen: false,
      authMode: 'login',
      authAccountType: 'member',
      loginForm: { email: '', password: '', otp: '' },
      registerForm: {
        fullname: '',
        email: '',
        password: '',
        confirmPassword: '',
        dateOfBirth: '',
        address: '',
        role: '',
        authKey: '',
      },
      authError: '',
      loadingMessage: null,
      registeredUsers: registered,
      roles: ['Municipal Mayor', 'Municipal Administrator', 'Municipal Treasurer', 'Municipal Secretary', 'Staff'],
      menuOpen: false,
      profileBarOpen: false,
      qrModalOpen: false,
      otpSuccessModalOpen: false,
      qrSetupKey: '03-B56',
      otpInput: '',
      currentView: 'landing',
      rptView: 'assign',
      rptReportTab: 'AFIR',
      rptSettingsTab: 'appearance',
      rptFeesSectionIndex: 0,
      collectorView: 'generate',
      serviceMessage: '',
      navLinks: [
        { label: 'Home', href: '#/', route: true },
        { label: 'About', href: '#about', route: false },
        { label: 'Services', href: '#services', route: false, dropdown: true },
        { label: 'News', href: '#news', route: false },
        { label: 'Contact Us', href: '#contact', route: false },
      ],
      servicesDropdownOpen: false,
      services: [
        { icon: '🏠', title: 'Real Property Tax', description: 'Manage and pay your real property tax obligations.', action: 'Proceed →' },
        { icon: '🧾', title: 'General Receipt', description: 'Generate and view general receipts for transactions.', action: 'Proceed →' },
        { icon: '🧮', title: 'BIR Form', description: 'Access and fill out BIR forms and documents.', action: 'Proceed →' },
        { icon: '👤', title: 'CTC / Cedula', description: 'Request Community Tax Certificate or Cedula.', action: 'Proceed →' },
        { icon: '🏢', title: 'Business Licensing Permit', description: 'Apply for and manage business permits.', action: 'Proceed →' },
        { icon: '📋', title: 'Other Services', description: 'Access additional municipal services.', action: 'Proceed →' },
      ],
      news: [
        { title: 'Community Program Launch', date: 'Feb 10, 2025', excerpt: 'New initiatives for local development.' },
        { title: 'Infrastructure Update', date: 'Feb 5, 2025', excerpt: 'Road and facility improvements underway.' },
        { title: 'Health Services Schedule', date: 'Jan 28, 2025', excerpt: 'Updated schedule for health center services.' },
      ],
    };
  },
  methods: {
    toggleMenu() {
      this.menuOpen = !this.menuOpen;
    },
    closeMenu() {
      this.menuOpen = false;
      this.servicesDropdownOpen = false;
    },
    openLogin() {
      this.authMode = 'login';
      this.authError = '';
      this.authAccountType = 'member';
      this.loginForm = { email: '', password: '', otp: '' };
      this.authModalOpen = true;
    },
    openRegister() {
      this.authMode = 'register';
      this.authError = '';
      this.authAccountType = 'member';
      this.registerForm = {
        fullname: '',
        email: '',
        password: '',
        confirmPassword: '',
        dateOfBirth: '',
        address: '',
        role: '',
        authKey: '',
      };
      this.authModalOpen = true;
    },
    closeAuthModal() {
      this.authModalOpen = false;
      this.authError = '';
    },
    switchAuthMode() {
      this.authError = '';
      this.authMode = this.authMode === 'login' ? 'register' : 'login';
    },
    async login() {
      this.authError = '';
      const { email, password, otp } = this.loginForm;
      if (!email.trim() || !password) {
        this.authError = 'Please enter email and password.';
        return;
      }
      if (this.authAccountType === 'elevated' && !otp.trim()) {
        this.authError = 'Please enter your OTP.';
        return;
      }
      
      this.loadingMessage = 'Logging in...';

      try {
        await new Promise(resolve => setTimeout(resolve, 1500));

        const user = this.registeredUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
        if (!user || user.password !== password) {
          this.authError = 'Invalid email or password.';
          this.loadingMessage = null;
          return;
        }
        if (this.authAccountType === 'elevated' && !user.role) {
          this.authError = 'No elevated account found for this email.';
          this.loadingMessage = null;
          return;
        }
        this.currentUser = { name: user.fullname || user.name, email: user.email, role: user.role };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.currentUser));
        } catch (_) {}
        this.closeAuthModal();
      } catch (error) {
        this.authError = 'An error occurred during login. Please try again.';
      } finally {
        this.loadingMessage = null;
      }
    },
    register() {
      this.authError = '';
      const f = this.registerForm;
      if (!f.fullname.trim()) {
        this.authError = 'Please enter your full name.';
        return;
      }
      if (!f.email.trim()) {
        this.authError = 'Please enter your email.';
        return;
      }
      if (!f.password || f.password.length < 6) {
        this.authError = 'Password must be at least 6 characters.';
        return;
      }
      if (f.password !== f.confirmPassword) {
        this.authError = 'Passwords do not match.';
        return;
      }
      if (this.authAccountType === 'elevated') {
        if (!f.role) {
          this.authError = 'Please select a role.';
          return;
        }
        if (!f.authKey.trim()) {
          this.authError = 'Please enter the authentication key.';
          return;
        }
      }
      const exists = this.registeredUsers.some((u) => u.email.toLowerCase() === f.email.trim().toLowerCase());
      if (exists) {
        this.authError = 'An account with this email already exists.';
        return;
      }
      const newUser = {
        fullname: f.fullname.trim(),
        name: f.fullname.trim(),
        email: f.email.trim().toLowerCase(),
        password: f.password,
        dateOfBirth: f.dateOfBirth || null,
        address: f.address || null,
        role: this.authAccountType === 'elevated' ? f.role : null,
      };
      this.registeredUsers.push(newUser);
      try {
        localStorage.setItem(REGISTERED_KEY, JSON.stringify(this.registeredUsers));
      } catch (_) {}
      this.currentUser = { name: newUser.fullname, email: newUser.email, role: newUser.role };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.currentUser));
      } catch (_) {}
      this.closeAuthModal();
    },
    async logout() {
      this.loadingMessage = 'Logging out...';
      this.closeMenu();
      this.profileBarOpen = false;
      try {
        await new Promise(resolve => setTimeout(resolve, 1200));
        this.currentUser = null;
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (_) {}
      } finally {
        this.loadingMessage = null;
      }
    },
    toggleProfileBar() {
      this.profileBarOpen = !this.profileBarOpen;
    },
    closeProfileBar() {
      this.profileBarOpen = false;
    },
    openQRSetup() {
      this.qrModalOpen = true;
      this.otpInput = '';
    },
    closeQRModal() {
      this.qrModalOpen = false;
      this.otpInput = '';
    },
    checkOTP() {
      // Simple OTP validation - in production, this would verify against a server
      if (this.otpInput.trim().length >= 4) {
        this.qrModalOpen = false;
        this.otpSuccessModalOpen = true;
      } else {
        this.authError = 'Please enter a valid OTP.';
      }
    },
    closeOTPSuccessModal() {
      this.otpSuccessModalOpen = false;
      this.otpInput = '';
    },
    proceedAfterOTP() {
      this.closeOTPSuccessModal();
      this.profileBarOpen = false;
    },
    onServiceClick(item) {
      if (!this.currentUser) {
        this.openLogin();
        return;
      }
      this.handleServiceClick(item);
    },
    handleServiceClick(item) {
      if (item.title === 'Real Property Tax') {
        this.currentView = 'rpt';
        this.rptView = 'assign';
        this.pushRoute();
      } else if (item.title === 'General Receipt') {
        this.currentView = 'collector';
        this.collectorView = 'generate';
        this.pushRoute();
      } else {
        this.serviceMessage = item.title + ' is coming soon.';
        setTimeout(() => { this.serviceMessage = ''; }, 3000);
      }
    },
    setRptView(view) {
      this.rptView = view;
      this.pushRoute();
    },
    setRptReportTab(tab) {
      this.rptReportTab = tab;
      this.pushRoute();
    },
    setRptSettingsTab(tab) {
      this.rptSettingsTab = tab;
      this.pushRoute();
    },
    exitRpt() {
      this.currentView = 'landing';
      this.rptView = 'assign';
      this.rptReportTab = 'AFIR';
      this.pushRoute();
    },
    setCollectorView(view) {
      this.collectorView = view;
      this.pushRoute();
    },
    exitCollector() {
      this.currentView = 'landing';
      this.collectorView = 'generate';
      this.pushRoute();
    },
    getRouteFromHash() {
      const h = (window.location.hash || '#/').replace(/^#/, '');
      if (!h || h === '/') return { view: 'landing' };
      if (h.startsWith('/') === false) return { view: 'landing' };
      const parts = h.split('/').filter(Boolean);
      if (parts[0] === 'rpt') {
        const r = { view: 'rpt', rptView: 'assign', rptReportTab: 'AFIR', rptSettingsTab: 'appearance' };
        if (parts[1] === 'assign') r.rptView = 'assign';
        else if (parts[1] === 'reports') {
          r.rptView = 'reports';
          if (['AFIR','CRAAF','RAAF','ICR','LOR','MyReports'].includes(parts[2])) r.rptReportTab = parts[2] === 'MyReports' ? 'My Reports' : parts[2];
        } else if (parts[1] === 'users') r.rptView = 'users';
        else if (parts[1] === 'authKeys') r.rptView = 'authKeys';
        else if (parts[1] === 'settings') {
          r.rptView = 'settings';
          if (parts[2] === 'fees') r.rptSettingsTab = 'fees';
          else if (parts[2] === 'url') r.rptSettingsTab = 'url';
          else if (parts[2] === 'appearance') r.rptSettingsTab = 'appearance';
        }
        return r;
      }
      if (parts[0] === 'collector') {
        const r = { view: 'collector', collectorView: 'generate' };
        if (['generate','business','modules','issue'].includes(parts[1])) r.collectorView = parts[1];
        return r;
      }
      return { view: 'landing' };
    },
    applyRoute(route) {
      this.currentView = route.view || 'landing';
      if (route.rptView) this.rptView = route.rptView;
      if (route.rptReportTab) this.rptReportTab = route.rptReportTab;
      if (route.rptSettingsTab) this.rptSettingsTab = route.rptSettingsTab;
      if (route.collectorView) this.collectorView = route.collectorView;
    },
    pushRoute() {
      let hash = '#/';
      if (this.currentView === 'rpt') {
        hash = '#/rpt/' + this.rptView;
        if (this.rptView === 'reports') hash += '/' + (this.rptReportTab === 'My Reports' ? 'MyReports' : this.rptReportTab);
        else if (this.rptView === 'settings') hash += '/' + this.rptSettingsTab;
      } else if (this.currentView === 'collector') {
        hash = '#/collector';
        if (this.collectorView !== 'generate') hash += '/' + this.collectorView;
      }
      if (window.location.hash !== hash) window.location.hash = hash;
    },
    handleNavClick(e, link) {
      e.preventDefault();
      this.closeMenu();
      if (link.route) {
        this.currentView = 'landing';
        window.location.hash = link.href === '#/' ? '#home' : link.href;
      } else {
        this.currentView = 'landing';
        window.location.hash = link.href;
      }
      this.scheduleScrollToSection();
    },
    toggleServicesDropdown() {
      this.servicesDropdownOpen = !this.servicesDropdownOpen;
    },
    onServicesNavClick(e) {
      e.preventDefault();
      if (this.currentView === 'landing') {
        this.closeMenu();
        window.location.hash = '#services';
        this.scheduleScrollToSection();
        this.servicesDropdownOpen = !this.servicesDropdownOpen;
      } else {
        this.menuOpen = false;
        this.servicesDropdownOpen = !this.servicesDropdownOpen;
      }
    },
    onServiceNavClick(service) {
      this.servicesDropdownOpen = false;
      this.closeMenu();
      if (this.currentUser && (service.title === 'Real Property Tax' || service.title === 'General Receipt')) {
        this.handleServiceClick(service);
      } else {
        this.currentView = 'landing';
        window.location.hash = '#services';
        this.scheduleScrollToSection();
      }
    },
    scrollToSectionFromHash() {
      if (this.currentView !== 'landing') return;
      const hash = (window.location.hash || '').replace(/^#/, '');
      const sectionId = hash === '' || hash === '/' ? 'home' : hash.startsWith('/') ? null : hash;
      if (!sectionId) return;
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    scheduleScrollToSection() {
      this.$nextTick(() => {
        this.scrollToSectionFromHash();
        setTimeout(() => this.scrollToSectionFromHash(), 150);
      });
    },
  },
  mounted() {
    const self = this;
    const sync = () => {
      self.applyRoute(self.getRouteFromHash());
      self.scheduleScrollToSection();
    };
    sync();
    window.addEventListener('hashchange', sync);
  },
  template: `
    <div class="layout">
      <header class="header header--tax-system" :class="{ 'header--open': menuOpen }">
        <div class="header__inner">
          <div class="header__brand">
            <div class="header__logo">
              <img src="frontend/assets/camaligan.png" alt="Camaligan" class="header__logo-img" />
            </div>
            <div class="header__text">
              <div class="header__municipality">MUNICIPALITY OF CAMALIGAN, CAMARINES SUR</div>
              <div class="header__system">Tax Revenue Assessment & Collection System</div>
            </div>
          </div>
          <nav class="nav" :class="{ 'nav--open': menuOpen }">
            <ul class="nav__list">
              <li v-for="link in navLinks" :key="link.label" class="nav__item" :class="{ 'nav__item--dropdown': link.dropdown }">
                <template v-if="link.dropdown">
                  <button type="button" class="nav__link nav__link--dropdown" :class="{ 'nav__link--open': servicesDropdownOpen }" @click="onServicesNavClick" aria-haspopup="true" :aria-expanded="servicesDropdownOpen">
                    {{ link.label }} <span class="nav__dropdown-arrow" aria-hidden="true">▼</span>
                  </button>
                  <ul v-show="servicesDropdownOpen" class="nav__dropdown-menu">
                    <li v-for="service in services" :key="service.title">
                      <button type="button" class="nav__dropdown-item" @click="onServiceNavClick(service)">{{ service.title }}</button>
                    </li>
                  </ul>
                </template>
                <a v-else :href="link.href" class="nav__link" @click="handleNavClick($event, link)">{{ link.label }}</a>
              </li>
              <li v-if="!currentUser" class="nav__item nav__item--auth">
                <button type="button" class="nav__btn" @click="openLogin">Login</button>
                <button type="button" class="nav__btn nav__btn--primary" @click="openRegister">Register</button>
              </li>
            </ul>
          </nav>
          <button v-if="currentUser" type="button" class="header__user-btn" @click="toggleProfileBar" aria-label="Toggle profile">
            <span class="header__user-name">{{ currentUser.name }}</span>
            <div class="header__user-icon">👤</div>
          </button>
          <button v-else type="button" class="nav-toggle" aria-label="Toggle menu" @click="toggleMenu">
            <span class="nav-toggle__bar"></span>
            <span class="nav-toggle__bar"></span>
            <span class="nav-toggle__bar"></span>
          </button>
        </div>
      </header>

      <!-- Profile Bar -->
      <div v-if="currentUser && profileBarOpen" class="profile-bar" @click.self="closeProfileBar">
        <div class="profile-bar__content">
          <div class="profile-bar__header">
            <h3 class="profile-bar__title">Profile</h3>
            <button type="button" class="profile-bar__close" @click="closeProfileBar" aria-label="Close">&times;</button>
          </div>
          <div class="profile-bar__info">
            <div class="profile-bar__name">{{ currentUser.name }}</div>
            <div class="profile-bar__email">{{ currentUser.email }}</div>
            <div v-if="currentUser.role" class="profile-bar__role">{{ currentUser.role }}</div>
          </div>
          <div class="profile-bar__actions">
            <button v-if="!currentUser.role" type="button" class="profile-bar__btn" @click="openQRSetup">Setup Elevated Account</button>
            <button type="button" class="profile-bar__btn profile-bar__btn--secondary" @click="logout">Logout</button>
          </div>
        </div>
      </div>

      <!-- Auth modal -->
      <div v-if="authModalOpen" class="modal-overlay" @click.self="closeAuthModal">
        <div class="modal auth-modal">
          <div class="auth-modal__header">
            <div class="auth-modal__brand-wrap">
              <span class="auth-modal__brand">Municipality of Camaligan, Camarines Sur</span>
              <span class="auth-modal__system">Tax Revenue Assessment &amp; Collection System</span>
            </div>
            <button type="button" class="modal__close" aria-label="Close" @click="closeAuthModal" aria-hidden="true">&times;</button>
          </div>
          <div class="auth-modal__tabs">
            <button
              type="button"
              class="auth-modal__tab"
              :class="{ 'auth-modal__tab--active': authMode === 'login' }"
              @click="authMode = 'login'; authError = ''"
            >
              Sign in
            </button>
            <button
              type="button"
              class="auth-modal__tab"
              :class="{ 'auth-modal__tab--active': authMode === 'register' }"
              @click="authMode = 'register'; authError = ''"
            >
              Create account
            </button>
          </div>
          <div class="auth-modal__type-tabs">
            <button
              type="button"
              class="auth-modal__type-tab"
              :class="{ 'auth-modal__type-tab--active': authAccountType === 'member' }"
              @click="authAccountType = 'member'; authError = ''"
            >
              Member
            </button>
            <button
              type="button"
              class="auth-modal__type-tab"
              :class="{ 'auth-modal__type-tab--active': authAccountType === 'elevated' }"
              @click="authAccountType = 'elevated'; authError = ''"
            >
              Elevated Account
            </button>
          </div>
          <div class="auth-modal__body">
            <template v-if="authMode === 'login'">
              <p class="auth-modal__subtitle">Welcome back. Login to your account below.</p>
              <form class="auth-form" @submit.prevent="login">
                <div class="auth-form__field">
                  <label class="auth-form__label">Email</label>
                  <input
                    v-model="loginForm.email"
                    type="email"
                    class="auth-form__input"
                    placeholder="name@example.com"
                    required
                    autocomplete="email"
                  />
                </div>
                <div class="auth-form__field">
                  <label class="auth-form__label">Password</label>
                  <input
                    v-model="loginForm.password"
                    type="password"
                    class="auth-form__input"
                    placeholder="Enter your password"
                    required
                    autocomplete="current-password"
                  />
                </div>
                <div v-if="authAccountType === 'elevated'" class="auth-form__field">
                  <label class="auth-form__label">OTP</label>
                  <input
                    v-model="loginForm.otp"
                    type="text"
                    class="auth-form__input"
                    placeholder="One-time password"
                    autocomplete="one-time-code"
                  />
                </div>
                <p class="auth-form__forgot">
                  <a href="#" class="auth-form__link" @click.prevent>Forgot Password?</a>
                </p>
                <p v-if="authError" class="auth-form__error">{{ authError }}</p>
                <button type="submit" class="auth-form__submit" :disabled="!!loadingMessage">
                  <span v-if="loadingMessage === 'Logging in...'">Logging in...</span>
                  <span v-else>Login</span>
                </button>
                <div class="auth-form__divider"></div>
                <p class="auth-form__switch" v-if="authAccountType === 'member'">
                  Don't have an account?
                  <button type="button" class="auth-form__link" @click="switchAuthMode">Sign up</button>
                </p>
              </form>
            </template>
            <template v-else>
              <p class="auth-modal__subtitle">
                Sign Up. Enter your details below to create your account and get started.
              </p>
              <form class="auth-form" @submit.prevent="register">
                <div class="auth-form__row">
                  <div class="auth-form__col">
                    <div class="auth-form__field">
                      <label class="auth-form__label">Fullname</label>
                      <input
                        v-model="registerForm.fullname"
                        type="text"
                        class="auth-form__input"
                        placeholder="Juan Dela Cruz"
                        required
                        autocomplete="name"
                      />
                    </div>
                    <div class="auth-form__field">
                      <label class="auth-form__label">Date of Birth</label>
                      <input
                        v-model="registerForm.dateOfBirth"
                        type="date"
                        class="auth-form__input"
                        autocomplete="bday"
                      />
                    </div>
                    <div class="auth-form__field">
                      <label class="auth-form__label">Password</label>
                      <input
                        v-model="registerForm.password"
                        type="password"
                        class="auth-form__input"
                        placeholder="At least 6 characters"
                        required
                        minlength="6"
                        autocomplete="new-password"
                      />
                    </div>
                    <div v-if="authAccountType === 'elevated'" class="auth-form__field">
                      <label class="auth-form__label">Authentication Key</label>
                      <input
                        v-model="registerForm.authKey"
                        type="password"
                        class="auth-form__input"
                        placeholder="Enter authentication key"
                        autocomplete="off"
                      />
                    </div>
                  </div>
                  <div class="auth-form__col">
                    <div class="auth-form__field">
                      <label class="auth-form__label">Email</label>
                      <input
                        v-model="registerForm.email"
                        type="email"
                        class="auth-form__input"
                        placeholder="name@example.com"
                        required
                        autocomplete="email"
                      />
                    </div>
                    <div class="auth-form__field" v-if="authAccountType === 'member'">
                      <label class="auth-form__label">Address</label>
                      <input
                        v-model="registerForm.address"
                        type="text"
                        class="auth-form__input"
                        placeholder="Your address"
                        autocomplete="street-address"
                      />
                    </div>
                    <div class="auth-form__field" v-if="authAccountType === 'elevated'">
                      <label class="auth-form__label">Select Role</label>
                      <select v-model="registerForm.role" class="auth-form__input" required>
                        <option value="">Choose role</option>
                        <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
                      </select>
                    </div>
                    <div class="auth-form__field">
                      <label class="auth-form__label">Confirm Password</label>
                      <input
                        v-model="registerForm.confirmPassword"
                        type="password"
                        class="auth-form__input"
                        placeholder="Confirm your password"
                        required
                        autocomplete="new-password"
                      />
                    </div>
                  </div>
                </div>
                <p v-if="authError" class="auth-form__error">{{ authError }}</p>
                <button type="submit" class="auth-form__submit">Submit</button>
                <div class="auth-form__divider"></div>
                <p class="auth-form__switch" v-if="authAccountType === 'member'">
                  Already have an account?
                  <button type="button" class="auth-form__link" @click="switchAuthMode">Login</button>
                </p>
              </form>
            </template>
          </div>
        </div>
      </div>

      <main>
        <Transition name="page" mode="out-in">
          <div v-if="currentView === 'landing'" key="landing" class="page-view">
          <section id="home" class="hero">
            <div class="hero__content hero__content--overlay">
              <h1 class="hero__title">Welcome to Camaligan</h1>
              <p class="hero__subtitle">
                Your gateway to local government services and community information.
              </p>
              <div class="hero__actions hero__actions--overlay">
                <a href="#services" class="btn btn--primary">Explore Services</a>
                <a href="#contact" class="btn btn--secondary">Contact Us</a>
              </div>
            </div>
          </section>

          <section id="about" class="section section--about">
            <div class="container">
              <h2 class="section__title">About Our Municipality</h2>
              <p class="section__lead">
                Camaligan is committed to transparent governance and quality public service. We work to
                improve the lives of our constituents through accessible programs and responsive
                leadership.
              </p>
            </div>
          </section>

          <section id="services" class="section section--services section--tax-services">
            <div class="container">
            <h1 class="section__title">Services</h1>
              <p v-if="serviceMessage" class="service-message">{{ serviceMessage }}</p>
              <div v-if="currentUser" class="services-grid services-grid--tax">
                <article
                  v-for="(item, i) in services"
                  :key="i"
                  class="service-card service-card--tax service-card--clickable"
                  role="button"
                  tabindex="0"
                  @click="handleServiceClick(item)"
                  @keydown.enter.prevent="handleServiceClick(item)"
                  @keydown.space.prevent="handleServiceClick(item)"
                >
                  <div class="service-card__icon service-card__icon--tax">
                    <span class="service-card__icon-inner">{{ item.icon }}</span>
                  </div>
                  <h3 class="service-card__title service-card__title--tax">{{ item.title }}</h3>
                  <p class="service-card__text">{{ item.description }}</p>
                </article>
              </div>
              <div v-else class="services-grid">
                <article
                  v-for="(item, i) in services"
                  :key="i"
                  class="service-card service-card--clickable"
                  role="button"
                  tabindex="0"
                  @click="onServiceClick(item)"
                  @keydown.enter.prevent="onServiceClick(item)"
                  @keydown.space.prevent="onServiceClick(item)"
                >
                  <div class="service-card__icon">
                    <span class="service-card__icon-inner">{{ item.icon }}</span>
                  </div>
                  <h3 class="service-card__title">{{ item.title }}</h3>
                  <p class="service-card__text">{{ item.description }}</p>
                  <span class="service-card__hint">Sign in to use this service</span>
                </article>
              </div>
            </div>
          </section>

          <section id="news" class="section section--news">
            <div class="container">
              <h2 class="section__title">News & Updates</h2>
              <ul class="news-list">
                <li v-for="(item, i) in news" :key="i" class="news-item">
                  <h3 class="news-item__title">{{ item.title }}</h3>
                  <time class="news-item__date">{{ item.date }}</time>
                  <p class="news-item__excerpt">{{ item.excerpt }}</p>
                </li>
              </ul>
            </div>
          </section>

          <section id="contact" class="section section--contact">
            <div class="container">
              <h2 class="section__title">Contact Us</h2>
              <div class="contact-grid">
                <div class="contact-block">
                  <strong>Address</strong>
                  <p>Municipal Hall, Camaligan, Camarines Sur</p>
                </div>
                <div class="contact-block">
                  <strong>Phone</strong>
                  <p>(054) 123-4567</p>
                </div>
                <div class="contact-block">
                  <strong>Email</strong>
                  <p>info@camaligan.gov.ph</p>
                </div>
              </div>
            </div>
          </section>
          </div>

          <section v-else-if="currentView === 'rpt'" key="rpt" class="rpt-shell page-view">
          <div class="rpt-topbar">RPT [as AFO] - {{ rptView === 'reports' ? rptReportTab : rptView === 'settings' && rptSettingsTab === 'fees' ? 'Fees and Charges' : rptView === 'assign' ? 'Assign Accountable Forms' : rptView === 'users' ? 'Manage Users' : rptView === 'authKeys' ? 'Manage Auth Keys' : 'Settings' }}</div>
          <div class="rpt-layout">
            <aside class="rpt-sidebar">
              <div class="rpt-user">
                <div class="rpt-user-avatar">
                  <img src="frontend/assets/camaligan.png" alt="" class="rpt-user-avatar-img" />
                </div>
                <div class="rpt-user-text">
                  <div class="rpt-user-name">{{ currentUser?.name || "User's Name" }}</div>
                  <div class="rpt-user-role">{{ currentUser?.role || "User's Role" }}</div>
                </div>
              </div>
              <nav class="rpt-nav">
                <button
                  type="button"
                  class="rpt-nav-item"
                  :class="{ 'rpt-nav-item--active': rptView === 'assign' }"
                  @click="setRptView('assign')"
                >
                  Assign Accountable Forms
                </button>
                <button
                  type="button"
                  class="rpt-nav-item"
                  :class="{ 'rpt-nav-item--active': rptView === 'reports' }"
                  @click="setRptView('reports')"
                >
                  View Inventory Reports
                </button>
                <button
                  type="button"
                  class="rpt-nav-item"
                  :class="{ 'rpt-nav-item--active': rptView === 'users' }"
                  @click="setRptView('users')"
                >
                  Manage Users
                </button>
                <button
                  type="button"
                  class="rpt-nav-item"
                  :class="{ 'rpt-nav-item--active': rptView === 'authKeys' }"
                  @click="setRptView('authKeys')"
                >
                  Manage Auth Keys
                </button>
              </nav>
              <button
                type="button"
                class="rpt-settings"
                :class="{ 'rpt-settings--active': rptView === 'settings' }"
                @click="setRptView('settings')"
              >
                Settings
              </button>
            </aside>

            <div class="rpt-main">
              <header class="rpt-main-header">
                <button type="button" class="rpt-back" @click="exitRpt">← Back</button>
                <h2 class="rpt-main-title">
                  <span v-if="rptView === 'assign'">Assign Accountable Forms</span>
                  <span v-else-if="rptView === 'reports'">Inventory Reports of Accountable Forms</span>
                  <span v-else-if="rptView === 'users'">Manage Users</span>
                  <span v-else-if="rptView === 'authKeys'">Manage Auth Keys</span>
                  <span v-else>Settings</span>
                </h2>
              </header>
              <div class="rpt-main-body">
                <div v-if="rptView === 'assign'" class="rpt-card">
                  <p class="rpt-assign-note">Remaining unused receipts of every accountable persons</p>
                  <form class="rpt-form">
                    <div class="rpt-form-row">
                      <div class="rpt-form-field">
                        <label class="rpt-label">Serial No (Min)</label>
                        <input type="text" class="rpt-input" />
                      </div>
                      <div class="rpt-form-field">
                        <label class="rpt-label">Serial No (Max)</label>
                        <input type="text" class="rpt-input" />
                      </div>
                    </div>
                    <div class="rpt-form-field">
                      <label class="rpt-label">Form Type</label>
                      <select class="rpt-input">
                        <option value="">Select form type</option>
                      </select>
                    </div>
                    <div class="rpt-form-field">
                      <label class="rpt-label">Role <span class="rpt-label-note">(Collector Role is Default)</span></label>
                      <input type="text" class="rpt-input" placeholder="Collector" />
                    </div>
                    <div class="rpt-form-field">
                      <label class="rpt-label">Collector's Name <span class="rpt-label-note">(Dropdown list of collectors)</span></label>
                      <select class="rpt-input">
                        <option value="">Select collector</option>
                      </select>
                    </div>
                    <div class="rpt-form-actions">
                      <button type="button" class="rpt-primary-btn">Assign</button>
                    </div>
                  </form>
                </div>

                <div v-else-if="rptView === 'reports'" class="rpt-card rpt-card--report">
                  <div class="rpt-report-breadcrumbs">
                    <button type="button" class="rpt-breadcrumb-back" aria-label="Back">&lt;</button>
                    <span class="rpt-breadcrumb-path">Inventory Reports of Accountable Forms / {{ rptReportTab }}</span>
                  </div>
                  <div class="rpt-report-tabs">
                    <button
                      v-for="tab in ['AFIR','CRAAF','RAAF','ICR','LOR','My Reports']"
                      :key="tab"
                      type="button"
                      class="rpt-report-tab"
                      :class="{ 'rpt-report-tab--active': rptReportTab === tab }"
                      @click="setRptReportTab(tab)"
                    >
                      {{ tab }}
                    </button>
                  </div>

                  <div v-if="rptReportTab === 'AFIR'" class="rpt-report-content">
                    <div class="rpt-report-official">
                      <div class="rpt-report-official-line">REPUBLIC OF THE PHILIPPINES</div>
                      <div class="rpt-report-official-line">PROVINCE OF CAMARINES SUR</div>
                      <div class="rpt-report-official-line">MUNICIPALITY OF CAMALIGAN</div>
                      <div class="rpt-report-official-line rpt-report-official-line--office">OFFICE OF THE MUNICIPAL TREASURER</div>
                      <div class="rpt-report-official-line rpt-report-official-line--main">INVENTORY REPORT OF ACCOUNTABLE FORMS</div>
                      <div class="rpt-report-official-line">FOR THE MONTH OF (mm, yyyy)</div>
                    </div>
                    <div class="rpt-report-header">
                      <label class="rpt-label">Date (mm/yyyy)</label>
                      <input type="month" class="rpt-input rpt-report-date-input" />
                    </div>
                    <div class="rpt-report-table-wrap">
                      <table class="rpt-table rpt-table--afir">
                        <thead>
                          <tr class="rpt-table__row--blue">
                            <th>TREASURER NAME (Name of Officer)</th>
                            <th>MUNICIPAL TREASURER (Official Designation)</th>
                            <th>MUNICIPALITY OF CAMALIGAN (Province/City)</th>
                          </tr>
                          <tr>
                            <th>Kind of AF</th>
                            <th>Cost/Stub</th>
                            <th colspan="3">Balance Last Report</th>
                            <th colspan="3">Received Since</th>
                            <th colspan="3">Issued Since</th>
                            <th colspan="3">Balance On Hand</th>
                          </tr>
                          <tr class="rpt-table__subhead">
                            <th></th><th></th>
                            <th>Qty</th><th>Inclusive Serial No.</th><th>Total Cost</th>
                            <th>Qty</th><th>Inclusive Serial No.</th><th>Total Cost</th>
                            <th>Qty</th><th>Inclusive Serial No.</th><th>Total Cost</th>
                            <th>Qty</th><th>Inclusive Serial No.</th><th>Total Cost</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr><td colspan="15" class="rpt-table__empty"></td></tr>
                          <tr><td colspan="15" class="rpt-table__empty"></td></tr>
                          <tr><td colspan="15" class="rpt-table__empty"></td></tr>
                        </tbody>
                      </table>
                      <div class="rpt-report-summary">
                        <span>Cash Book</span> <strong></strong>
                        <span>Gain For Sold AF</span> <strong></strong>
                        <span>Total Cost of Accountable Form Issued</span> <strong></strong>
                      </div>
                      <p class="rpt-report-certify">PREPARED BY: _______________________ &nbsp; I HEREBY CERTIFY that the above Report of Accountable Forms is true and correct.</p>
                    </div>
                  </div>

                  <div v-else-if="rptReportTab === 'CRAAF'" class="rpt-report-content">
                    <div class="rpt-report-official">
                      <div class="rpt-report-official-line">REPUBLIC OF THE PHILIPPINES</div>
                      <div class="rpt-report-official-line">PROVINCE OF CAMARINES SUR</div>
                      <div class="rpt-report-official-line">MUNICIPALITY OF CAMALIGAN</div>
                      <div class="rpt-report-official-line rpt-report-official-line--office">OFFICE OF THE MUNICIPAL TREASURER</div>
                      <div class="rpt-report-official-line rpt-report-official-line--main">CONSOLIDATED REPORT OF ACCOUNTABILITY FOR ACCOUNTABLE FORMS</div>
                      <div class="rpt-report-official-line">FOR THE MONTH OF (mm, yyyy)</div>
                    </div>
                    <div class="rpt-report-meta">
                      <label class="rpt-label">Date (mm, yyyy)</label>
                      <input type="month" class="rpt-input" />
                      <span>Accountable Officer:</span>
                      <span>Designation:</span>
                      <span>Date Printed:</span>
                    </div>
                    <div class="rpt-report-table-wrap">
                      <table class="rpt-table">
                        <thead>
                          <tr class="rpt-table__row--blue">
                            <th>Collector Name</th>
                            <th>Name of Format Serial No.</th>
                            <th colspan="3">Beginning Balance Inclusive Serial No.</th>
                            <th colspan="3">Received Inclusive Serial No.</th>
                            <th colspan="3">Issued Inclusive Serial No.</th>
                            <th colspan="3">Ending Balance Inclusive Serial No.</th>
                            <th>REMARKS</th>
                          </tr>
                          <tr class="rpt-table__subhead">
                            <th></th><th></th>
                            <th>Qty</th><th>From</th><th>To</th>
                            <th>Qty</th><th>From</th><th>To</th>
                            <th>Qty</th><th>From</th><th>To</th>
                            <th>Qty</th><th>From</th><th>To</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr><td colspan="17" class="rpt-table__empty"></td></tr>
                          <tr><td colspan="17" class="rpt-table__empty"></td></tr>
                          <tr><td colspan="17" class="rpt-table__empty"></td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div v-else-if="rptReportTab === 'RAAF'" class="rpt-report-content">
                    <div class="rpt-report-official">
                      <div class="rpt-report-official-line">REPUBLIC OF THE PHILIPPINES</div>
                      <div class="rpt-report-official-line">PROVINCE OF CAMARINES SUR</div>
                      <div class="rpt-report-official-line">MUNICIPALITY OF CAMALIGAN</div>
                      <div class="rpt-report-official-line rpt-report-official-line--office">OFFICE OF THE MUNICIPAL TREASURER</div>
                      <div class="rpt-report-official-line rpt-report-official-line--main">REPORT OF ACCOUNTABILITY FOR ACCOUNTABLE FORMS</div>
                      <div class="rpt-report-official-line">FOR THE MONTH OF (mm, yyyy)</div>
                    </div>
                    <div class="rpt-report-meta">
                      <label class="rpt-label">Date (mm, yyyy)</label>
                      <input type="month" class="rpt-input" />
                      <span>Accountable Officer:</span>
                      <span>Designation:</span>
                    </div>
                    <div class="rpt-report-table-wrap">
                      <table class="rpt-table">
                        <thead>
                          <tr class="rpt-table__row--blue">
                            <th>Name of Forms &amp; No.</th>
                            <th colspan="3">Beginning Balance Inclusive Serial No.</th>
                            <th colspan="3">Received Since Inclusive Serial No.</th>
                            <th colspan="3">Issued Inclusive Serial No.</th>
                            <th colspan="3">Ending Balance Inclusive Serial No.</th>
                          </tr>
                          <tr class="rpt-table__subhead">
                            <th></th>
                            <th>Qty</th><th>From</th><th>To</th>
                            <th>Qty</th><th>From</th><th>To</th>
                            <th>Qty</th><th>From</th><th>To</th>
                            <th>Qty</th><th>From</th><th>To</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr><td colspan="13" class="rpt-table__empty"></td></tr>
                          <tr><td colspan="13" class="rpt-table__empty"></td></tr>
                          <tr><td colspan="13" class="rpt-table__empty"></td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div v-else-if="rptReportTab === 'ICR'" class="rpt-report-content">
                    <div class="rpt-report-banner">A. REPORT OF COLLECTION AND DEPOSITS</div>
                    <div class="rpt-report-official">
                      <div class="rpt-report-official-line rpt-report-official-line--main">REPORT OF COLLECTION AND DEPOSITS</div>
                      <div class="rpt-report-official-line">CAMALIGAN, CAMARINES SUR</div>
                    </div>
                    <div class="rpt-report-meta rpt-report-meta--inline">
                      <span>Name:</span>
                      <span>LGU</span>
                      <span>No.</span>
                      <span>Designation:</span>
                      <label class="rpt-label">Date (mm/dd/yyyy)</label>
                      <input type="date" class="rpt-input" />
                    </div>
                    <div class="rpt-report-table-wrap">
                      <p class="rpt-table-caption">A. COLLECTION</p>
                      <table class="rpt-table">
                        <thead>
                          <tr class="rpt-table__row--blue">
                            <th>Official receipt/Ticket Serial No.</th>
                            <th>Payor</th>
                            <th>Particulars</th>
                            <th>Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr><td></td><td></td><td></td><td></td></tr>
                          <tr><td></td><td></td><td></td><td></td></tr>
                          <tr><td></td><td></td><td></td><td></td></tr>
                          <tr class="rpt-table__total"><td colspan="3">SUB-TOTAL</td><td></td></tr>
                          <tr class="rpt-table__total rpt-table__total--red"><td colspan="3">TOTAL</td><td></td></tr>
                        </tbody>
                      </table>
                      <p class="rpt-table-caption">B. REMITTANCES/DEPOSITS</p>
                      <table class="rpt-table">
                        <thead>
                          <tr class="rpt-table__row--blue">
                            <th>Accountable Officer/Bank</th>
                            <th>Reference</th>
                            <th>Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr><td></td><td></td><td></td></tr>
                          <tr><td></td><td></td><td></td></tr>
                          <tr><td></td><td></td><td></td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div v-else-if="rptReportTab === 'LOR'" class="rpt-report-content">
                    <div class="rpt-report-header">
                      <div class="rpt-report-title">
                        LIST OF REPORTS
                      </div>
                    </div>
                    <div class="rpt-report-table-placeholder">
                      LOR layout placeholder
                    </div>
                  </div>

                  <div v-else class="rpt-report-content">
                    <div class="rpt-report-header">
                      <div class="rpt-report-title">MY REPORTS</div>
                    </div>
                    <div class="rpt-myreports-row">
                      <label class="rpt-label">Report Type</label>
                      <input type="text" class="rpt-input" placeholder="Select report type" />
                      <button type="button" class="rpt-primary-btn">View</button>
                    </div>
                    <div class="rpt-report-table-placeholder">
                      Report display area
                    </div>
                  </div>
                </div>

                <div v-else-if="rptView === 'users'" class="rpt-card">
                  <div class="rpt-users-header">
                    <div class="rpt-users-total">
                      <div class="rpt-users-total-label">Total users</div>
                      <div class="rpt-users-total-value">0</div>
                    </div>
                    <div class="rpt-users-search">
                      <input class="rpt-input" placeholder="Search" />
                    </div>
                  </div>
                  <div class="rpt-report-table-wrap">
                    <table class="rpt-table">
                      <thead>
                        <tr class="rpt-table__row--blue">
                          <th>Name</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Date Registered</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td colspan="4" class="rpt-table__empty"></td></tr>
                        <tr><td colspan="4" class="rpt-table__empty"></td></tr>
                        <tr><td colspan="4" class="rpt-table__empty"></td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div v-else-if="rptView === 'authKeys'" class="rpt-card">
                  <div class="rpt-users-header">
                    <div class="rpt-users-total">
                      <div class="rpt-users-total-label">Total keys</div>
                      <div class="rpt-users-total-value">0</div>
                    </div>
                    <div class="rpt-users-actions">
                      <button type="button" class="rpt-primary-btn">Generate Key</button>
                    </div>
                    <div class="rpt-users-search">
                      <input class="rpt-input" placeholder="Search" />
                    </div>
                  </div>
                  <div class="rpt-report-table-wrap">
                    <table class="rpt-table">
                      <thead>
                        <tr class="rpt-table__row--blue">
                          <th>User Role</th>
                          <th>Key</th>
                          <th>Email</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td colspan="5" class="rpt-table__empty"></td></tr>
                        <tr><td colspan="5" class="rpt-table__empty"></td></tr>
                        <tr><td colspan="5" class="rpt-table__empty"></td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div v-else class="rpt-card">
                  <div class="rpt-settings-nav">
                    <button
                      type="button"
                      class="rpt-settings-nav-btn"
                      :class="{ 'rpt-settings-nav-btn--active': rptSettingsTab === 'appearance' }"
                      @click="setRptSettingsTab('appearance')"
                    >
                      Appearance
                    </button>
                    <button
                      type="button"
                      class="rpt-settings-nav-btn"
                      :class="{ 'rpt-settings-nav-btn--active': rptSettingsTab === 'url' }"
                      @click="setRptSettingsTab('url')"
                    >
                      URL
                    </button>
                    <button
                      type="button"
                      class="rpt-settings-nav-btn"
                      :class="{ 'rpt-settings-nav-btn--active': rptSettingsTab === 'fees' }"
                      @click="setRptSettingsTab('fees')"
                    >
                      Fees &amp; Charges
                    </button>
                  </div>

                  <div v-if="rptSettingsTab === 'appearance'" class="rpt-report-table-placeholder">
                    Appearance settings placeholder
                  </div>

                  <div v-else-if="rptSettingsTab === 'url'" class="rpt-report-table-placeholder">
                    URL settings placeholder
                  </div>

                  <div v-else class="rpt-fees">
                    <header class="rpt-fees-header">
                      <div class="rpt-fees-title-group">
                        <h3 class="rpt-fees-title">Fees and Charges</h3>
                        <p class="rpt-fees-subtitle">
                          New fees and charges based on approved municipal ordinances and latest schedules.
                        </p>
                      </div>
                      <div class="rpt-fees-meta">
                        <div class="rpt-fees-meta-line">AS PER: 2022-004 SERIES OF 2022</div>
                        <div class="rpt-fees-meta-line">Date effectivity: mm, dd, yyyy</div>
                      </div>
                    </header>

                    <section class="rpt-fees-section">
                      <h4 class="rpt-fees-section-title">A. Permit to make repair on</h4>
                      <div class="rpt-fees-grid">
                        <div class="rpt-form-field">
                          <label class="rpt-label">Memorandum Order No.</label>
                          <input class="rpt-input" placeholder="MO No." />
                        </div>
                        <div class="rpt-form-field">
                          <label class="rpt-label">Gross Sales (per MO)</label>
                          <input class="rpt-input" placeholder="0.00" />
                        </div>
                      </div>
                    </section>

                    <section class="rpt-fees-section">
                      <h4 class="rpt-fees-section-title">B. Permit for every embalmed cadaver</h4>
                      <div class="rpt-fees-grid">
                        <div class="rpt-form-field">
                          <label class="rpt-label">Rate</label>
                          <input class="rpt-input" placeholder="0.00" />
                        </div>
                      </div>
                    </section>

                    <section class="rpt-fees-section">
                      <h4 class="rpt-fees-section-title">C. Annual lease per lot for five (5) years</h4>
                      <div class="rpt-fees-grid">
                        <div class="rpt-form-field">
                          <label class="rpt-label">Standard grave</label>
                          <input class="rpt-input" placeholder="0.00" />
                        </div>
                        <div class="rpt-form-field">
                          <label class="rpt-label">Apartment type</label>
                          <input class="rpt-input" placeholder="0.00" />
                        </div>
                      </div>
                    </section>

                    <footer class="rpt-fees-footer">
                      <button type="button" class="rpt-secondary-btn">Back</button>
                      <button type="button" class="rpt-secondary-btn">Next</button>
                      <button type="button" class="rpt-primary-btn">Save</button>
                    </footer>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

          <section v-else-if="currentView === 'collector'" key="collector" class="collector-shell page-view">
          <div class="collector-layout">
            <aside class="collector-sidebar">
              <div class="collector-user">
                <div class="collector-user-avatar">🏛️</div>
                <div class="collector-user-text">
                  <div class="collector-user-name">{{ currentUser?.name || "User's Name" }}</div>
                  <div class="collector-user-role">{{ currentUser?.role || "Collector" }}</div>
                </div>
              </div>
              <nav class="collector-nav">
                <button
                  type="button"
                  class="collector-nav-item"
                  :class="{ 'collector-nav-item--active': collectorView === 'generate' }"
                  @click="setCollectorView('generate')"
                >
                  Generate Form
                </button>
                <button
                  type="button"
                  class="collector-nav-item"
                  :class="{ 'collector-nav-item--active': collectorView === 'business' }"
                  @click="setCollectorView('business')"
                >
                  Business Permit &amp; Licensing
                </button>
                <button
                  type="button"
                  class="collector-nav-item"
                  :class="{ 'collector-nav-item--active': collectorView === 'modules' }"
                  @click="setCollectorView('modules')"
                >
                  Other Modules &amp; Features
                </button>
                <button
                  type="button"
                  class="collector-nav-item"
                  :class="{ 'collector-nav-item--active': collectorView === 'issue' }"
                  @click="setCollectorView('issue')"
                >
                  Issue Cash Receipt
                </button>
              </nav>
              <button type="button" class="collector-settings">Settings</button>
            </aside>

            <div class="collector-main">
              <header class="collector-main-header">
                <button type="button" class="collector-back" @click="exitCollector">← Back</button>
                <h2 class="collector-main-title">
                  <span v-if="collectorView === 'generate'">Generate Form</span>
                  <span v-else-if="collectorView === 'issue'">Cash Receipt (Initial)</span>
                  <span v-else>Collector Module</span>
                </h2>
              </header>

              <div class="collector-main-body">
                <div v-if="collectorView === 'generate'" class="collector-card">
                  <div class="collector-generate-header">
                    <h3 class="collector-generate-title">*Accrualable</h3>
                  </div>
                  <ul class="collector-form-list">
                    <li class="collector-form-row">
                      <div class="collector-form-info">
                        <div class="collector-form-icon">📄</div>
                        <div class="collector-form-name">Form 51-C Official Receipt</div>
                      </div>
                      <div class="collector-form-actions">
                        <button type="button" class="collector-secondary-btn">View</button>
                        <button type="button" class="collector-primary-btn">Generate</button>
                      </div>
                    </li>
                    <li class="collector-form-row">
                      <div class="collector-form-info">
                        <div class="collector-form-icon">📄</div>
                        <div class="collector-form-name">
                          Form 52 Certificate of Record of Transfer of Large Cattle
                        </div>
                      </div>
                      <div class="collector-form-actions">
                        <button type="button" class="collector-secondary-btn">View</button>
                        <button type="button" class="collector-primary-btn">Generate</button>
                      </div>
                    </li>
                    <li class="collector-form-row">
                      <div class="collector-form-info">
                        <div class="collector-form-icon">📄</div>
                        <div class="collector-form-name">
                          Form 53 Certificate of Ownership of Large Cattle
                        </div>
                      </div>
                      <div class="collector-form-actions">
                        <button type="button" class="collector-secondary-btn">View</button>
                        <button type="button" class="collector-primary-btn">Generate</button>
                      </div>
                    </li>
                    <li class="collector-form-row">
                      <div class="collector-form-info">
                        <div class="collector-form-icon">📄</div>
                        <div class="collector-form-name">Form 54 Marriage License</div>
                      </div>
                      <div class="collector-form-actions">
                        <button type="button" class="collector-secondary-btn">View</button>
                        <button type="button" class="collector-primary-btn">Generate</button>
                      </div>
                    </li>
                    <li class="collector-form-row">
                      <div class="collector-form-info">
                        <div class="collector-form-icon">📄</div>
                        <div class="collector-form-name">Form 55-C Cash Tickets ₱ 1.00 (denomination)</div>
                      </div>
                      <div class="collector-form-actions">
                        <button type="button" class="collector-secondary-btn">View</button>
                        <button type="button" class="collector-primary-btn">Generate</button>
                      </div>
                    </li>
                    <li class="collector-form-row">
                      <div class="collector-form-info">
                        <div class="collector-form-icon">📄</div>
                        <div class="collector-form-name">Form 55-D Cash Tickets ₱ 2.00 (denomination)</div>
                      </div>
                      <div class="collector-form-actions">
                        <button type="button" class="collector-secondary-btn">View</button>
                        <button type="button" class="collector-primary-btn">Generate</button>
                      </div>
                    </li>
                  </ul>
                </div>

                <div v-else-if="collectorView === 'issue'" class="collector-card">
                  <header class="collector-issue-header">
                    <nav class="collector-breadcrumbs">
                      <span>Issue Cash Receipt</span>
                      <span>/</span>
                      <span>Cash Receipt Initial</span>
                    </nav>
                  </header>
                  <form class="collector-issue-form">
                    <div class="rpt-form-field">
                      <label class="rpt-label">Mode</label>
                      <select class="rpt-input">
                        <option value="">Select mode</option>
                      </select>
                    </div>
                    <div class="rpt-form-field">
                      <label class="rpt-label">AF Type</label>
                      <select class="rpt-input">
                        <option value="">Select AF type</option>
                      </select>
                    </div>
                    <div class="rpt-form-field">
                      <label class="rpt-label">Collection Type</label>
                      <select class="rpt-input">
                        <option value="">Select collection type</option>
                      </select>
                    </div>
                    <div class="collector-issue-actions">
                      <button type="button" class="collector-primary-btn">Next</button>
                    </div>
                  </form>
                </div>

                <div v-else class="collector-card">
                  <div class="rpt-report-table-placeholder">
                    Collector module placeholder ({{ collectorView }})
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        </Transition>
      </main>

      <!-- QR Code Setup Modal -->
      <div v-if="qrModalOpen" class="modal-overlay" @click.self="closeQRModal">
        <div class="modal qr-modal">
          <button type="button" class="modal__close" aria-label="Close" @click="closeQRModal">
            &times;
          </button>
          <div class="qr-modal__content">
            <h2 class="qr-modal__title">QR Code</h2>
            <div class="qr-modal__qr">
              <div class="qr-code">
                <!-- Decorative QR representation -->
                <svg
                  width="200"
                  height="200"
                  viewBox="0 0 200 200"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect width="200" height="200" fill="white" />
                  <rect x="10" y="10" width="30" height="30" fill="black" />
                  <rect x="50" y="10" width="10" height="10" fill="black" />
                  <rect x="70" y="10" width="10" height="10" fill="black" />
                  <rect x="90" y="10" width="10" height="10" fill="black" />
                  <rect x="110" y="10" width="10" height="10" fill="black" />
                  <rect x="130" y="10" width="10" height="10" fill="black" />
                  <rect x="150" y="10" width="30" height="30" fill="black" />
                  <rect x="10" y="50" width="10" height="10" fill="black" />
                  <rect x="30" y="50" width="10" height="10" fill="black" />
                  <rect x="50" y="50" width="10" height="10" fill="black" />
                  <rect x="70" y="50" width="10" height="10" fill="black" />
                  <rect x="90" y="50" width="10" height="10" fill="black" />
                  <rect x="110" y="50" width="10" height="10" fill="black" />
                  <rect x="130" y="50" width="10" height="10" fill="black" />
                  <rect x="150" y="50" width="10" height="10" fill="black" />
                  <rect x="170" y="50" width="10" height="10" fill="black" />
                  <rect x="10" y="70" width="10" height="10" fill="black" />
                  <rect x="30" y="70" width="10" height="10" fill="black" />
                  <rect x="50" y="70" width="10" height="10" fill="black" />
                  <rect x="70" y="70" width="10" height="10" fill="black" />
                  <rect x="90" y="70" width="10" height="10" fill="black" />
                  <rect x="110" y="70" width="10" height="10" fill="black" />
                  <rect x="130" y="70" width="10" height="10" fill="black" />
                  <rect x="150" y="70" width="10" height="10" fill="black" />
                  <rect x="170" y="70" width="10" height="10" fill="black" />
                  <rect x="10" y="90" width="10" height="10" fill="black" />
                  <rect x="30" y="90" width="10" height="10" fill="black" />
                  <rect x="50" y="90" width="10" height="10" fill="black" />
                  <rect x="70" y="90" width="10" height="10" fill="black" />
                  <rect x="90" y="90" width="10" height="10" fill="black" />
                  <rect x="110" y="90" width="10" height="10" fill="black" />
                  <rect x="130" y="90" width="10" height="10" fill="black" />
                  <rect x="150" y="90" width="10" height="10" fill="black" />
                  <rect x="170" y="90" width="10" height="10" fill="black" />
                  <rect x="10" y="110" width="10" height="10" fill="black" />
                  <rect x="30" y="110" width="10" height="10" fill="black" />
                  <rect x="50" y="110" width="10" height="10" fill="black" />
                  <rect x="70" y="110" width="10" height="10" fill="black" />
                  <rect x="90" y="110" width="10" height="10" fill="black" />
                  <rect x="110" y="110" width="10" height="10" fill="black" />
                  <rect x="130" y="110" width="10" height="10" fill="black" />
                  <rect x="150" y="110" width="10" height="10" fill="black" />
                  <rect x="170" y="110" width="10" height="10" fill="black" />
                  <rect x="10" y="130" width="10" height="10" fill="black" />
                  <rect x="30" y="130" width="10" height="10" fill="black" />
                  <rect x="50" y="130" width="10" height="10" fill="black" />
                  <rect x="70" y="130" width="10" height="10" fill="black" />
                  <rect x="90" y="130" width="10" height="10" fill="black" />
                  <rect x="110" y="130" width="10" height="10" fill="black" />
                  <rect x="130" y="130" width="10" height="10" fill="black" />
                  <rect x="150" y="130" width="10" height="10" fill="black" />
                  <rect x="170" y="130" width="10" height="10" fill="black" />
                  <rect x="10" y="150" width="10" height="10" fill="black" />
                  <rect x="30" y="150" width="10" height="10" fill="black" />
                  <rect x="50" y="150" width="10" height="10" fill="black" />
                  <rect x="70" y="150" width="10" height="10" fill="black" />
                  <rect x="90" y="150" width="10" height="10" fill="black" />
                  <rect x="110" y="150" width="10" height="10" fill="black" />
                  <rect x="130" y="150" width="10" height="10" fill="black" />
                  <rect x="150" y="150" width="10" height="10" fill="black" />
                  <rect x="170" y="150" width="10" height="10" fill="black" />
                  <rect x="10" y="170" width="30" height="30" fill="black" />
                  <rect x="50" y="170" width="10" height="10" fill="black" />
                  <rect x="70" y="170" width="10" height="10" fill="black" />
                  <rect x="90" y="170" width="10" height="10" fill="black" />
                  <rect x="110" y="170" width="10" height="10" fill="black" />
                  <rect x="130" y="170" width="10" height="10" fill="black" />
                  <rect x="150" y="170" width="30" height="30" fill="black" />
                </svg>
              </div>
            </div>
            <div class="qr-modal__setup-key">Setup key: {{ qrSetupKey }}</div>
            <p class="qr-modal__instruction">Enter your OTP to proceed</p>
            <input v-model="otpInput" type="text" class="qr-modal__input" placeholder="Enter OTP" />
            <p v-if="authError" class="auth-form__error">{{ authError }}</p>
            <button type="button" class="qr-modal__btn" @click="checkOTP">Check OTP</button>
          </div>
        </div>
      </div>

      <!-- OTP Success Modal -->
      <div v-if="otpSuccessModalOpen" class="modal-overlay" @click.self="closeOTPSuccessModal">
        <div class="modal otp-success-modal">
          <button
            type="button"
            class="modal__close"
            aria-label="Close"
            @click="closeOTPSuccessModal"
          >
            &times;
          </button>
          <div class="otp-success-modal__content">
            <div class="otp-success-modal__icon">
              <svg
                width="80"
                height="80"
                viewBox="0 0 80 80"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="40" cy="40" r="40" fill="#10b981" />
                <path
                  d="M25 40 L35 50 L55 30"
                  stroke="white"
                  stroke-width="4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <h2 class="otp-success-modal__title">OTP is Matched!</h2>
            <p class="otp-success-modal__text">matches.new.info</p>
            <button type="button" class="otp-success-modal__btn" @click="proceedAfterOTP">
              Proceed
            </button>
          </div>
        </div>
      </div>

      <!-- Loading Overlay: circle centered in the middle of the page -->
      <div v-if="loadingMessage" class="loading-overlay">
        <svg class="loading-circle" viewBox="0 0 50 50" aria-hidden="true">
          <defs>
            <linearGradient id="loading-circle-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#1a5f4a" stop-opacity="1"/>
              <stop offset="40%" stop-color="#2d7a62" stop-opacity="0.8"/>
              <stop offset="70%" stop-color="rgba(45,122,98,0.35)"/>
              <stop offset="100%" stop-color="rgba(26,95,74,0)"/>
            </linearGradient>
          </defs>
          <circle class="loading-circle__ring" cx="25" cy="25" r="22" fill="none" stroke="url(#loading-circle-gradient)" stroke-width="4" stroke-linecap="round" stroke-dasharray="35 110"/>
        </svg>
      </div>

      <footer class="footer footer--tax-system">
        <div class="container footer__inner">
          <p class="footer__copy">
            &copy; {{ new Date().getFullYear() }} Municipality of Camaligan. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  `,
};

createApp(App).mount('#app');

