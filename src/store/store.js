import { configureStore, combineReducers } from "@reduxjs/toolkit";
   import { persistStore, persistReducer } from "redux-persist";
   import AsyncStorage from "@react-native-async-storage/async-storage";
   import serverReducer from "./serverSlice";
   import recordingsReducer from "./recordingsSlice";

   // On regroupe tous nos reducers (pour l'instant juste "server").
   const reducers = combineReducers({
         server: serverReducer,
         recordings: recordingsReducer,
    });

   // Configuration de la persistance : où sauvegarder l'état.
   const persistConfig = {
       key: "root",
       storage: AsyncStorage,
   };

   // Reducer "emballé" par redux-persist : il sauvegarde/recharge tout seul.
   const persistedReducer = persistReducer(persistConfig, reducers);

   // Le store global de l'application.
   export const store = configureStore({
       reducer: persistedReducer,
       // Nécessaire pour éviter un avertissement avec redux-persist.
       middleware: (getDefaultMiddleware) =>
           getDefaultMiddleware({ serializableCheck: false }),
   });

   // Le persistor gère la sauvegarde et le rechargement du store.
   export const persistor = persistStore(store);