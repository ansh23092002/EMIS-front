// Production build (`ng build`, configuration "production").
// Local `ng serve` uses environment.development.ts instead (angular.json fileReplacements).
export const environment = {
  production: true,
  // false = route guard only logs pages missing from the role menu; true = redirects them to /home.
  enforceMenuAccess: false,
  // TEMPORARY (2026-12-07): true = hide/skip the after-login OTP (indent finalize, nodal progress,
  // performance certificate) until SMS works on the server. Must match API OtpSms__SkipAfterLoginOtp.
  // Set false to bring OTP back — see documentation/dme-ems-migration/otp-bypass.md
  skipAfterLoginOtp: true,
  // apiUrl: 'https://cgmsc.gov.in/emsapi/api',
  apiUrl: 'https://localhost:7036/api',  // testing
};
