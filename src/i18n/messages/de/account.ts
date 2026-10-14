import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/account.ts). Missing or '' keys fall back to English. */
const account: DeepPartial<Messages['account']> = {
  signIn: {
    meta: {
      // Sign in
      title: '',
      // Sign in to your PDF NOVA account.
      description: '',
    },
    // Sign in
    title: '',
    // Welcome back. Your files stay in your browser either way.
    intro: '',
    // Your email is verified. Sign in to continue.
    verified: '',
    // Your password was changed. Sign in with the new one.
    passwordChanged: '',
    // New to PDF NOVA?
    footer: '',
    // Create an account
    footerLink: '',
  },
  signUp: {
    meta: {
      // Create account
      title: '',
      // Create a free PDF NOVA account.
      description: '',
    },
    // Create account
    title: '',
    // Free, with any email address. Every free tool also works without one.
    intro: '',
    // Already have an account?
    footer: '',
    // Sign in
    footerLink: '',
  },
  forgotPassword: {
    meta: {
      // Reset password
      title: '',
      // Reset the password of your PDF NOVA account.
      description: '',
    },
    // Reset password
    title: '',
    // Enter your email and we will send you a link to choose a new password.
    intro: '',
    // Password reset by email is not available yet on this site, because it cannot send email.
    unavailableIntro: '',
    // If you cannot sign in, you can create a new account with a different email address. The free tools keep working without an account.
    unavailableBody: '',
    // Back to sign in
    backToSignIn: '',
  },
  resetPassword: {
    meta: {
      // Choose a new password
      title: '',
      // Choose a new password for your PDF NOVA account.
      description: '',
    },
    // Choose a new password
    title: '',
    // Pick a password you do not use anywhere else.
    intro: '',
    // This link has expired or was already used.
    linkExpired: '',
    // Password reset by email is not available yet on this site.
    unavailableIntro: '',
    // Request a new link
    requestNewLink: '',
    // Back to sign in
    backToSignIn: '',
  },
  page: {
    meta: {
      // Account
      title: '',
      // Your PDF NOVA account: profile, plan, sign-in methods, sessions and security.
      description: '',
    },
    notConfigured: {
      // Account
      title: '',
      // Accounts are not set up on this site yet. Every free tool works without one, and your files stay in your browser.
      body: '',
      // Browse tools
      browseTools: '',
    },
    // Account
    eyebrow: '',
    // Your account
    heading: '',
    // Manage your profile, sign-in methods and devices. The free tools keep working without signing in.
    intro: '',
    plan: {
      // Plan
      title: '',
      // What your account includes.
      description: '',
      // Current plan
      current: '',
      // Subscription
      subscription: '',
      // No subscription — payments are not enabled yet.
      noSubscription: '',
      // Devices
      devices: '',
      // Up to {count} devices can be signed in at once.
      devicesLimit: '',
      // Compare plans
      compare: '',
    },
    // Not available yet
    notAvailable: '',
    cloudDrives: {
      // Cloud drives
      title: '',
      // Google Drive, Dropbox, OneDrive and SharePoint.
      description: '',
      // Connecting a cloud drive to open and save files is not built yet. Nothing is connected to your account.
      body: '',
    },
    storage: {
      // Storage usage
      title: '',
      // Cloud storage for your documents.
      description: '',
      // PDF NOVA does not store documents for accounts yet, so there is nothing to measure. Your files stay in this browser unless you use a cloud tool, which deletes them shortly after processing.
      body: '',
    },
    billing: {
      // Billing
      title: '',
      // Invoices and payment method.
      description: '',
      // Payments are not enabled yet. You are not being charged and no payment details are stored.
      body: '',
    },
    signOut: {
      // Sign out
      title: '',
      // Ends the session in this browser only.
      body: '',
    },
  },
};

export default account;
