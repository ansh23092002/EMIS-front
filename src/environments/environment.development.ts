// Local development (`ng serve`, configuration "development").
export const environment = {
  production: false,
  // false = route guard only logs pages missing from the role menu; true = redirects them to /home.
  enforceMenuAccess: false,
  // TEMPORARY (2026-12-07): true = hide/skip the after-login OTP (indent finalize, nodal progress,
  // performance certificate) until SMS works on the server. Must match API OtpSms__SkipAfterLoginOtp.
  // Set false to bring OTP back — see documentation/dme-ems-migration/otp-bypass.md
  skipAfterLoginOtp: true,
  // apiUrl: 'https://localhost:7036/api', // local API (dotnet run --launch-profile https)
  // apiUrl: 'http://localhost:5169/api', // local API, http profile
   apiUrl: 'https://cgmsc.gov.in/emsapi/api',
};
