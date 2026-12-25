// Alteria Archive website settings. Everything here is optional:
// leave a value empty and that feature simply stays switched off.
window.ARCHIVE = {
  name: 'Alteria Archive',

  // Contact address shown on the About, Privacy and Terms pages.
  contactEmail: 'support@alteriaarchive.com',

  // Mailing list: the form "action" URL your mailing list service gives you
  // (Buttondown, MailerLite, Kit, or Listmonk later). Empty = "opens soon".
  mailingListAction: '',
  // The name of the email field that service expects (most use "email").
  mailingListField: 'email',

  // Cookie-free visit counter: the script URL and the attributes it needs,
  // copied from the counter's setup page. Empty = no counting at all.
  analyticsScript: '',
  analyticsAttrs: {},

  // The 18+ check when the site opens. Off: the free Archive is fine for everyone,
  // and the 18+ rule applies to booking a live reading (see Terms).
  ageGate: false,

  // Reading sections to leave off the website while they're still being finished (the app keeps them).
  // Remove a name from the list to put that section on the site.
  hideSections: ['crystals'],

  // Google Play link for the Android app. Empty = the "Get the app" note stays hidden.
  playStoreUrl: ''
};
