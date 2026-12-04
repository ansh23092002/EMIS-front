// Production build (`ng build`, configuration "production").
// Local `ng serve` uses environment.development.ts instead (angular.json fileReplacements).
export const environment = {
  production: true,
  // false = route guard only logs pages missing from the role menu; true = redirects them to /home.
  enforceMenuAccess: false,
  // apiUrl: 'https://cgmsc.gov.in/emsapi/api',
  apiUrl: 'https://localhost:7036/api',  // testing
};
