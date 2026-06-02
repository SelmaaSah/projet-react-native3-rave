import { createSlice } from "@reduxjs/toolkit";

   // Slice "server" : contient l'adresse du serveur (IP + port).
   // Ces infos sont partagées entre la vue Home (où on les saisit)
   // et la vue RAVE (qui en a besoin pour envoyer les clips).
   const serverSlice = createSlice({
       name: "server",
       initialState: {
           ip: "",
           port: "",
       },
       reducers: {
           // Met à jour l'IP du serveur.
           setIp: (state, action) => {
               state.ip = action.payload;
           },
           // Met à jour le port du serveur.
           setPort: (state, action) => {
               state.port = action.payload;
           },
       },
   });

   // Actions générées automatiquement par Redux Toolkit.
   export const { setIp, setPort } = serverSlice.actions;

   // Selector : permet de lire la slice "server" depuis le state global.
   export const serverSelector = (state) => state.server;

   export default serverSlice.reducer;