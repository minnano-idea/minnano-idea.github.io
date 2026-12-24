// Set only a real published app URL or an owner-provided public TestFlight invitation.
// Keep the country: without it the link opens the US store, where the app is not available. Japanese: jp, English: au.
window.HITOFUDE_INSTALL = Object.freeze({appStoreURL: 'https://apps.apple.com/' + (document.documentElement.lang === 'en' ? 'au' : 'jp') + '/app/id6831685266?pt=129688056&ct=web_letter&mt=8', testFlightURL: ''});
