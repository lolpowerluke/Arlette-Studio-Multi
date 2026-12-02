// Barrel: the only module pages import server functions from.
// One line per endpoint — when the backend ships an endpoint, flip its line to
// the real implementation and delete the mock file (see TASKS.md "Endpoint status").

import { USE_MOCKS } from "./live";

import * as auth from "./auth";
import * as authMock from "./mock/auth";
import * as theme from "./theme";
import * as themeMock from "./mock/theme";
import * as settings from "./settings";
import * as settingsMock from "./mock/settings";
import * as dashboard from "./dashboard";
import * as dashboardMock from "./mock/dashboard";
import * as buggies from "./buggies";
import * as buggiesMock from "./mock/buggies";
import * as needs from "./needs";
import * as needsMock from "./mock/needs";
import * as rentals from "./rentals";
import * as rentalsMock from "./mock/rentals";
import * as volunteers from "./volunteers";
import * as volunteersMock from "./mock/volunteers";

// auth
export const login = USE_MOCKS ? authMock.login : auth.login;
export const logout = USE_MOCKS ? authMock.logout : auth.logout;
export const getMe = USE_MOCKS ? authMock.getMe : auth.getMe;

// theme
export const getTheme = USE_MOCKS ? themeMock.getTheme : theme.getTheme;
export const updateTheme = USE_MOCKS ? themeMock.updateTheme : theme.updateTheme;

// settings
export const getSettings = USE_MOCKS ? settingsMock.getSettings : settings.getSettings;
export const updateSettings = USE_MOCKS ? settingsMock.updateSettings : settings.updateSettings;

// dashboard
export const getDashboard = USE_MOCKS ? dashboardMock.getDashboard : dashboard.getDashboard;

// buggies
export const getBuggies = USE_MOCKS ? buggiesMock.getBuggies : buggies.getBuggies;
export const getBuggy = USE_MOCKS ? buggiesMock.getBuggy : buggies.getBuggy;
export const getRelatedBuggies = USE_MOCKS ? buggiesMock.getRelatedBuggies : buggies.getRelatedBuggies;
export const createBuggy = USE_MOCKS ? buggiesMock.createBuggy : buggies.createBuggy;
export const updateBuggy = USE_MOCKS ? buggiesMock.updateBuggy : buggies.updateBuggy;
export const deleteBuggy = USE_MOCKS ? buggiesMock.deleteBuggy : buggies.deleteBuggy;
export const uploadBuggyImage = USE_MOCKS ? buggiesMock.uploadBuggyImage : buggies.uploadBuggyImage;
export const deleteBuggyImage = USE_MOCKS ? buggiesMock.deleteBuggyImage : buggies.deleteBuggyImage;
// Pure URL builder — no transport, so no mock variant exists.
export const getBuggyPassportUrl = buggies.getBuggyPassportUrl;

// needs + match
export const getNeeds = USE_MOCKS ? needsMock.getNeeds : needs.getNeeds;
export const match = USE_MOCKS ? needsMock.match : needs.match;

// rentals
export const createRental = USE_MOCKS ? rentalsMock.createRental : rentals.createRental;

// volunteers
export const getVolunteers = USE_MOCKS ? volunteersMock.getVolunteers : volunteers.getVolunteers;
export const createVolunteer = USE_MOCKS ? volunteersMock.createVolunteer : volunteers.createVolunteer;
export const updateVolunteer = USE_MOCKS ? volunteersMock.updateVolunteer : volunteers.updateVolunteer;
export const deleteVolunteer = USE_MOCKS ? volunteersMock.deleteVolunteer : volunteers.deleteVolunteer;
