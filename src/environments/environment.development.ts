// Local development (`ng serve`, configuration "development").
export const environment = {
  production: false,
  // false = route guard only logs pages missing from the role menu; true = redirects them to /home.
  enforceMenuAccess: false,
  // apiUrl: 'https://localhost:7036/api', // local API (dotnet run --launch-profile https)
  // apiUrl: 'http://localhost:5169/api', // local API, http profile
   apiUrl: 'https://cgmsc.gov.in/emsapi/api',
};
