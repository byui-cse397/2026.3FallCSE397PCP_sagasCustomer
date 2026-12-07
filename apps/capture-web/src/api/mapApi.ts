/**
 * The one place that decides where the story map's data comes from.
 *
 * Historically dummy data was the default before capture-api's map endpoints existed.
 * Now that capture-api serves live map and site data directly, mock client support
 * has been removed and `mapApi` always uses `createHttpClient()`.
 *
 * Components import `mapApi` and never know the transport details.
 */
import type { MapApi } from "./types";
import { createHttpClient } from "./httpClient";

// Creates the one data client the whole app uses against capture-api.
export const mapApi: MapApi = createHttpClient();
