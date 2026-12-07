import express from "express";

import { guestsRouter } from "./users-guests";

/**
 * --------------- *
 *  Users Router 
 * --------------- *
 * 
 * All API routes in this file are prefixed with "/users".
 *      That also applies to the routers linked under this one.
 * As of Current the only users that exist are guest users.
 *      If that was to change all routes and functions usuable across all user types will
 *      have a home here in this file.
 */

///////////////////////////
//  HTTP Routers         //
///////////////////////////

const usersRouter = express.Router();
usersRouter.use("/guests", guestsRouter);

////////////////////////////
//  HTTP GET Requests     //
////////////////////////////

/**
 * This is to make sure this router is working. 
 *      No params or req body required. 
 */
usersRouter.get("/health", (_req, res) => {
  res.json({ ok: true });
});

////////////////////////////
//  HTTP POST Requests    //
////////////////////////////



////////////////////////////
//  HTTP PUT Requests     //
////////////////////////////



////////////////////////////
//  HTTP PATCH Requests   //
////////////////////////////



////////////////////////////
//  HTTP DELETE Requests  //
////////////////////////////

/**
 * DO NOT REMOVE THIS EXPORT. It links this page to index.ts for API routing. Removing this will disconnect this file.
 */
export { usersRouter };
