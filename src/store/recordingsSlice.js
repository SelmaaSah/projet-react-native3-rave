import { createSlice } from "@reduxjs/toolkit";

   // slice "recordings" : la liste des enregistrements sauvegardés.
   // Chaque enregistrement = { id, name, uri }
   //   - id : identifiant unique
   //   - name : nom donné par l'utilisateur
   //   - uri : chemin du fichier audio dans le stockage permanent
   const recordingsSlice = createSlice({
       name: "recordings",
       initialState: [],
       reducers: {
           // ajoute un enregistrement à la liste
           addRecording: (state, action) => {
               state.push(action.payload);
           },
           // supprime un enregistrement par son id
           removeRecording: (state, action) => {
               return state.filter((rec) => rec.id !== action.payload);
           },
       },
   });

   export const { addRecording, removeRecording } = recordingsSlice.actions;
   export const recordingsSelector = (state) => state.recordings;
   export default recordingsSlice.reducer;